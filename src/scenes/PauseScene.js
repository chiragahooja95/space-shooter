import Phaser from 'phaser';
import { GAME } from '../utils/Constants.js';

export class PauseScene extends Phaser.Scene {
  constructor() {
    super({ key: 'PauseScene' });
  }

  init(data) {
    this.returnScene = data.returnScene || 'GameScene';
    this.selectedIndex = 0;
  }

  create() {
    this.options = ['Resume', 'Main Menu'];

    this.add.rectangle(0, 0, GAME.WIDTH, GAME.HEIGHT, 0x000000, 0.62).setOrigin(0);
    this.add.text(GAME.WIDTH / 2, 170, 'PAUSED', {
      fontSize: '52px',
      fontFamily: 'monospace',
      fontStyle: 'bold',
      color: '#ffe066'
    }).setOrigin(0.5);

    this.hintText = this.add.text(GAME.WIDTH / 2, 500, 'UP/DOWN: Select  ENTER: Confirm  ESC: Resume', {
      fontSize: '14px',
      fontFamily: 'monospace',
      color: '#d0d8ea'
    }).setOrigin(0.5);

    this.inputKeys = this.input.keyboard.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.UP,
      down: Phaser.Input.Keyboard.KeyCodes.DOWN,
      enter: Phaser.Input.Keyboard.KeyCodes.ENTER,
      esc: Phaser.Input.Keyboard.KeyCodes.ESC
    });

    this.renderMenu();
  }

  update() {
    if (Phaser.Input.Keyboard.JustDown(this.inputKeys.up)) {
      this.selectedIndex = Phaser.Math.Wrap(this.selectedIndex - 1, 0, this.options.length);
      this.renderMenu();
    } else if (Phaser.Input.Keyboard.JustDown(this.inputKeys.down)) {
      this.selectedIndex = Phaser.Math.Wrap(this.selectedIndex + 1, 0, this.options.length);
      this.renderMenu();
    }

    if (Phaser.Input.Keyboard.JustDown(this.inputKeys.esc)) {
      this.resumeGame();
      return;
    }

    if (Phaser.Input.Keyboard.JustDown(this.inputKeys.enter)) {
      if (this.selectedIndex === 0) this.resumeGame();
      else this.exitToMenu();
    }
  }

  renderMenu() {
    if (this.menuTexts) this.menuTexts.forEach(t => t.destroy());
    this.menuTexts = [];

    this.options.forEach((option, index) => {
      const active = index === this.selectedIndex;
      const text = this.add.text(
        GAME.WIDTH / 2,
        280 + index * 48,
        `${active ? '>' : ' '} ${option}`,
        {
          fontSize: '30px',
          fontFamily: 'monospace',
          color: active ? '#7ff8ff' : '#ffffff'
        }
      ).setOrigin(0.5);
      this.menuTexts.push(text);
    });
  }

  resumeGame() {
    this.scene.stop();
    this.scene.resume(this.returnScene);
  }

  exitToMenu() {
    this.scene.stop(this.returnScene);
    this.scene.stop();
    this.scene.start('MenuScene');
  }
}
