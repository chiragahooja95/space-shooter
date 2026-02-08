import Phaser from 'phaser';
import { GAME, TEXTURES, DIFFICULTY_PRESETS } from '../utils/Constants.js';
import {
  ACHIEVEMENTS,
  loadAchievements,
  loadHighScores,
  loadSettings,
  saveSettings
} from '../utils/Persistence.js';
import { AudioManager } from '../systems/AudioManager.js';

export class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MenuScene' });
  }

  create() {
    this.settings = loadSettings();
    if (!DIFFICULTY_PRESETS[this.settings.difficulty]) {
      this.settings.difficulty = 'NORMAL';
    }
    if (this.settings.controlMode !== 'KEYBOARD' && this.settings.controlMode !== 'MOUSE') {
      this.settings.controlMode = 'KEYBOARD';
    }
    this.game.settings = this.settings;

    this.konamiSequence = ['UP', 'UP', 'DOWN', 'DOWN', 'LEFT', 'RIGHT', 'LEFT', 'RIGHT', 'B', 'A', 'START'];
    this.konamiProgress = 0;
    this.cheatUnlocked = Boolean(this.settings.cheatUnlocked);
    this.selectedStartLevel = 1;
    this.view = 'MAIN';
    this.selectedIndex = 0;
    this.rebindAction = null;

    this.createBackdrop();
    this.createHeader();
    this.createInput();
    this.renderView();
  }

  createBackdrop() {
    this.stars = [];
    for (let i = 0; i < 140; i++) {
      const star = this.add.circle(
        Phaser.Math.Between(0, GAME.WIDTH),
        Phaser.Math.Between(0, GAME.HEIGHT),
        Phaser.Math.Between(1, 2),
        0xffffff,
        Phaser.Math.FloatBetween(0.2, 0.95)
      );
      star.speed = Phaser.Math.Between(15, 85);
      this.stars.push(star);
    }

    const nebula = this.add.graphics();
    nebula.fillStyle(0x0c2244, 0.5);
    nebula.fillCircle(130, 110, 180);
    nebula.fillStyle(0x240a42, 0.42);
    nebula.fillCircle(700, 160, 200);
    nebula.fillStyle(0x06203c, 0.35);
    nebula.fillCircle(390, 520, 220);
  }

  createHeader() {
    this.add.text(GAME.WIDTH / 2, 82, 'SPACE SHOOTER', {
      fontSize: '56px',
      fontFamily: 'monospace',
      fontStyle: 'bold',
      color: '#6cf6ff'
    }).setOrigin(0.5);

    this.add.text(GAME.WIDTH / 2, 132, 'Arcade Command Console', {
      fontSize: '15px',
      fontFamily: 'monospace',
      color: '#95a7cf'
    }).setOrigin(0.5);

    this.menuHintText = this.add.text(GAME.WIDTH / 2, GAME.HEIGHT - 26, '', {
      fontSize: '13px',
      fontFamily: 'monospace',
      color: '#8395bb'
    }).setOrigin(0.5);

    this.statusText = this.add.text(GAME.WIDTH / 2, 166, '', {
      fontSize: '13px',
      fontFamily: 'monospace',
      color: '#6fffa0'
    }).setOrigin(0.5);

    if (this.cheatUnlocked) {
      this.statusText.setText('Cheat unlocked: Start Level selector enabled');
    }
  }

  createInput() {
    this.keys = this.input.keyboard.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.UP,
      down: Phaser.Input.Keyboard.KeyCodes.DOWN,
      left: Phaser.Input.Keyboard.KeyCodes.LEFT,
      right: Phaser.Input.Keyboard.KeyCodes.RIGHT,
      enter: Phaser.Input.Keyboard.KeyCodes.ENTER,
      esc: Phaser.Input.Keyboard.KeyCodes.ESC,
      space: Phaser.Input.Keyboard.KeyCodes.SPACE,
      c: Phaser.Input.Keyboard.KeyCodes.C
    });

    this.input.keyboard.on('keydown', (event) => {
      if (this.rebindAction) {
        this.handleRebindKey(event);
        return;
      }
      this.handleKonamiInput(event);
    });
  }

  update(_time, delta) {
    this.scrollStars(delta);
    this.handleMenuInput();
  }

  scrollStars(delta) {
    this.stars.forEach(star => {
      star.y += star.speed * (delta / 1000);
      if (star.y > GAME.HEIGHT) {
        star.y = 0;
        star.x = Phaser.Math.Between(0, GAME.WIDTH);
      }
    });
  }

  getMainItems() {
    const items = [
      { key: 'start', label: 'Start Mission' },
      { key: 'difficulty', label: `Difficulty: ${DIFFICULTY_PRESETS[this.settings.difficulty].label}` }
    ];
    if (this.cheatUnlocked) {
      items.push({ key: 'start_level', label: `Start Level (Cheat): ${this.selectedStartLevel}` });
    }
    items.push({ key: 'options', label: 'Options' });
    items.push({ key: 'high_scores', label: 'High Scores' });
    items.push({ key: 'achievements', label: 'Achievements' });
    return items;
  }

  getOptionsItems() {
    return [
      { key: 'control_mode', label: `Control Mode: ${this.settings.controlMode === 'MOUSE' ? 'Mouse' : 'Keyboard'}` },
      { key: 'mouse_sens', label: `Mouse Sensitivity: ${this.settings.mouseSensitivity.toFixed(1)}` },
      { key: 'keyboard_sens', label: `Keyboard Sensitivity: ${this.settings.keyboardSensitivity.toFixed(1)}` },
      { key: 'auto_shoot', label: `Auto Shoot: ${this.settings.autoShoot ? 'On' : 'Off'}` },
      { key: 'music', label: `Music: ${this.settings.musicEnabled ? 'On' : 'Off'}` },
      { key: 'controls', label: 'Customize Controls' },
      { key: 'back', label: 'Back' }
    ];
  }

  getControlItems() {
    const map = this.settings.keybinds;
    return [
      { key: 'up', label: `Move Up: ${this.formatKey(map.up)}` },
      { key: 'down', label: `Move Down: ${this.formatKey(map.down)}` },
      { key: 'left', label: `Move Left: ${this.formatKey(map.left)}` },
      { key: 'right', label: `Move Right: ${this.formatKey(map.right)}` },
      { key: 'fire', label: `Fire: ${this.formatKey(map.fire)}` },
      { key: 'bomb', label: `Bomb: ${this.formatKey(map.bomb)}` },
      { key: 'back', label: 'Back' }
    ];
  }

  getCurrentItems() {
    if (this.view === 'MAIN') return this.getMainItems();
    if (this.view === 'OPTIONS') return this.getOptionsItems();
    if (this.view === 'CONTROLS') return this.getControlItems();
    return [];
  }

  renderView() {
    if (this.menuTexts) this.menuTexts.forEach(t => t.destroy());
    this.menuTexts = [];

    const titleMap = {
      MAIN: 'Main Menu',
      OPTIONS: 'Options',
      CONTROLS: this.rebindAction ? 'Press Any Key...' : 'Customize Controls',
      HIGH_SCORES: 'High Scores',
      ACHIEVEMENTS: 'Achievements'
    };

    const panelTitle = this.add.text(64, 202, titleMap[this.view], {
      fontSize: '24px',
      fontFamily: 'monospace',
      color: '#ffffff'
    });
    this.menuTexts.push(panelTitle);

    if (this.view === 'HIGH_SCORES') {
      this.renderHighScores();
      this.menuHintText.setText('C: Copy Top Score  ESC: Back');
      return;
    }

    if (this.view === 'ACHIEVEMENTS') {
      this.renderAchievements();
      this.menuHintText.setText('ESC: Back');
      return;
    }

    const items = this.getCurrentItems();
    this.selectedIndex = Phaser.Math.Clamp(this.selectedIndex, 0, Math.max(0, items.length - 1));
    const y0 = 246;
    items.forEach((item, index) => {
      const selected = index === this.selectedIndex;
      const text = `${selected ? '>' : ' '} ${item.label}`;
      const row = this.add.text(74, y0 + index * 34, text, {
        fontSize: '21px',
        fontFamily: 'monospace',
        color: selected ? '#7ff8ff' : '#b9c8e4'
      });
      this.menuTexts.push(row);
    });

    if (this.view === 'MAIN') {
      this.menuHintText.setText('UP/DOWN: Select  LEFT/RIGHT: Adjust  ENTER: Confirm');
    } else if (this.view === 'OPTIONS') {
      this.menuHintText.setText('UP/DOWN: Select  LEFT/RIGHT: Adjust  ENTER: Confirm  ESC: Back');
    } else {
      this.menuHintText.setText(
        this.rebindAction
          ? 'Waiting for key input...'
          : 'UP/DOWN: Select  ENTER: Rebind  ESC: Back'
      );
    }
  }

  renderHighScores() {
    const scores = loadHighScores();
    if (scores.length === 0) {
      this.menuTexts.push(this.add.text(74, 258, 'No runs recorded yet.', {
        fontSize: '18px',
        fontFamily: 'monospace',
        color: '#9fb2d7'
      }));
      return;
    }

    scores.slice(0, 8).forEach((s, idx) => {
      const row = `${idx + 1}. ${s.score.toString().padStart(6, ' ')}  L${s.level}  ${s.difficulty}`;
      this.menuTexts.push(this.add.text(74, 254 + idx * 30, row, {
        fontSize: '18px',
        fontFamily: 'monospace',
        color: idx === 0 ? '#ffe071' : '#b9c8e4'
      }));
    });
  }

  renderAchievements() {
    const unlocked = loadAchievements();
    ACHIEVEMENTS.forEach((a, idx) => {
      const done = unlocked[a.id];
      const row = `${done ? '[x]' : '[ ]'} ${a.name} - ${a.description}`;
      this.menuTexts.push(this.add.text(74, 250 + idx * 32, row, {
        fontSize: '17px',
        fontFamily: 'monospace',
        color: done ? '#87ffb0' : '#9fb2d7'
      }));
    });
  }

  handleMenuInput() {
    if (this.rebindAction) return;

    if (Phaser.Input.Keyboard.JustDown(this.keys.up)) {
      this.moveSelection(-1);
    } else if (Phaser.Input.Keyboard.JustDown(this.keys.down)) {
      this.moveSelection(1);
    }

    if (Phaser.Input.Keyboard.JustDown(this.keys.left)) {
      this.adjustCurrent(-1);
    } else if (Phaser.Input.Keyboard.JustDown(this.keys.right)) {
      this.adjustCurrent(1);
    }

    if (Phaser.Input.Keyboard.JustDown(this.keys.enter)) {
      this.activateSelection();
    }

    if (Phaser.Input.Keyboard.JustDown(this.keys.esc)) {
      this.goBack();
    }

    if (this.view === 'HIGH_SCORES' && Phaser.Input.Keyboard.JustDown(this.keys.c)) {
      this.copyTopScore();
    }
  }

  moveSelection(delta) {
    const items = this.getCurrentItems();
    if (items.length === 0) return;
    this.selectedIndex = Phaser.Math.Wrap(this.selectedIndex + delta, 0, items.length);
    this.renderView();
  }

  adjustCurrent(delta) {
    if (this.view === 'MAIN') {
      const items = this.getMainItems();
      const key = items[this.selectedIndex]?.key;
      if (key === 'difficulty') this.cycleDifficulty(delta);
      if (key === 'start_level' && this.cheatUnlocked) this.cycleStartLevel(delta);
      return;
    }

    if (this.view === 'OPTIONS') {
      const items = this.getOptionsItems();
      const key = items[this.selectedIndex]?.key;
      if (key === 'control_mode') {
        this.settings.controlMode = this.settings.controlMode === 'KEYBOARD' ? 'MOUSE' : 'KEYBOARD';
      } else if (key === 'mouse_sens') {
        this.settings.mouseSensitivity = Phaser.Math.Clamp(this.settings.mouseSensitivity + delta * 0.1, 0.4, 2.5);
      } else if (key === 'keyboard_sens') {
        this.settings.keyboardSensitivity = Phaser.Math.Clamp(this.settings.keyboardSensitivity + delta * 0.1, 0.4, 2.5);
      } else if (key === 'auto_shoot') {
        this.settings.autoShoot = !this.settings.autoShoot;
      } else if (key === 'music') {
        this.settings.musicEnabled = !this.settings.musicEnabled;
        if (this.game.audioManager) this.game.audioManager.enabled = this.settings.musicEnabled;
      } else {
        return;
      }
      this.persistSettings();
      this.renderView();
    }
  }

  activateSelection() {
    if (this.view === 'MAIN') {
      const item = this.getMainItems()[this.selectedIndex];
      if (!item) return;
      if (item.key === 'start') this.startGame();
      else if (item.key === 'options') this.switchView('OPTIONS');
      else if (item.key === 'high_scores') this.switchView('HIGH_SCORES');
      else if (item.key === 'achievements') this.switchView('ACHIEVEMENTS');
      else if (item.key === 'difficulty') this.cycleDifficulty(1);
      else if (item.key === 'start_level' && this.cheatUnlocked) this.cycleStartLevel(1);
      return;
    }

    if (this.view === 'OPTIONS') {
      const item = this.getOptionsItems()[this.selectedIndex];
      if (!item) return;
      if (item.key === 'controls') this.switchView('CONTROLS');
      if (item.key === 'back') this.switchView('MAIN');
      return;
    }

    if (this.view === 'CONTROLS') {
      const item = this.getControlItems()[this.selectedIndex];
      if (!item) return;
      if (item.key === 'back') {
        this.switchView('OPTIONS');
      } else {
        this.rebindAction = item.key;
        this.renderView();
      }
    }
  }

  goBack() {
    if (this.view === 'MAIN') return;
    if (this.view === 'CONTROLS') this.switchView('OPTIONS');
    else this.switchView('MAIN');
  }

  switchView(view) {
    this.view = view;
    this.selectedIndex = 0;
    this.rebindAction = null;
    this.renderView();
  }

  cycleDifficulty(delta) {
    const options = Object.keys(DIFFICULTY_PRESETS);
    const current = options.indexOf(this.settings.difficulty);
    const next = Phaser.Math.Wrap(current + delta, 0, options.length);
    this.settings.difficulty = options[next];
    this.persistSettings();
    this.renderView();
  }

  cycleStartLevel(delta) {
    this.selectedStartLevel = Phaser.Math.Clamp(this.selectedStartLevel + delta, 1, 15);
    this.renderView();
  }

  handleRebindKey(event) {
    if (!this.rebindAction) return;
    const code = event.code;
    if (!code) return;
    this.settings.keybinds[this.rebindAction] = code;
    this.rebindAction = null;
    this.persistSettings();
    this.renderView();
  }

  handleKonamiInput(event) {
    const codeMap = {
      ArrowUp: 'UP',
      ArrowDown: 'DOWN',
      ArrowLeft: 'LEFT',
      ArrowRight: 'RIGHT',
      KeyB: 'B',
      KeyA: 'A',
      Space: 'START'
    };
    const input = codeMap[event.code];
    if (!input) return;

    const expected = this.konamiSequence[this.konamiProgress];
    if (input === expected) {
      this.konamiProgress++;
      if (this.konamiProgress === this.konamiSequence.length) {
        this.konamiProgress = 0;
        this.cheatUnlocked = true;
        this.settings.cheatUnlocked = true;
        this.statusText.setText('Cheat unlocked: Start Level enabled');
        this.persistSettings();
        this.renderView();
      }
    } else {
      this.konamiProgress = input === this.konamiSequence[0] ? 1 : 0;
    }
  }

  copyTopScore() {
    const top = loadHighScores()[0];
    if (!top) return;
    const text = `Space Shooter High Score: ${top.score} (Level ${top.level}, ${top.difficulty})`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text);
      this.statusText.setText('Top score copied to clipboard');
    } else {
      this.statusText.setText('Clipboard not available in this browser');
    }
  }

  persistSettings() {
    saveSettings(this.settings);
    this.game.settings = this.settings;
  }

  formatKey(code) {
    return String(code)
      .replace('Key', '')
      .replace('Digit', '')
      .replace('Arrow', '')
      .replace('Space', 'SPACE');
  }

  startGame() {
    if (!this.game.audioManager) this.game.audioManager = new AudioManager();
    this.game.audioManager.init();
    this.game.audioManager.enabled = this.settings.musicEnabled;
    this.game.audioManager.resume();

    const startLevel = this.cheatUnlocked ? this.selectedStartLevel : 1;
    this.scene.start('GameScene', {
      startLevel,
      difficulty: this.settings.difficulty
    });
  }
}
