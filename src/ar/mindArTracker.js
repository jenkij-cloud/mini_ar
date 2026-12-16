import * as THREE from 'three';
import { Controller } from 'mind-ar/dist/mindar-image.prod.js';
import { getCharacterByTargetIndex } from '../data/characters.js';

/**
 * Custom Three.js bridge over MindAR's pure Controller (avoids mindar-image-three's
 * removed sRGBEncoding import on Three.js r162+).
 */
export class MindArTracker {
  constructor({
    maxTrack = 1,
    filterMinCF = 0.0005,
    filterBeta = 0.01,
    warmupTolerance = 2,
    missTolerance = 22,
    graceMs = 900,
  } = {}) {
    this.maxTrack = maxTrack;
    this.filterMinCF = filterMinCF;
    this.filterBeta = filterBeta;
    this.warmupTolerance = warmupTolerance;
    this.missTolerance = missTolerance;
    this.graceMs = graceMs;

    this.controller = null;
    this.postMatrices = [];
    this.activeTargetIndex = -1;
    this.smoothedPos = new THREE.Vector3();
    this.smoothedQuat = new THREE.Quaternion();
    this.smoothedScale = new THREE.Vector3(1, 1, 1);
    this.hasPose = false;
    this.graceTimer = 0;
  }

  _clearGraceTimer() {
    if (this.graceTimer) {
      clearTimeout(this.graceTimer);
      this.graceTimer = 0;
    }
  }

  init({ inputWidth, inputHeight, targetsBuffer, onUpdate }) {
    this.dispose();

    this.controller = new Controller({
      inputWidth,
      inputHeight,
      maxTrack: this.maxTrack,
      filterMinCF: this.filterMinCF,
      filterBeta: this.filterBeta,
      warmupTolerance: this.warmupTolerance,
      missTolerance: this.missTolerance,
      onUpdate: (data) => {
        if (data.type !== 'updateMatrix') return;
        const { targetIndex, worldMatrix } = data;
        const character = getCharacterByTargetIndex(targetIndex);
        if (!character) return;

        if (worldMatrix === null) {
          if (this.activeTargetIndex === targetIndex && !this.graceTimer) {
            this.graceTimer = setTimeout(() => {
              this.graceTimer = 0;
              if (this.activeTargetIndex === targetIndex) {
                this.activeTargetIndex = -1;
                this.hasPose = false;
                onUpdate?.({ found: false, targetIndex, character, boardMatrix: null });
              }
            }, this.graceMs);
          }
          return;
        }

        this._clearGraceTimer();
        const boardMatrix = this._toCenteredBoardMatrix(worldMatrix, targetIndex);
        onUpdate?.({ found: true, targetIndex, character, boardMatrix });
      },
    });

    const { dimensions } = this.controller.addImageTargetsFromBuffer(targetsBuffer);
    this.postMatrices = dimensions.map(([markerWidth, markerHeight]) => {
      const pos = new THREE.Vector3(
        markerWidth / 2,
        markerWidth / 2 + (markerHeight - markerWidth) / 2,
        0
      );
      const quat = new THREE.Quaternion();
      const scl = new THREE.Vector3(markerWidth, markerWidth, markerWidth);
      return new THREE.Matrix4().compose(pos, quat, scl);
    });
  }

  _toCenteredBoardMatrix(worldMatrixArray, targetIndex) {
    const raw = new THREE.Matrix4();
    raw.fromArray(worldMatrixArray);
    if (this.postMatrices[targetIndex]) {
      raw.multiply(this.postMatrices[targetIndex]);
    }

    const pos = new THREE.Vector3();
    const quat = new THREE.Quaternion();
    const scl = new THREE.Vector3();
    raw.decompose(pos, quat, scl);

    if (!this.hasPose || this.activeTargetIndex !== targetIndex) {
      this.activeTargetIndex = targetIndex;
      this.smoothedPos.copy(pos);
      this.smoothedQuat.copy(quat);
      this.smoothedScale.copy(scl);
      this.hasPose = true;
    } else {
      const alpha = 0.45;
      this.smoothedPos.lerp(pos, alpha);
      if (this.smoothedQuat.dot(quat) < 0) {
        quat.set(-quat.x, -quat.y, -quat.z, -quat.w);
      }
      this.smoothedQuat.slerp(quat, alpha);
      this.smoothedScale.lerp(scl, alpha);
    }

    return new THREE.Matrix4().compose(this.smoothedPos, this.smoothedQuat, this.smoothedScale);
  }

  getProjectionMatrix() {
    if (!this.controller) return null;
    return this.controller.getProjectionMatrix();
  }

  async startVideo(videoEl) {
    if (!this.controller) return;
    videoEl.width = videoEl.videoWidth || videoEl.width;
    videoEl.height = videoEl.videoHeight || videoEl.height;
    await this.controller.dummyRun(videoEl);
    this.controller.processVideo(videoEl);
  }

  stopVideo() {
    this._clearGraceTimer();
    if (this.controller) {
      this.controller.stopProcessVideo();
    }
    this.activeTargetIndex = -1;
    this.hasPose = false;
  }

  /**
   * Single static image detection for Photo Test mode.
   */
  async detectStaticImage(imgEl) {
    if (!this.controller) return { found: false };
    imgEl.width = imgEl.naturalWidth || imgEl.width;
    imgEl.height = imgEl.naturalHeight || imgEl.height;

    await this.controller.dummyRun(imgEl);
    const { featurePoints } = await this.controller.detect(imgEl);

    for (let i = 0; i < this.postMatrices.length; i++) {
      const { modelViewTransform } = await this.controller.match(featurePoints, i);
      if (modelViewTransform) {
        let refined = modelViewTransform;
        const trackRes = await this.controller.track(imgEl, modelViewTransform, i);
        if (trackRes?.worldCoords?.length >= 4) {
          const updated = await this.controller.trackUpdate(modelViewTransform, trackRes);
          if (updated) refined = updated;
        }
        const worldMatrix = this.controller.getWorldMatrix(refined, i);
        const boardMatrix = this._toCenteredBoardMatrix(worldMatrix, i);
        return {
          found: true,
          targetIndex: i,
          character: getCharacterByTargetIndex(i),
          boardMatrix,
        };
      }
    }
    return { found: false };
  }

  dispose() {
    this._clearGraceTimer();
    if (this.controller) {
      try {
        this.controller.dispose();
      } catch {
        // ignore dispose errors
      }
      this.controller = null;
    }
    this.postMatrices = [];
    this.activeTargetIndex = -1;
    this.hasPose = false;
  }
}
