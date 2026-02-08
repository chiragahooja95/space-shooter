import Phaser from 'phaser';
import { GAME, STAGE } from '../utils/Constants.js';

export class StageClearScene extends Phaser.Scene {
  constructor() {
    super({ key: 'StageClearScene' });
  }

  init(data) {
    this.stageIndex = data.stageIndex || 0;
    this.finalScore = data.score || 0;
    this.finalLevel = data.level || 1;
    this.playerLives = data.lives || 3;
    this.playerBombs = data.bombs || 1;
    this.bossesDefeated = data.bossesDefeated || 0;
    this.difficulty = data.difficulty || 'NORMAL';
  }

  create() {
    this.transitioning = false;
    const stageConfig = STAGE.STAGES[this.stageIndex];

    this.add.text(GAME.WIDTH / 2, 140, 'STAGE CLEAR', {
      fontSize: '48px', fontFamily: 'monospace',
      color: '#00ff00', fontStyle: 'bold'
    }).setOrigin(0.5);

    this.add.text(GAME.WIDTH / 2, 210, stageConfig.name, {
      fontSize: '28px', fontFamily: 'monospace', color: '#ffffff'
    }).setOrigin(0.5);

    this.add.text(GAME.WIDTH / 2, 280, `Score: ${this.finalScore}`, {
      fontSize: '24px', fontFamily: 'monospace', color: '#ffff00'
    }).setOrigin(0.5);

    this.add.text(GAME.WIDTH / 2, 320, `Lives: ${this.playerLives}`, {
      fontSize: '18px', fontFamily: 'monospace', color: '#aaaaaa'
    }).setOrigin(0.5);

    const nextStage = STAGE.STAGES[this.stageIndex + 1];
    if (nextStage) {
      this.add.text(GAME.WIDTH / 2, 380, `Next: ${nextStage.name}`, {
        fontSize: '18px', fontFamily: 'monospace', color: '#888888'
      }).setOrigin(0.5);
    }

    const continueText = this.add.text(GAME.WIDTH / 2, 450,
      'Press ENTER / Click to Continue', {
      fontSize: '20px', fontFamily: 'monospace', color: '#ffffff'
    }).setOrigin(0.5);

    this.tweens.add({
      targets: continueText, alpha: 0.2,
      duration: 600, yoyo: true, repeat: -1
    });

    this.enterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
    this.input.on('pointerdown', () => this.continueGame());

    this.time.delayedCall(3500, () => this.continueGame());
  }

  update() {
    if (this.enterKey.isDown) this.continueGame();
  }

  continueGame() {
    if (this.transitioning) return;
    this.transitioning = true;
    this.scene.start('GameScene', {
      score: this.finalScore,
      level: this.finalLevel,
      lives: this.playerLives,
      bombs: this.playerBombs,
      bossesDefeated: this.bossesDefeated,
      difficulty: this.difficulty,
      resuming: true
    });
  }
}
