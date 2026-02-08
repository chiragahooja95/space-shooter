import Phaser from 'phaser';
import { POWERUP, TEXTURES } from '../utils/Constants.js';

const TEXTURE_MAP = {
  SHIELD: TEXTURES.POWERUP_SHIELD,
  RAPID_FIRE: TEXTURES.POWERUP_RAPID,
  MULTI_SHOT: TEXTURES.POWERUP_MULTI,
  EXTRA_LIFE: TEXTURES.POWERUP_LIFE,
  BOMB: TEXTURES.POWERUP_BOMB
};

export class PowerUp {

  static spawn(scene, x, y, type) {
    const texture = TEXTURE_MAP[type];
    const powerUp = scene.powerUps.create(x, y, texture);
    if (!powerUp) return;
    powerUp.setVelocityY(POWERUP.FALL_SPEED);
    powerUp.setData('type', type);
    powerUp.body.setSize(28, 28);

    // Floating label
    const label = scene.add.text(x, y, POWERUP.TYPES[type].label, {
      fontSize: '16px', fontFamily: 'monospace',
      color: '#ffffff', fontStyle: 'bold'
    }).setOrigin(0.5).setDepth(10);

    scene.events.on('update', function follow() {
      if (powerUp.active) {
        label.setPosition(powerUp.x, powerUp.y);
      } else {
        label.destroy();
        scene.events.off('update', follow);
      }
    });

    // Pulse effect
    scene.tweens.add({
      targets: powerUp,
      scaleX: 1.2, scaleY: 1.2,
      duration: 300,
      yoyo: true,
      repeat: -1
    });
  }

  static randomType() {
    const types = POWERUP.TYPES;
    const totalWeight = Object.values(types).reduce((sum, t) => sum + t.weight, 0);
    let roll = Math.random() * totalWeight;

    for (const [key, config] of Object.entries(types)) {
      roll -= config.weight;
      if (roll <= 0) return key;
    }
    return 'SHIELD';
  }
}
