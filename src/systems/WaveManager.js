import Phaser from 'phaser';
import { GAME, WAVE } from '../utils/Constants.js';
import { Enemy } from '../entities/Enemy.js';

export class WaveManager {
  constructor(scene) {
    this.scene = scene;
    this.lastWaveTime = 0;
    this.nextWaveDelay = WAVE.INTERVAL.max;
    this.waveCount = 0;
  }

  update(time) {
    // Don't spawn waves during boss fights
    if (this.scene.difficultyManager.bossActive) return;

    // Check if enemies are unlocked yet
    const types = this.scene.difficultyManager.getAvailableEnemyTypes();
    if (types.length === 0) return;

    if (time > this.lastWaveTime + this.nextWaveDelay) {
      this.lastWaveTime = time;
      const delayMult = this.scene.difficultyManager.getWaveDelayMultiplier();
      this.nextWaveDelay = Phaser.Math.Between(
        Math.floor(WAVE.INTERVAL.min * delayMult),
        Math.floor(WAVE.INTERVAL.max * delayMult)
      );
      this.spawnWave(types);
    }
  }

  spawnWave(availableTypes) {
    this.waveCount++;
    const formations = ['V_SHAPE', 'LINE', 'ZIGZAG', 'SURROUND'];
    const formation = formations[Phaser.Math.Between(0, formations.length - 1)];
    const enemyType = availableTypes[Phaser.Math.Between(0, availableTypes.length - 1)];

    switch (formation) {
      case 'V_SHAPE':
        this.spawnVShape(enemyType);
        break;
      case 'LINE':
        this.spawnLine(enemyType);
        break;
      case 'ZIGZAG':
        this.spawnZigzag(enemyType);
        break;
      case 'SURROUND':
        this.spawnSurround(enemyType);
        break;
    }
  }

  // V formation entering from top-center
  spawnVShape(type) {
    const count = WAVE.FORMATIONS.V_SHAPE.count + this.scene.difficultyManager.getWaveSizeBonus();
    const centerX = GAME.WIDTH / 2;
    const spacing = 50;

    for (let i = 0; i < count; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      const row = Math.floor(i / 2);
      const x = centerX + side * (row + 1) * spacing * 0.5;
      const y = -30 - row * 40;

      this.scene.time.delayedCall(i * 200, () => {
        if (this.scene.gameActive) {
          Enemy.create(this.scene, x, y, type);
        }
      });
    }
  }

  // Horizontal line sweeping across
  spawnLine(type) {
    const count = WAVE.FORMATIONS.LINE.count + this.scene.difficultyManager.getWaveSizeBonus();
    const fromLeft = Math.random() < 0.5;
    const y = -30;
    const spacing = GAME.WIDTH / (count + 1);

    for (let i = 0; i < count; i++) {
      const x = fromLeft ? spacing * (i + 1) : GAME.WIDTH - spacing * (i + 1);

      this.scene.time.delayedCall(i * 300, () => {
        if (this.scene.gameActive) {
          Enemy.create(this.scene, x, y, type);
        }
      });
    }
  }

  // Single-file zigzag entry
  spawnZigzag(type) {
    const count = WAVE.FORMATIONS.ZIGZAG.count + this.scene.difficultyManager.getWaveSizeBonus();
    const baseX = GAME.WIDTH / 2;

    for (let i = 0; i < count; i++) {
      const offset = (i % 2 === 0 ? -1 : 1) * 80;
      const x = baseX + offset;
      const y = -30;

      this.scene.time.delayedCall(i * 400, () => {
        if (this.scene.gameActive) {
          Enemy.create(this.scene, x, y, type);
        }
      });
    }
  }

  // Enemies from both sides simultaneously
  spawnSurround(type) {
    const count = WAVE.FORMATIONS.SURROUND.count + this.scene.difficultyManager.getWaveSizeBonus();
    const half = Math.floor(count / 2);

    for (let i = 0; i < half; i++) {
      this.scene.time.delayedCall(i * 300, () => {
        if (this.scene.gameActive) {
          // From left
          const leftEnemy = Enemy.create(this.scene, -20, Phaser.Math.Between(40, 150), type);
          if (leftEnemy) leftEnemy.setData('strafeDir', 1);
          // From right
          const rightEnemy = Enemy.create(this.scene, GAME.WIDTH + 20, Phaser.Math.Between(40, 150), type);
          if (rightEnemy) rightEnemy.setData('strafeDir', -1);
        }
      });
    }
  }
}
