import Phaser from 'phaser';
import { GAME, PLAYER, BULLET, AMMO, BOMB, TEXTURES } from '../utils/Constants.js';

export class Player {
  constructor(scene, x, y) {
    this.scene = scene;

    // Sprite
    this.sprite = scene.physics.add.image(x, y, TEXTURES.PLAYER);
    this.sprite.setCollideWorldBounds(true);
    this.sprite.setDrag(PLAYER.DRAG);
    this.sprite.setMaxVelocity(PLAYER.MAX_SPEED);
    this.sprite.body.setSize(20, 30);
    this.sprite.body.setOffset(6, 7);

    // State
    this.lives = PLAYER.INITIAL_LIVES;
    this.isInvincible = false;
    this.hasShield = false;
    this.hasRapidFire = false;
    this.hasMultiShot = false;
    this.lastFired = 0;
    this.controlMode = scene.gameSettings?.controlMode === 'MOUSE' ? 'MOUSE' : 'KEYBOARD';
    this.mouseSensitivity = scene.gameSettings?.mouseSensitivity || 1;
    this.keyboardSensitivity = scene.gameSettings?.keyboardSensitivity || 1;
    this.autoShoot = Boolean(scene.gameSettings?.autoShoot);

    // Ammo
    this.ammo = AMMO.MAGAZINE_SIZE;
    this.maxAmmo = AMMO.MAGAZINE_SIZE;
    this.isReloading = false;
    this.reloadStartTime = 0;

    // Bombs
    this.bombs = BOMB.INITIAL_COUNT;

    // Shield visual
    this.shieldSprite = scene.add.image(x, y, TEXTURES.SHIELD_EFFECT);
    this.shieldSprite.setVisible(false);
    this.shieldSprite.setDepth(5);

    // Thruster particles
    this.thrusterEmitter = scene.add.particles(0, 0, TEXTURES.PARTICLE, {
      speed: { min: 20, max: 60 },
      scale: { start: 0.8, end: 0 },
      lifespan: { min: 150, max: 300 },
      tint: [0xff4400, 0xff8800, 0xffff00],
      angle: { min: 80, max: 100 },
      quantity: 1,
      frequency: 30,
      emitting: false
    });
  }

  update(time, controls) {
    const pointer = this.scene.input.activePointer;

    if (this.controlMode === 'MOUSE') {
      this.handleMouseMovement(pointer);
    } else {
      this.handleMovement(controls);
    }

    this.handleShooting(time, controls, pointer);
    this.shieldSprite.setPosition(this.sprite.x, this.sprite.y);

    // Thruster
    const isMoving = Math.abs(this.sprite.body.velocity.x) > 10 ||
                     Math.abs(this.sprite.body.velocity.y) > 10;
    this.thrusterEmitter.setPosition(this.sprite.x, this.sprite.y + 20);
    this.thrusterEmitter.emitting = isMoving;
  }

  isControlDown(control) {
    if (Array.isArray(control)) return control.some(key => key?.isDown);
    return Boolean(control?.isDown);
  }

  handleMouseMovement(pointer) {
    const dx = pointer.x - this.sprite.x;
    const dy = pointer.y - this.sprite.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < 5) {
      this.sprite.setVelocity(0, 0);
      this.sprite.setAcceleration(0, 0);
      return;
    }

    const factor = Math.min(dist / 80, 1);
    const sensitivity = Math.max(0.2, this.mouseSensitivity);
    this.sprite.setVelocityX(dx * 8 * factor * sensitivity);
    this.sprite.setVelocityY(dy * 8 * factor * sensitivity);
    this.sprite.setAcceleration(0, 0);
  }

  handleMovement(controls) {
    const speed = PLAYER.SPEED * Math.max(0.2, this.keyboardSensitivity);

    if (this.isControlDown(controls.left)) {
      this.sprite.setAccelerationX(-speed);
    } else if (this.isControlDown(controls.right)) {
      this.sprite.setAccelerationX(speed);
    } else {
      this.sprite.setAccelerationX(0);
    }

    if (this.isControlDown(controls.up)) {
      this.sprite.setAccelerationY(-speed);
    } else if (this.isControlDown(controls.down)) {
      this.sprite.setAccelerationY(speed);
    } else {
      this.sprite.setAccelerationY(0);
    }
  }

  handleShooting(time, controls, pointer) {
    // Reload check
    if (this.isReloading) {
      if (time >= this.reloadStartTime + AMMO.RELOAD_TIME) {
        this.isReloading = false;
        this.ammo = this.maxAmmo;
        this.scene.hud.updateAmmo(this.ammo, this.maxAmmo, false);
        if (this.scene.audioManager) this.scene.audioManager.playReloadComplete();
      }
      return;
    }

    const fireRate = this.hasRapidFire ? PLAYER.RAPID_FIRE_RATE : PLAYER.FIRE_RATE;
    const usingMouse = this.controlMode === 'MOUSE';
    const shooting = this.autoShoot || (usingMouse ? pointer.isDown : this.isControlDown(controls.fire));
    const cost = this.hasMultiShot ? AMMO.MULTI_SHOT_COST : AMMO.SINGLE_SHOT_COST;

    if (shooting && time > this.lastFired + fireRate) {
      if (this.ammo >= cost) {
        this.lastFired = time;
        this.ammo -= cost;
        this.fire();
        this.scene.hud.updateAmmo(this.ammo, this.maxAmmo, false);
        if (this.ammo <= 0) {
          this.startReload(time);
        }
      } else {
        this.startReload(time);
      }
    }
  }

  startReload(time) {
    if (this.isReloading) return;
    this.isReloading = true;
    this.reloadStartTime = time;
    this.scene.hud.updateAmmo(this.ammo, this.maxAmmo, true);
    if (this.scene.audioManager) this.scene.audioManager.playReload();
  }

  fire() {
    if (this.scene.audioManager) this.scene.audioManager.playShoot();
    if (this.hasMultiShot) {
      this.createBullet(this.sprite.x, this.sprite.y - 20, BULLET.SPEED, 0);
      this.createBullet(this.sprite.x, this.sprite.y - 20, BULLET.SPEED * 0.95, -80);
      this.createBullet(this.sprite.x, this.sprite.y - 20, BULLET.SPEED * 0.95, 80);
    } else {
      this.createBullet(this.sprite.x, this.sprite.y - 20, BULLET.SPEED, 0);
    }
  }

  createBullet(x, y, vy, vx) {
    const bullet = this.scene.bullets.create(x, y, TEXTURES.BULLET);
    if (!bullet) return;
    bullet.setVelocity(vx, vy);
    bullet.body.setSize(6, 6);
    this.scene.time.delayedCall(BULLET.LIFESPAN, () => {
      if (bullet.active) bullet.destroy();
    });
  }

  setInvincible() {
    this.isInvincible = true;
    this.bombs = BOMB.INITIAL_COUNT;
    if (this.scene.hud.updateBombs) this.scene.hud.updateBombs(this.bombs);
    this.scene.tweens.add({
      targets: this.sprite,
      alpha: 0.3,
      duration: 100,
      yoyo: true,
      repeat: Math.floor(PLAYER.INVINCIBILITY_DURATION / 200),
      onComplete: () => {
        this.isInvincible = false;
        this.sprite.setAlpha(1);
      }
    });
  }

  activateShield() {
    this.hasShield = true;
    this.shieldSprite.setVisible(true);
    if (this.shieldTimer) this.shieldTimer.remove();
    this.shieldTimer = this.scene.time.delayedCall(PLAYER.SHIELD_DURATION, () => {
      this.removeShield();
    });
  }

  removeShield() {
    this.hasShield = false;
    this.shieldSprite.setVisible(false);
    if (this.shieldTimer) this.shieldTimer.remove();
  }

  activateRapidFire() {
    this.hasRapidFire = true;
    if (this.rapidFireTimer) this.rapidFireTimer.remove();
    this.rapidFireTimer = this.scene.time.delayedCall(PLAYER.RAPID_FIRE_DURATION, () => {
      this.hasRapidFire = false;
    });
  }

  activateMultiShot() {
    this.hasMultiShot = true;
    if (this.multiShotTimer) this.multiShotTimer.remove();
    this.multiShotTimer = this.scene.time.delayedCall(PLAYER.MULTI_SHOT_DURATION, () => {
      this.hasMultiShot = false;
    });
  }

  addLife() {
    this.lives++;
    this.scene.hud.updateLives(this.lives);
  }

  useBomb() {
    if (this.bombs <= 0) return false;
    this.bombs--;
    return true;
  }
}
