import { COMBO } from '../utils/Constants.js';

export class ComboManager {
  constructor(scene) {
    this.scene = scene;
    this.combo = 0;
    this.multiplier = 1;
    this.lastKillTime = 0;
  }

  registerKill(time, baseScore) {
    if (time - this.lastKillTime < COMBO.TIMEOUT && this.lastKillTime > 0) {
      this.combo++;
    } else {
      this.combo = 1;
    }
    this.lastKillTime = time;
    this.multiplier = Math.min(this.combo, COMBO.MAX_MULTIPLIER);

    if (this.combo >= 2) {
      this.scene.hud.showCombo(this.multiplier);
      if (this.scene.audioManager) this.scene.audioManager.playCombo();
    }

    return baseScore * this.multiplier;
  }

  update(time) {
    if (this.combo > 0 && time - this.lastKillTime > COMBO.TIMEOUT) {
      this.combo = 0;
      this.multiplier = 1;
      this.scene.hud.hideCombo();
    }
  }
}
