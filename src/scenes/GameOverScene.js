import Phaser from 'phaser';
import { GAME } from '../utils/Constants.js';
import {
  ACHIEVEMENTS,
  recordHighScore,
  updateAchievementsFromRun
} from '../utils/Persistence.js';

export class GameOverScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameOverScene' });
  }

  init(data) {
    this.finalScore = data.score || 0;
    this.finalLevel = data.level || 1;
    this.bossesDefeated = data.bossesDefeated || 0;
    this.finalDifficulty = data.difficulty || 'NORMAL';
  }

  create() {
    // Game Over title
    this.add.text(GAME.WIDTH / 2, 140, 'GAME OVER', {
      fontSize: '56px', fontFamily: 'monospace',
      color: '#ff4444', fontStyle: 'bold'
    }).setOrigin(0.5);

    // Score
    this.add.text(GAME.WIDTH / 2, 240, `Score: ${this.finalScore}`, {
      fontSize: '32px', fontFamily: 'monospace', color: '#ffffff'
    }).setOrigin(0.5);

    // Level reached
    this.add.text(GAME.WIDTH / 2, 285, `Level Reached: ${this.finalLevel}`, {
      fontSize: '18px', fontFamily: 'monospace', color: '#aaaaaa'
    }).setOrigin(0.5);

    const scoreTable = recordHighScore({
      score: this.finalScore,
      level: this.finalLevel,
      difficulty: this.finalDifficulty,
      ts: Date.now()
    });
    const highScore = scoreTable.length ? scoreTable[0].score : this.finalScore;
    const achievements = updateAchievementsFromRun({
      score: this.finalScore,
      level: this.finalLevel,
      bossesDefeated: this.bossesDefeated
    });

    this.add.text(GAME.WIDTH / 2, 330, `High Score: ${highScore}`, {
      fontSize: '20px', fontFamily: 'monospace', color: '#ffff00'
    }).setOrigin(0.5);

    if (achievements.newlyUnlocked.length > 0) {
      const names = achievements.newlyUnlocked
        .map(id => ACHIEVEMENTS.find(a => a.id === id)?.name || id)
        .join(', ');
      this.add.text(GAME.WIDTH / 2, 365, `Achievement Unlocked: ${names}`, {
        fontSize: '14px', fontFamily: 'monospace', color: '#88ff88'
      }).setOrigin(0.5);
    }

    // Restart prompt
    const restartText = this.add.text(GAME.WIDTH / 2, 430,
      'Press ENTER to Play Again', {
      fontSize: '22px', fontFamily: 'monospace', color: '#ffffff'
    }).setOrigin(0.5);
    this.tweens.add({
      targets: restartText, alpha: 0.2,
      duration: 600, yoyo: true, repeat: -1
    });

    // Menu prompt
    this.add.text(GAME.WIDTH / 2, 475, 'Press ESC for Menu', {
      fontSize: '16px', fontFamily: 'monospace', color: '#888888'
    }).setOrigin(0.5);

    // Input
    this.enterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
    this.escKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
    this.input.on('pointerdown', () => {
      this.scene.start('GameScene', {
        startLevel: 1,
        difficulty: this.finalDifficulty
      });
    });
  }

  update() {
    if (this.enterKey.isDown) {
      this.scene.start('GameScene', {
        startLevel: 1,
        difficulty: this.finalDifficulty
      });
    }
    if (this.escKey.isDown) this.scene.start('MenuScene');
  }
}
