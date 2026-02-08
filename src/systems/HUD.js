import { GAME, PLAYER, AMMO, BOMB } from '../utils/Constants.js';

export class HUD {
  constructor(scene) {
    this.scene = scene;

    const textStyle = {
      fontSize: '18px',
      fontFamily: 'monospace',
      color: '#ffffff'
    };

    // Score (top-left)
    this.scoreText = scene.add.text(16, 16, 'Score: 0', textStyle)
      .setScrollFactor(0).setDepth(100);

    // Lives (top-right)
    this.livesText = scene.add.text(GAME.WIDTH - 16, 16,
      `Lives: ${PLAYER.INITIAL_LIVES}`, textStyle
    ).setOrigin(1, 0).setScrollFactor(0).setDepth(100);

    // Level (top-center)
    this.levelText = scene.add.text(GAME.WIDTH / 2, 16,
      'Level 1', { ...textStyle, color: '#888888' }
    ).setOrigin(0.5, 0).setScrollFactor(0).setDepth(100);
    this.levelProgressBg = scene.add.rectangle(GAME.WIDTH / 2, 38, 180, 6, 0x222244)
      .setScrollFactor(0).setDepth(99);
    this.levelProgressFill = scene.add.rectangle(GAME.WIDTH / 2 - 90, 38, 0, 6, 0x66ccff)
      .setOrigin(0, 0.5).setScrollFactor(0).setDepth(100);

    // Power-up message (center)
    this.messageText = scene.add.text(GAME.WIDTH / 2, GAME.HEIGHT / 2 - 40,
      '', { fontSize: '28px', fontFamily: 'monospace', color: '#ffffff', fontStyle: 'bold' }
    ).setOrigin(0.5).setScrollFactor(0).setDepth(100).setAlpha(0);

    // Boss health bar (hidden initially)
    this.bossBarBg = scene.add.rectangle(GAME.WIDTH / 2, 50, 300, 16, 0x333333)
      .setScrollFactor(0).setDepth(100).setVisible(false);
    this.bossBarFill = scene.add.rectangle(GAME.WIDTH / 2, 50, 300, 16, 0xff0000)
      .setScrollFactor(0).setDepth(101).setVisible(false);
    this.bossLabel = scene.add.text(GAME.WIDTH / 2, 36, 'BOSS', {
      fontSize: '12px', fontFamily: 'monospace', color: '#ff4444', fontStyle: 'bold'
    }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(100).setVisible(false);

    // Ammo (bottom-left)
    this.ammoText = scene.add.text(16, GAME.HEIGHT - 44,
      `Ammo: ${AMMO.MAGAZINE_SIZE}/${AMMO.MAGAZINE_SIZE}`,
      { fontSize: '16px', fontFamily: 'monospace', color: '#ffff00' }
    ).setScrollFactor(0).setDepth(100);

    this.reloadBarBg = scene.add.rectangle(16, GAME.HEIGHT - 18, 120, 8, 0x333333)
      .setOrigin(0, 0.5).setScrollFactor(0).setDepth(99).setVisible(false);
    this.reloadBar = scene.add.rectangle(16, GAME.HEIGHT - 18, 0, 8, 0xff8800)
      .setOrigin(0, 0.5).setScrollFactor(0).setDepth(100).setVisible(false);

    // Bomb counter (bottom-right)
    this.bombText = scene.add.text(GAME.WIDTH - 16, GAME.HEIGHT - 44,
      `BOMB: ${BOMB.INITIAL_COUNT}`,
      { fontSize: '16px', fontFamily: 'monospace', color: '#ff4444' }
    ).setOrigin(1, 0).setScrollFactor(0).setDepth(100);

    // Combo display (bottom-right, above bomb)
    this.comboText = scene.add.text(GAME.WIDTH - 16, GAME.HEIGHT - 70,
      '', {
      fontSize: '24px', fontFamily: 'monospace',
      color: '#ff8800', fontStyle: 'bold'
    }).setOrigin(1, 1).setScrollFactor(0).setDepth(100).setAlpha(0);
  }

  updateScore(score) {
    this.scoreText.setText(`Score: ${score}`);
  }

  updateLives(lives) {
    this.livesText.setText(`Lives: ${lives}`);
    this.scene.tweens.add({
      targets: this.livesText,
      duration: 150, yoyo: true, repeat: 1,
      onStart: () => this.livesText.setColor('#ff0000'),
      onComplete: () => this.livesText.setColor('#ffffff')
    });
  }

  showLevelUp(level) {
    this.levelText.setText(`Level ${level}`);
    this.showPowerUpMessage(`Level ${level}!`, 0xffffff);
  }

  updateLevelProgress(current, target) {
    const ratio = target > 0 ? Math.max(0, Math.min(1, current / target)) : 0;
    this.levelProgressFill.width = 180 * ratio;
  }

  showPowerUpMessage(text, color) {
    const hex = '#' + color.toString(16).padStart(6, '0');
    this.messageText.setText(text).setColor(hex).setAlpha(1);
    this.messageText.y = GAME.HEIGHT / 2 - 40;
    this.scene.tweens.add({
      targets: this.messageText,
      alpha: 0,
      y: this.messageText.y - 30,
      duration: 1200,
      ease: 'Power2'
    });
  }

  showBossWarning() {
    const scene = this.scene;

    // Darken screen
    const overlay = scene.add.rectangle(GAME.WIDTH / 2, GAME.HEIGHT / 2,
      GAME.WIDTH, GAME.HEIGHT, 0x000000, 0
    ).setScrollFactor(0).setDepth(90);
    scene.tweens.add({
      targets: overlay, alpha: 0.5,
      duration: 500, yoyo: true, hold: 1200,
      onComplete: () => overlay.destroy()
    });

    // Pulsing WARNING text
    const warningText = scene.add.text(GAME.WIDTH / 2, GAME.HEIGHT / 2 - 40,
      'WARNING', {
      fontSize: '48px', fontFamily: 'monospace',
      color: '#ff0000', fontStyle: 'bold'
    }).setOrigin(0.5).setScrollFactor(0).setDepth(95);

    const bossText = scene.add.text(GAME.WIDTH / 2, GAME.HEIGHT / 2 + 10,
      'BOSS INCOMING', {
      fontSize: '24px', fontFamily: 'monospace', color: '#ff4444'
    }).setOrigin(0.5).setScrollFactor(0).setDepth(95);

    scene.tweens.add({
      targets: warningText,
      scaleX: 1.3, scaleY: 1.3, alpha: 0.3,
      duration: 300, yoyo: true, repeat: 3,
      onComplete: () => warningText.destroy()
    });
    scene.tweens.add({
      targets: bossText, alpha: 0, duration: 1800,
      onComplete: () => bossText.destroy()
    });

    scene.cameras.main.flash(500, 255, 0, 0, false);
    scene.cameras.main.shake(1500, 0.005);

    if (scene.audioManager) scene.audioManager.playBossWarning();
  }

  showBossHP(maxHp) {
    this.bossBarBg.setVisible(true);
    this.bossBarFill.setVisible(true);
    this.bossLabel.setVisible(true);
    this.updateBossHP(maxHp, maxHp);
  }

  updateBossHP(hp, maxHp) {
    const ratio = Math.max(0, hp / maxHp);
    const width = 300 * ratio;
    this.bossBarFill.width = width;
    this.bossBarFill.x = GAME.WIDTH / 2 - (300 - width) / 2;
  }

  hideBossHP() {
    this.bossBarBg.setVisible(false);
    this.bossBarFill.setVisible(false);
    this.bossLabel.setVisible(false);
  }

  updateAmmo(current, max, isReloading) {
    if (isReloading) {
      this.ammoText.setText('RELOADING...');
      this.ammoText.setColor('#ff4444');
      this.reloadBar.setVisible(true);
      this.reloadBarBg.setVisible(true);
    } else {
      this.ammoText.setText(`Ammo: ${current}/${max}`);
      this.ammoText.setColor(current <= 5 ? '#ff4444' : '#ffff00');
      this.reloadBar.setVisible(false);
      this.reloadBarBg.setVisible(false);
    }
  }

  updateReloadProgress(progress) {
    this.reloadBar.width = 120 * progress;
  }

  updateBombs(count) {
    this.bombText.setText(`BOMB: ${count}`);
    this.bombText.setColor(count > 0 ? '#ff4444' : '#444444');
  }

  showCombo(multiplier) {
    this.comboText.setText(`x${multiplier}`);
    this.comboText.setAlpha(1);
    this.scene.tweens.killTweensOf(this.comboText);
    this.comboText.setScale(1.5);
    this.scene.tweens.add({
      targets: this.comboText,
      scaleX: 1, scaleY: 1,
      duration: 200, ease: 'Power2'
    });
    if (multiplier >= 8) this.comboText.setColor('#ff0000');
    else if (multiplier >= 5) this.comboText.setColor('#ff4400');
    else if (multiplier >= 3) this.comboText.setColor('#ff8800');
    else this.comboText.setColor('#ffff00');
  }

  hideCombo() {
    this.scene.tweens.add({
      targets: this.comboText,
      alpha: 0, duration: 500
    });
  }
}
