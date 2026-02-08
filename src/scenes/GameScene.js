import Phaser from 'phaser';
import { GAME, ASTEROID, TEXTURES, BOSS, ENEMY, AMMO, STAGE, POWERUP, LEVEL_PROGRESS } from '../utils/Constants.js';
import { Player } from '../entities/Player.js';
import { Asteroid } from '../entities/Asteroid.js';
import { Enemy } from '../entities/Enemy.js';
import { Boss as BossEntity } from '../entities/Boss.js';
import { CollisionManager } from '../systems/CollisionManager.js';
import { DifficultyManager } from '../systems/DifficultyManager.js';
import { WaveManager } from '../systems/WaveManager.js';
import { PowerUpManager } from '../systems/PowerUpManager.js';
import { HUD } from '../systems/HUD.js';
import { ComboManager } from '../systems/ComboManager.js';

export class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });
  }

  init(data) {
    // Support resuming from StageClearScene
    this.resumeData = data && data.resuming ? data : null;
    this.startLevel = data && Number.isFinite(data.startLevel) ? data.startLevel : 1;
    const fallbackDifficulty = this.game?.settings?.difficulty || 'NORMAL';
    this.selectedDifficulty = data && data.difficulty ? String(data.difficulty).toUpperCase() : fallbackDifficulty;
  }

  create() {
    // Audio manager (shared on game instance)
    this.audioManager = this.game.audioManager || null;
    this.gameSettings = this.game.settings || {};
    if (this.audioManager && typeof this.gameSettings.musicEnabled === 'boolean') {
      this.audioManager.enabled = this.gameSettings.musicEnabled;
    }

    this.gameActive = true;
    this.boss = null;
    this.stageTransitionPending = false;
    this.bossSpawnInProgress = false;

    // Parallax starfield (two layers)
    this.createStarfield();

    // Physics groups
    this.bullets = this.physics.add.group({ runChildUpdate: true });
    this.asteroids = this.physics.add.group();
    this.enemies = this.physics.add.group();
    this.enemyBullets = this.physics.add.group();
    this.powerUps = this.physics.add.group();

    // Player
    this.player = new Player(this, GAME.WIDTH / 2, GAME.HEIGHT - 60);

    // Systems
    this.difficultyManager = new DifficultyManager(this);
    this.difficultyManager.setDifficultyPreset(this.selectedDifficulty);
    this.powerUpManager = new PowerUpManager(this);
    this.hud = new HUD(this);
    this.comboManager = new ComboManager(this);
    this.waveManager = new WaveManager(this);
    this.collisionManager = new CollisionManager(this);

    // Restore state if resuming from stage clear
    if (this.resumeData) {
      this.score = this.resumeData.score || 0;
      this.difficultyManager.syncToLevel(this.resumeData.level || 1);
      this.player.lives = this.resumeData.lives || 3;
      this.player.bombs = this.resumeData.bombs || 1;
      this.difficultyManager.bossesDefeated = this.resumeData.bossesDefeated || 0;
      this.hud.updateScore(this.score);
      this.hud.updateLives(this.player.lives);
      this.hud.updateBombs(this.player.bombs);
      this.hud.levelText.setText(`Level ${this.difficultyManager.level}`);
      // Set stage background
      const stageIdx = STAGE.getStage(this.difficultyManager.level);
      if (stageIdx >= 0) {
        this.difficultyManager.currentStageIndex = stageIdx;
        this.cameras.main.setBackgroundColor(STAGE.STAGES[stageIdx].bgColor);
      }
    } else {
      this.score = 0;
      this.difficultyManager.syncToLevel(this.startLevel || 1);
      this.difficultyManager.bossesDefeated = BOSS.LEVELS.filter(level => level < this.difficultyManager.level).length;
      this.hud.levelText.setText(`Level ${this.difficultyManager.level}`);
      const stageIdx = STAGE.getStage(this.difficultyManager.level);
      if (stageIdx >= 0) {
        this.difficultyManager.currentStageIndex = stageIdx;
        this.cameras.main.setBackgroundColor(STAGE.STAGES[stageIdx].bgColor);
      }
    }

    // Asteroid spawn timer
    this.asteroidTimer = this.time.addEvent({
      delay: this.difficultyManager.currentSpawnDelay,
      callback: this.spawnAsteroid,
      callbackScope: this,
      loop: true
    });

    // Input
    this.controls = this.createControlBindings();
    this.bombKey = this.controls.bomb;
    this.pauseKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
    this.prevRightButtonDown = false;
    this.input.mouse.disableContextMenu();
  }

  createControlBindings() {
    const defaults = {
      up: 'KeyW',
      down: 'KeyS',
      left: 'KeyA',
      right: 'KeyD',
      fire: 'Space',
      bomb: 'KeyB'
    };
    const binds = { ...defaults, ...(this.gameSettings.keybinds || {}) };
    const withFallback = (primary, fallback) => {
      if (primary === fallback) return this.input.keyboard.addKey(primary);
      return [
        this.input.keyboard.addKey(primary),
        this.input.keyboard.addKey(fallback)
      ];
    };
    return {
      up: withFallback(binds.up, 'ArrowUp'),
      down: withFallback(binds.down, 'ArrowDown'),
      left: withFallback(binds.left, 'ArrowLeft'),
      right: withFallback(binds.right, 'ArrowRight'),
      fire: withFallback(binds.fire, 'Space'),
      bomb: withFallback(binds.bomb, 'KeyB')
    };
  }

  isBindingJustDown(binding) {
    if (Array.isArray(binding)) {
      return binding.some(key => Phaser.Input.Keyboard.JustDown(key));
    }
    return Phaser.Input.Keyboard.JustDown(binding);
  }

  createStarfield() {
    // Background layer (slow, dim)
    this.starsBg = [];
    for (let i = 0; i < 50; i++) {
      const star = this.add.circle(
        Phaser.Math.Between(0, GAME.WIDTH),
        Phaser.Math.Between(0, GAME.HEIGHT),
        1,
        0xffffff,
        Phaser.Math.FloatBetween(0.1, 0.3)
      );
      star.speed = Phaser.Math.Between(15, 35);
      this.starsBg.push(star);
    }
    // Foreground layer (faster, brighter)
    this.starsFg = [];
    for (let i = 0; i < 40; i++) {
      const star = this.add.circle(
        Phaser.Math.Between(0, GAME.WIDTH),
        Phaser.Math.Between(0, GAME.HEIGHT),
        Phaser.Math.Between(1, 2),
        0xffffff,
        Phaser.Math.FloatBetween(0.4, 0.9)
      );
      star.speed = Phaser.Math.Between(50, 100);
      this.starsFg.push(star);
    }
  }

  update(time, delta) {
    if (!this.gameActive) return;
    if (Phaser.Input.Keyboard.JustDown(this.pauseKey)) {
      this.pauseGame();
      return;
    }

    // Scroll stars (parallax)
    const scrollStars = (stars) => {
      stars.forEach(star => {
        star.y += star.speed * (delta / 1000);
        if (star.y > GAME.HEIGHT) {
          star.y = 0;
          star.x = Phaser.Math.Between(0, GAME.WIDTH);
        }
      });
    };
    scrollStars(this.starsBg);
    scrollStars(this.starsFg);

    // Update player
    this.player.update(time, this.controls);

    // Reload progress bar
    if (this.player.isReloading) {
      const elapsed = time - this.player.reloadStartTime;
      const progress = Math.min(elapsed / AMMO.RELOAD_TIME, 1);
      this.hud.updateReloadProgress(progress);
    }

    // Bomb input
    const pointer = this.input.activePointer;
    const rightButtonDown = pointer.rightButtonDown();
    const mouseBombPressed = this.player.controlMode === 'MOUSE' && rightButtonDown && !this.prevRightButtonDown;
    this.prevRightButtonDown = rightButtonDown;

    if (this.isBindingJustDown(this.bombKey) || mouseBombPressed) {
      this.useBomb();
    }

    // Update difficulty
    this.difficultyManager.update(time);

    // Update wave manager
    this.waveManager.update(time);

    // Update combo
    this.comboManager.update(time);

    // Update enemies
    this.enemies.getChildren().forEach(enemy => {
      if (enemy.active) Enemy.update(this, enemy, time);
    });

    // Update boss
    if (this.boss && this.boss.active) {
      BossEntity.update(this, this.boss, time);
    }

    // Clean off-screen
    this.cleanOffScreen();
  }

  pauseGame() {
    this.scene.launch('PauseScene', { returnScene: 'GameScene' });
    this.scene.pause();
  }

  spawnAsteroid() {
    if (!this.gameActive) return;
    if (this.difficultyManager.bossActive) return;

    const level = this.difficultyManager.level;
    let size = 'LARGE';

    if (level >= 11 && Math.random() < 0.45) size = 'SMALL';
    else if (level >= 7 && Math.random() < 0.5) size = 'MEDIUM';
    else if (level >= 4 && Math.random() < 0.25) size = 'MEDIUM';

    Asteroid.spawnRandom(this, size);

    // Higher levels can inject extra obstacles in the same spawn window.
    const extraSpawnChance = this.difficultyManager.getExtraAsteroidSpawnChance();
    if (Math.random() < extraSpawnChance) {
      this.time.delayedCall(200, () => {
        if (!this.gameActive || this.difficultyManager.bossActive) return;
        const extraSize = level >= 10 && Math.random() < 0.35 ? 'MEDIUM' : 'LARGE';
        Asteroid.spawnRandom(this, extraSize);
      });
    }
  }

  destroyAsteroid(bullet, asteroid) {
    const size = asteroid.getData('size');
    const config = ASTEROID.SIZES[size];

    const earned = this.comboManager.registerKill(this.time.now, config.score);
    this.score += earned;
    this.hud.updateScore(this.score);
    this.difficultyManager.registerProgress(LEVEL_PROGRESS.KILL_VALUES[`ASTEROID_${size}`] || 1);

    // Explosion
    this.createExplosion(asteroid.x, asteroid.y, config.radius);
    if (this.audioManager) this.audioManager.playExplosion();

    // Splitting
    if (size === 'LARGE') {
      for (let i = 0; i < ASTEROID.SPLIT_COUNT; i++) {
        Asteroid.spawnAt(this, asteroid.x, asteroid.y, 'MEDIUM');
      }
    } else if (size === 'MEDIUM') {
      for (let i = 0; i < ASTEROID.SPLIT_COUNT; i++) {
        Asteroid.spawnAt(this, asteroid.x, asteroid.y, 'SMALL');
      }
    }

    // Power-up drop
    this.powerUpManager.tryDropFromAsteroid(asteroid.x, asteroid.y);

    bullet.destroy();
    asteroid.destroy();
  }

  bulletHitEnemy(bullet, enemy) {
    bullet.destroy();
    const destroyed = Enemy.takeDamage(this, enemy, 1);
    if (destroyed) {
      const baseScore = enemy.getData('score');
      const earned = this.comboManager.registerKill(this.time.now, baseScore);
      this.score += earned;
      this.hud.updateScore(this.score);
      const type = enemy.getData('type');
      this.difficultyManager.registerProgress(LEVEL_PROGRESS.KILL_VALUES[`ENEMY_${type}`] || 4);
      this.createExplosion(enemy.x, enemy.y, 20);
      if (this.audioManager) this.audioManager.playExplosion();
      this.powerUpManager.tryDropFromEnemy(enemy.x, enemy.y);

      // Carrier spawns scout minions on death
      if (type === 'CARRIER') {
        const ex = enemy.x;
        const ey = enemy.y;
        const minionCount = Phaser.Math.Between(2, 3);
        for (let i = 0; i < minionCount; i++) {
          this.time.delayedCall(i * 200, () => {
            if (!this.gameActive) return;
            Enemy.create(this, ex + Phaser.Math.Between(-30, 30), ey, 'SCOUT');
          });
        }
      }

      enemy.destroy();
    }
  }

  bulletHitBoss(a, b) {
    if (!this.boss || !this.boss.active) return;
    if (!a || !b) return;

    // Normalize callback order defensively; overlap callback ordering can vary.
    const aIsBoss = a === this.boss || a.texture?.key === TEXTURES.BOSS;
    const bIsBoss = b === this.boss || b.texture?.key === TEXTURES.BOSS;
    const bossSprite = aIsBoss ? a : (bIsBoss ? b : null);
    const bullet = aIsBoss ? b : a;

    if (!bossSprite || bossSprite !== this.boss) return;
    if (!bullet || !bullet.active) return;
    if (bullet.texture?.key !== TEXTURES.BULLET) return;

    bullet.destroy();
    // Ignore damage until the boss has fully entered the arena.
    if (bossSprite.getData('state') !== 'fighting') return;
    const defeated = BossEntity.takeDamage(this, bossSprite, BOSS.BULLET_DAMAGE);
    if (defeated) {
      this.defeatBoss(bossSprite);
    }
  }

  enemyBulletHitPlayer(bullet) {
    bullet.destroy();
    this.playerHit();
  }

  playerCollideAsteroid(asteroid) {
    if (!asteroid || !asteroid.active) return;
    const canDestroy = !this.player.isInvincible;
    this.playerHit();
    if (!canDestroy || !asteroid.active) return;

    const size = asteroid.getData('size');
    const radius = ASTEROID.SIZES[size]?.radius || 16;
    this.createExplosion(asteroid.x, asteroid.y, radius);
    if (this.audioManager) this.audioManager.playExplosion();
    asteroid.destroy();
  }

  playerCollideEnemy(enemy) {
    if (!enemy || !enemy.active) return;
    const canDestroy = !this.player.isInvincible;
    this.playerHit();
    if (!canDestroy || !enemy.active) return;

    this.createExplosion(enemy.x, enemy.y, 20);
    if (this.audioManager) this.audioManager.playExplosion();
    enemy.destroy();
  }

  playerHit() {
    if (!this.gameActive) return;
    if (this.player.isInvincible) return;

    if (this.player.hasShield) {
      this.player.removeShield();
      return;
    }

    this.player.lives = Math.max(0, this.player.lives - 1);
    this.hud.updateLives(this.player.lives);

    // Hit flash + shake
    this.cameras.main.flash(120, 255, 255, 255, false);
    this.cameras.main.shake(200, 0.01);
    if (this.audioManager) this.audioManager.playPlayerHit();

    if (this.player.lives <= 0) {
      this.gameOver();
    } else {
      this.player.setInvincible();
    }
  }

  collectPowerUp(powerUp) {
    const type = powerUp.getData('type');
    this.powerUpManager.activate(type);

    // Pickup glow: tint player with power-up color briefly
    const color = POWERUP.TYPES[type] ? POWERUP.TYPES[type].color : 0xffffff;
    this.player.sprite.setTint(color);
    this.time.delayedCall(200, () => {
      if (this.player.sprite.active) this.player.sprite.clearTint();
    });

    powerUp.destroy();
  }

  useBomb() {
    if (!this.player.useBomb()) return;
    this.hud.updateBombs(this.player.bombs);
    if (this.audioManager) this.audioManager.playBomb();

    // White flash
    this.cameras.main.flash(400, 255, 255, 255, false);

    // Shockwave ring animation
    const ring = this.add.circle(this.player.sprite.x, this.player.sprite.y, 10, 0xffffff, 0.6);
    ring.setStrokeStyle(3, 0xffffff);
    ring.setDepth(50);
    this.tweens.add({
      targets: ring,
      scaleX: 50, scaleY: 50,
      alpha: 0,
      duration: 600,
      onComplete: () => ring.destroy()
    });

    // Destroy all enemies
    let bombScore = 0;
    this.enemies.getChildren().forEach(e => {
      if (e.active) {
        bombScore += e.getData('score');
        const type = e.getData('type');
        this.difficultyManager.registerProgress(LEVEL_PROGRESS.KILL_VALUES[`ENEMY_${type}`] || 4);
        this.createExplosion(e.x, e.y, 15);
        e.destroy();
      }
    });

    // Destroy all enemy bullets
    this.enemyBullets.getChildren().forEach(b => {
      if (b.active) b.destroy();
    });

    // Destroy all asteroids
    this.asteroids.getChildren().forEach(a => {
      if (a.active) {
        const size = a.getData('size');
        bombScore += ASTEROID.SIZES[size].score;
        this.difficultyManager.registerProgress(LEVEL_PROGRESS.KILL_VALUES[`ASTEROID_${size}`] || 1);
        this.createExplosion(a.x, a.y, 10);
        a.destroy();
      }
    });

    this.score += bombScore;
    this.hud.updateScore(this.score);
  }

  spawnBoss() {
    if (!this.gameActive) return;
    if (this.bossSpawnInProgress) return;
    if (this.boss && this.boss.active) return;

    this.difficultyManager.setBossActive(true);
    this.bossSpawnInProgress = true;

    // Warning
    this.hud.showBossWarning();

    // Clear existing enemies
    this.enemies.getChildren().forEach(e => {
      this.createExplosion(e.x, e.y, 15);
      e.destroy();
    });

    // Spawn boss after warning
    this.time.delayedCall(2000, () => {
      if (!this.gameActive) {
        this.bossSpawnInProgress = false;
        return;
      }

      const bossIndex = this.difficultyManager.bossesDefeated;
      this.boss = BossEntity.create(this, bossIndex);

      // Add boss colliders
      this.collisionManager.addBossColliders(this.boss);
      this.bossSpawnInProgress = false;
    });
  }

  defeatBoss(bossSprite) {
    const score = bossSprite.getData('score');
    this.score += score;
    this.hud.updateScore(this.score);

    // Big explosion
    for (let i = 0; i < 5; i++) {
      this.time.delayedCall(i * 150, () => {
        this.createExplosion(
          bossSprite.x + Phaser.Math.Between(-30, 30),
          bossSprite.y + Phaser.Math.Between(-30, 30),
          40
        );
      });
    }
    if (this.audioManager) this.audioManager.playExplosion();

    // Guaranteed power-up
    this.powerUpManager.guaranteedDrop(bossSprite.x, bossSprite.y);

    // Clean up
    bossSprite.destroy();
    this.boss = null;
    this.hud.hideBossHP();

    this.difficultyManager.bossesDefeated++;
    this.difficultyManager.setBossActive(true);

    this.hud.showPowerUpMessage('BOSS DEFEATED!', 0x00ff00);
    this.cameras.main.flash(300, 0, 255, 0, false);

    // Stage progression is keyed by completed boss count for deterministic flow:
    // first boss clear -> stage 2 (level 6), second boss clear -> stage 3 (level 11).
    const defeatedCount = this.difficultyManager.bossesDefeated;
    if (!this.stageTransitionPending && defeatedCount >= 1 && defeatedCount < STAGE.STAGES.length) {
      const completedStageIndex = defeatedCount - 1;
      const nextStage = STAGE.STAGES[completedStageIndex + 1];
      const nextLevel = nextStage.levels[0];
      this.stageTransitionPending = true;
      this.freezeForStageTransition();
      // Stage clear — transition to StageClearScene
      this.time.delayedCall(1500, () => {
        this.difficultyManager.setBossActive(false);
        this.scene.start('StageClearScene', {
          stageIndex: completedStageIndex,
          score: this.score,
          level: nextLevel,
          lives: this.player.lives,
          bombs: this.player.bombs,
          bossesDefeated: this.difficultyManager.bossesDefeated,
          difficulty: this.selectedDifficulty
        });
      });
    } else {
      this.difficultyManager.setBossActive(false);
    }
  }

  freezeForStageTransition() {
    this.gameActive = false;
    if (this.asteroidTimer) this.asteroidTimer.remove();
    this.enemyBullets.getChildren().forEach(b => b.destroy());
    this.asteroids.getChildren().forEach(a => a.destroy());
    this.enemies.getChildren().forEach(e => e.destroy());
    this.physics.pause();
  }

  createExplosion(x, y, radius) {
    const particles = this.add.particles(x, y, TEXTURES.PARTICLE, {
      speed: { min: 50, max: 150 },
      scale: { start: 1, end: 0 },
      lifespan: 400,
      quantity: Math.floor(radius / 3),
      tint: [0xff8800, 0xffff00, 0xff4400, 0xffffff],
      emitting: false
    });
    particles.explode();
    this.time.delayedCall(500, () => particles.destroy());
  }

  updateSpawnDelay(newDelay) {
    this.asteroidTimer.reset({
      delay: newDelay,
      callback: this.spawnAsteroid,
      callbackScope: this,
      loop: true
    });
  }

  gameOver() {
    this.gameActive = false;
    this.asteroidTimer.remove();

    // Death animation: spin and shrink
    this.tweens.add({
      targets: this.player.sprite,
      angle: 720,
      alpha: 0,
      scaleX: 0.3,
      scaleY: 0.3,
      duration: 800,
      ease: 'Power2',
      onComplete: () => {
        this.createExplosion(this.player.sprite.x, this.player.sprite.y, 30);
        this.player.sprite.setVisible(false);
        this.cameras.main.flash(300, 255, 0, 0, false);
        if (this.audioManager) this.audioManager.playExplosion();
      }
    });

    this.time.delayedCall(2000, () => {
      this.physics.pause();
      this.scene.start('GameOverScene', {
        score: this.score,
        level: this.difficultyManager.level,
        bossesDefeated: this.difficultyManager.bossesDefeated,
        difficulty: this.selectedDifficulty
      });
    });
  }

  cleanOffScreen() {
    const margin = 100;
    this.asteroids.getChildren().forEach(a => {
      if (a.y > GAME.HEIGHT + margin || a.x < -margin || a.x > GAME.WIDTH + margin) {
        a.destroy();
      }
    });
    this.enemies.getChildren().forEach(e => {
      if (e.y > GAME.HEIGHT + margin) e.destroy();
    });
    this.enemyBullets.getChildren().forEach(b => {
      if (b.y > GAME.HEIGHT + 50 || b.y < -50 || b.x < -50 || b.x > GAME.WIDTH + 50) {
        b.destroy();
      }
    });
    this.powerUps.getChildren().forEach(p => {
      if (p.y > GAME.HEIGHT + 50) p.destroy();
    });
  }
}
