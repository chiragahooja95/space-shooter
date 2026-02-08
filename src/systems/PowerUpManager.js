import { POWERUP, ENEMY } from '../utils/Constants.js';
import { PowerUp } from '../entities/PowerUp.js';

export class PowerUpManager {
  constructor(scene) {
    this.scene = scene;
  }

  tryDropFromAsteroid(x, y) {
    if (Math.random() < POWERUP.DROP_CHANCE) {
      const type = PowerUp.randomType();
      PowerUp.spawn(this.scene, x, y, type);
    }
  }

  tryDropFromEnemy(x, y) {
    if (Math.random() < ENEMY.DROP_CHANCE) {
      const type = PowerUp.randomType();
      PowerUp.spawn(this.scene, x, y, type);
    }
  }

  guaranteedDrop(x, y) {
    const type = PowerUp.randomType();
    PowerUp.spawn(this.scene, x, y, type);
  }

  activate(type) {
    const player = this.scene.player;

    switch (type) {
      case 'SHIELD':
        player.activateShield();
        this.scene.hud.showPowerUpMessage('Shield Activated!', POWERUP.TYPES.SHIELD.color);
        break;
      case 'RAPID_FIRE':
        player.activateRapidFire();
        this.scene.hud.showPowerUpMessage('Rapid Fire!', POWERUP.TYPES.RAPID_FIRE.color);
        break;
      case 'MULTI_SHOT':
        player.activateMultiShot();
        this.scene.hud.showPowerUpMessage('Multi Shot!', POWERUP.TYPES.MULTI_SHOT.color);
        break;
      case 'EXTRA_LIFE':
        player.addLife();
        this.scene.hud.showPowerUpMessage('Extra Life!', POWERUP.TYPES.EXTRA_LIFE.color);
        break;
      case 'BOMB':
        player.bombs++;
        this.scene.hud.updateBombs(player.bombs);
        this.scene.hud.showPowerUpMessage('Bomb +1!', POWERUP.TYPES.BOMB.color);
        break;
    }

    if (this.scene.audioManager) this.scene.audioManager.playPowerUpCollect();
  }
}
