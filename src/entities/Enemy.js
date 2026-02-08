import Phaser from 'phaser';
import { GAME, ENEMY, TEXTURES } from '../utils/Constants.js';

const TEXTURE_MAP = {
  SCOUT: TEXTURES.ENEMY_SCOUT,
  FIGHTER: TEXTURES.ENEMY_FIGHTER,
  HEAVY: TEXTURES.ENEMY_HEAVY,
  KAMIKAZE: TEXTURES.ENEMY_KAMIKAZE,
  SNIPER: TEXTURES.ENEMY_SNIPER,
  CARRIER: TEXTURES.ENEMY_CARRIER,
  STEALTH: TEXTURES.ENEMY_STEALTH
};

export class Enemy {

  static create(scene, x, y, type) {
    const config = ENEMY.TYPES[type];
    const texture = TEXTURE_MAP[type];
    const difficulty = scene.difficultyManager;
    const hpBonus = difficulty ? difficulty.getEnemyHpBonus() : 0;
    const speedMult = difficulty ? difficulty.getEnemySpeedMultiplier() : 1;
    const bulletSpeedMult = difficulty ? difficulty.getEnemyBulletSpeedMultiplier() : 1;
    const fireRateMult = difficulty ? difficulty.getEnemyFireRateMultiplier() : 1;
    const scaledFireRate = config.fireRate === Infinity
      ? Infinity
      : Math.max(450, Math.floor(config.fireRate * fireRateMult));
    const scaledScore = Math.floor(config.score * (1 + hpBonus * 0.12));

    const enemy = scene.enemies.create(x, y, texture);
    if (!enemy) return null;

    enemy.setData('type', type);
    enemy.setData('hp', config.hp + hpBonus);
    enemy.setData('maxHp', config.hp + hpBonus);
    enemy.setData('score', scaledScore);
    enemy.setData('fireRate', scaledFireRate);
    enemy.setData('speedMult', speedMult);
    enemy.setData('bulletSpeedMult', bulletSpeedMult);
    enemy.setData('lastFired', 0);
    enemy.setData('behaviorState', 'entering');
    enemy.setData('targetY', Phaser.Math.Between(60, GAME.HEIGHT * 0.35));
    enemy.setData('strafeDir', Math.random() < 0.5 ? -1 : 1);

    enemy.body.setSize(config.size * 0.8, config.size * 0.8);

    // Entrance animation: scale from 0 + fade in
    enemy.setScale(0);
    enemy.setAlpha(0);
    scene.tweens.add({
      targets: enemy,
      scaleX: 1, scaleY: 1, alpha: 1,
      duration: 400,
      ease: 'Back.easeOut'
    });

    // Stealth-specific: start fade cycle
    if (type === 'STEALTH') {
      enemy.setData('stealthVisible', true);
      enemy.setData('stealthTimer', 0);
    }

    return enemy;
  }

  static update(scene, enemy, time) {
    const type = enemy.getData('type');
    const state = enemy.getData('behaviorState');

    if (state === 'entering') {
      // Kamikaze skips entering — dives immediately
      if (type === 'KAMIKAZE') {
        enemy.setData('behaviorState', 'combat');
        Enemy.combatBehavior(scene, enemy, time, type);
      } else {
        Enemy.enterBehavior(enemy);
      }
    } else if (state === 'combat') {
      Enemy.combatBehavior(scene, enemy, time, type);
    }
  }

  static enterBehavior(enemy) {
    const targetY = enemy.getData('targetY');
    if (enemy.y < targetY) {
      enemy.setVelocityY(100);
    } else {
      enemy.setVelocityY(0);
      enemy.setData('behaviorState', 'combat');
    }
  }

  static combatBehavior(scene, enemy, time, type) {
    switch (type) {
      case 'SCOUT':
        Enemy.scoutBehavior(scene, enemy, time);
        break;
      case 'FIGHTER':
        Enemy.fighterBehavior(scene, enemy, time);
        break;
      case 'HEAVY':
        Enemy.heavyBehavior(scene, enemy, time);
        break;
      case 'KAMIKAZE':
        Enemy.kamikazeBehavior(scene, enemy);
        break;
      case 'SNIPER':
        Enemy.sniperBehavior(scene, enemy, time);
        break;
      case 'CARRIER':
        Enemy.carrierBehavior(scene, enemy, time);
        break;
      case 'STEALTH':
        Enemy.stealthBehavior(scene, enemy, time);
        break;
    }
  }

  // Scout: fast zigzag movement, single shot
  static scoutBehavior(scene, enemy, time) {
    const config = ENEMY.TYPES.SCOUT;
    const speedMult = enemy.getData('speedMult') || 1;
    const fireRate = enemy.getData('fireRate');
    const bulletSpeedMult = enemy.getData('bulletSpeedMult') || 1;
    const dir = enemy.getData('strafeDir');
    enemy.setVelocityX(config.speed * speedMult * dir);
    enemy.setVelocityY(20 * speedMult);

    if (enemy.x < 40) enemy.setData('strafeDir', 1);
    if (enemy.x > GAME.WIDTH - 40) enemy.setData('strafeDir', -1);

    const lastFired = enemy.getData('lastFired');
    if (time > lastFired + fireRate) {
      enemy.setData('lastFired', time);
      Enemy.fireBullet(scene, enemy.x, enemy.y + 10, 0, config.bulletSpeed * bulletSpeedMult);
    }
  }

  // Fighter: hold position, strafe, burst fire
  static fighterBehavior(scene, enemy, time) {
    const config = ENEMY.TYPES.FIGHTER;
    const speedMult = enemy.getData('speedMult') || 1;
    const fireRate = enemy.getData('fireRate');
    const bulletSpeedMult = enemy.getData('bulletSpeedMult') || 1;
    const dir = enemy.getData('strafeDir');
    enemy.setVelocityX(config.speed * speedMult * 0.6 * dir);

    if (enemy.x < 60) enemy.setData('strafeDir', 1);
    if (enemy.x > GAME.WIDTH - 60) enemy.setData('strafeDir', -1);

    const lastFired = enemy.getData('lastFired');
    if (time > lastFired + fireRate) {
      enemy.setData('lastFired', time);
      Enemy.fireBullet(scene, enemy.x, enemy.y + 12, 0, config.bulletSpeed * bulletSpeedMult);
      scene.time.delayedCall(150, () => {
        if (enemy.active) {
          Enemy.fireBullet(scene, enemy.x, enemy.y + 12, 0, config.bulletSpeed * bulletSpeedMult);
        }
      });
    }
  }

  // Heavy: slow drift, spread shot
  static heavyBehavior(scene, enemy, time) {
    const config = ENEMY.TYPES.HEAVY;
    const speedMult = enemy.getData('speedMult') || 1;
    const fireRate = enemy.getData('fireRate');
    const bulletSpeedMult = enemy.getData('bulletSpeedMult') || 1;
    const dir = enemy.getData('strafeDir');
    enemy.setVelocityX(config.speed * speedMult * 0.5 * dir);
    enemy.setVelocityY(8 * speedMult);

    if (enemy.x < 80) enemy.setData('strafeDir', 1);
    if (enemy.x > GAME.WIDTH - 80) enemy.setData('strafeDir', -1);

    const lastFired = enemy.getData('lastFired');
    if (time > lastFired + fireRate) {
      enemy.setData('lastFired', time);
      Enemy.fireBullet(scene, enemy.x, enemy.y + 16, -60, config.bulletSpeed * bulletSpeedMult);
      Enemy.fireBullet(scene, enemy.x, enemy.y + 16, 0, config.bulletSpeed * bulletSpeedMult);
      Enemy.fireBullet(scene, enemy.x, enemy.y + 16, 60, config.bulletSpeed * bulletSpeedMult);
    }
  }

  // Kamikaze: dives directly at player, no shooting
  static kamikazeBehavior(scene, enemy) {
    const player = scene.player.sprite;
    const dx = player.x - enemy.x;
    const dy = player.y - enemy.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist > 0) {
      const speedMult = enemy.getData('speedMult') || 1;
      const speed = ENEMY.TYPES.KAMIKAZE.speed * speedMult * 0.75;
      enemy.setVelocity((dx / dist) * speed, (dy / dist) * speed);
    }
  }

  // Sniper: stays near top, aims directly at player position
  static sniperBehavior(scene, enemy, time) {
    const config = ENEMY.TYPES.SNIPER;
    const speedMult = enemy.getData('speedMult') || 1;
    const fireRate = enemy.getData('fireRate');
    const bulletSpeedMult = enemy.getData('bulletSpeedMult') || 1;
    // Slow lateral drift
    const dir = enemy.getData('strafeDir');
    enemy.setVelocityX(config.speed * speedMult * dir);
    enemy.setVelocityY(0);

    if (enemy.x < 40) enemy.setData('strafeDir', 1);
    if (enemy.x > GAME.WIDTH - 40) enemy.setData('strafeDir', -1);

    const lastFired = enemy.getData('lastFired');
    if (time > lastFired + fireRate) {
      enemy.setData('lastFired', time);
      // Aim at player
      const player = scene.player.sprite;
      const dx = player.x - enemy.x;
      const dy = player.y - enemy.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > 0) {
        const vx = (dx / dist) * config.bulletSpeed * bulletSpeedMult;
        const vy = (dy / dist) * config.bulletSpeed * bulletSpeedMult;
        Enemy.fireBullet(scene, enemy.x, enemy.y + 10, vx, vy);
      }
    }
  }

  // Carrier: slow, fires occasionally, spawns scouts on death (handled in GameScene)
  static carrierBehavior(scene, enemy, time) {
    const config = ENEMY.TYPES.CARRIER;
    const speedMult = enemy.getData('speedMult') || 1;
    const fireRate = enemy.getData('fireRate');
    const bulletSpeedMult = enemy.getData('bulletSpeedMult') || 1;
    const dir = enemy.getData('strafeDir');
    enemy.setVelocityX(config.speed * speedMult * dir);
    enemy.setVelocityY(5 * speedMult);

    if (enemy.x < 80) enemy.setData('strafeDir', 1);
    if (enemy.x > GAME.WIDTH - 80) enemy.setData('strafeDir', -1);

    const lastFired = enemy.getData('lastFired');
    if (time > lastFired + fireRate) {
      enemy.setData('lastFired', time);
      Enemy.fireBullet(scene, enemy.x, enemy.y + 20, 0, config.bulletSpeed * bulletSpeedMult);
    }
  }

  // Stealth: fades in/out every 2s, still hittable when faded
  static stealthBehavior(scene, enemy, time) {
    const config = ENEMY.TYPES.STEALTH;
    const speedMult = enemy.getData('speedMult') || 1;
    const fireRate = enemy.getData('fireRate');
    const bulletSpeedMult = enemy.getData('bulletSpeedMult') || 1;
    const dir = enemy.getData('strafeDir');
    enemy.setVelocityX(config.speed * speedMult * dir);
    enemy.setVelocityY(15 * speedMult);

    if (enemy.x < 40) enemy.setData('strafeDir', 1);
    if (enemy.x > GAME.WIDTH - 40) enemy.setData('strafeDir', -1);

    // Fade cycle every 2 seconds
    const stealthTimer = enemy.getData('stealthTimer');
    if (time > stealthTimer + 2000) {
      enemy.setData('stealthTimer', time);
      const visible = enemy.getData('stealthVisible');
      enemy.setData('stealthVisible', !visible);
      scene.tweens.add({
        targets: enemy,
        alpha: visible ? 0.15 : 0.9,
        duration: 300
      });
    }

    const lastFired = enemy.getData('lastFired');
    if (time > lastFired + fireRate) {
      enemy.setData('lastFired', time);
      Enemy.fireBullet(scene, enemy.x, enemy.y + 10, 0, config.bulletSpeed * bulletSpeedMult);
    }
  }

  static fireBullet(scene, x, y, vx, vy) {
    const bullet = scene.enemyBullets.create(x, y, TEXTURES.ENEMY_BULLET);
    if (!bullet) return;
    bullet.setVelocity(vx, vy);
    bullet.body.setSize(8, 8);
    scene.time.delayedCall(3000, () => {
      if (bullet.active) bullet.destroy();
    });
  }

  static takeDamage(scene, enemy, amount) {
    const hp = enemy.getData('hp') - amount;
    enemy.setData('hp', hp);

    // Flash white briefly
    enemy.setTint(0xffffff);
    scene.time.delayedCall(80, () => {
      if (enemy.active) enemy.clearTint();
    });

    if (hp <= 0) {
      return true; // destroyed
    }
    return false;
  }
}
