import Phaser from 'phaser';
import { AssetGenerator } from '../utils/AssetGenerator.js';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload() {
    this.add.text(
      this.cameras.main.centerX,
      this.cameras.main.centerY,
      'Loading...',
      { fontSize: '24px', color: '#ffffff', fontFamily: 'monospace' }
    ).setOrigin(0.5);
  }

  create() {
    AssetGenerator.generateAll(this);
    this.scene.start('MenuScene');
  }
}
