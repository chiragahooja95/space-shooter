import Phaser from 'phaser';
import { GAME, BOSS, TEXTURES } from '../utils/Constants.js';

export class Boss {

  static create(scene, bossIndex) {
    const hp = BOSS.HP[bossIndex] || BOSS.HP[BOSS.HP.length - 1];
    const score = BOSS.SCORE[bossIndex] || BOSS.SCORE[BOSS.SCORE.length - 1];
    const level = scene.difficultyManager ? scene.difficultyManager.level : 1;
    const bonusHp = Math.floor((level - 1) * 1);
    const totalHp = hp + bonusHp;

    const boss = scene.physics.add.image(GAME.WIDTH / 2, -BOSS.SIZE, TEXTURES.BOSS);
    boss.setData('hp', totalHp);
    boss.setData('maxHp', totalHp);
    boss.setData('score', score);
    boss.setData('bossIndex', bossIndex);
    boss.setData('attackTimer', 0);
    boss.setData('currentAttack', 0);
    boss.setData('state', 'entering');
    boss.setData('strafeDir', 1);
    boss.setData('charging', false);
    boss.setDepth(20);

    boss.body.setSize(BOSS.SIZE * 0.8, BOSS.SIZE * 0.7);

    return boss;
  }

  static update(scene, boss, time) {
    const state = boss.getData('state');

    if (state === 'entering') {
      boss.setVelocityY(60);
      if (boss.y >= 80) {
        boss.setVelocityY(0);
        boss.setData('state', 'fighting');
        boss.setData('attackTimer', time);
        scene.hud.showBossHP(boss.getData('maxHp'));
      }
    } else if (state === 'fighting') {
      Boss.fightBehavior(scene, boss, time);
    }
  }

  static fightBehavior(scene, boss, time) {
    // Lateral drift
    if (!boss.getData('charging')) {
      const dir = boss.getData('strafeDir');
      boss.setVelocityX(BOSS.SPEED * dir);
      if (boss.x < 60) boss.setData('strafeDir', 1);
      if (boss.x > GAME.WIDTH - 60) boss.setData('strafeDir', -1);

      // Keep boss inside arena so it cannot drift out of view.
      boss.x = Phaser.Math.Clamp(boss.x, 60, GAME.WIDTH - 60);
      boss.y = Phaser.Math.Clamp(boss.y, 60, 220);
    }

    // Attack cycle
    const lastAttack = boss.getData('attackTimer');
    if (time > lastAttack + BOSS.ATTACK_INTERVAL) {
      boss.setData('attackTimer', time);
      const bossIndex = boss.getData('bossIndex');
      const attackIndex = boss.getData('currentAttack');

      // Final boss (index 2) has 4 attacks including spiral
      const attackCount = bossIndex >= 2 ? 4 : 3;
      boss.setData('currentAttack', (attackIndex + 1) % attackCount);

      switch (attackIndex) {
        case 0:
          Boss.bulletRain(scene, boss);
          break;
        case 1:
          Boss.spreadShot(scene, boss);
          break;
        case 2:
          Boss.charge(scene, boss);
          break;
        case 3:
          Boss.spiralShot(scene, boss);
          break;
      }
    }
  }

  // Fire a line of 5 bullets downward
  static bulletRain(scene, boss) {
    const count = BOSS.ATTACKS.BULLET_RAIN.count;
    const speed = BOSS.ATTACKS.BULLET_RAIN.speed;
    const spacing = 30;
    const startX = boss.x - ((count - 1) * spacing) / 2;

    for (let i = 0; i < count; i++) {
      const bullet = scene.enemyBullets.create(startX + i * spacing, boss.y + 40, TEXTURES.ENEMY_BULLET);
      if (bullet) {
        bullet.setVelocity(0, speed);
        bullet.setScale(1.3);
        bullet.body.setSize(8, 8);
        scene.time.delayedCall(3000, () => {
          if (bullet.active) bullet.destroy();
        });
      }
    }
  }

  // Fire 7 bullets in a fan pattern
  static spreadShot(scene, boss) {
    const count = BOSS.ATTACKS.SPREAD_SHOT.count;
    const speed = BOSS.ATTACKS.SPREAD_SHOT.speed;
    const angleRange = Math.PI * 0.6;
    const startAngle = Math.PI / 2 - angleRange / 2;

    for (let i = 0; i < count; i++) {
      const angle = startAngle + (i / (count - 1)) * angleRange;
      const vx = Math.cos(angle) * speed;
      const vy = Math.sin(angle) * speed;

      const bullet = scene.enemyBullets.create(boss.x, boss.y + 30, TEXTURES.ENEMY_BULLET);
      if (bullet) {
        bullet.setVelocity(vx, vy);
        bullet.setScale(1.3);
        bullet.body.setSize(8, 8);
        scene.time.delayedCall(3000, () => {
          if (bullet.active) bullet.destroy();
        });
      }
    }
  }

  // Charge toward player X position, then retreat
  static charge(scene, boss) {
    boss.setData('charging', true);
    const playerX = scene.player.sprite.x;
    const chargeSpeed = BOSS.ATTACKS.CHARGE.speed;
    const dir = playerX > boss.x ? 1 : -1;

    boss.setVelocity(chargeSpeed * dir * 0.6, chargeSpeed * 0.4);

    scene.time.delayedCall(800, () => {
      if (!boss.active) return;
      boss.setVelocity(0, -BOSS.ATTACKS.CHARGE.retreatSpeed);
      scene.time.delayedCall(600, () => {
        if (!boss.active) return;
        boss.setVelocityY(0);
        boss.setData('charging', false);
        boss.x = Phaser.Math.Clamp(boss.x, 60, GAME.WIDTH - 60);
        boss.y = Phaser.Math.Clamp(boss.y, 60, 200);
      });
    });
  }

  // Spiral Shot: 12 bullets fired in a rotating circle pattern
  static spiralShot(scene, boss) {
    const count = BOSS.ATTACKS.SPIRAL.count;
    const speed = BOSS.ATTACKS.SPIRAL.speed;

    for (let i = 0; i < count; i++) {
      scene.time.delayedCall(i * 80, () => {
        if (!boss.active) return;
        const angle = (i / count) * Math.PI * 2;
        const vx = Math.cos(angle) * speed;
        const vy = Math.sin(angle) * speed;

        const bullet = scene.enemyBullets.create(boss.x, boss.y + 20, TEXTURES.ENEMY_BULLET);
        if (bullet) {
          bullet.setVelocity(vx, vy);
          bullet.setScale(1.3);
          bullet.body.setSize(8, 8);
          scene.time.delayedCall(3000, () => {
            if (bullet.active) bullet.destroy();
          });
        }
      });
    }
  }

  static takeDamage(scene, boss, amount) {
    const hp = boss.getData('hp') - amount;
    boss.setData('hp', hp);

    // Flash
    boss.setTint(0xffffff);
    scene.time.delayedCall(60, () => {
      if (boss.active) boss.clearTint();
    });

    // Update HUD health bar
    scene.hud.updateBossHP(hp, boss.getData('maxHp'));

    if (hp <= 0) {
      return true; // defeated
    }
    return false;
  }
}
