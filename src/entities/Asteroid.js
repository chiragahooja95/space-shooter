import Phaser from 'phaser';
import { GAME, ASTEROID, TEXTURES } from '../utils/Constants.js';

export class Asteroid {

  static textureFor(size) {
    return {
      LARGE: TEXTURES.ASTEROID_LARGE,
      MEDIUM: TEXTURES.ASTEROID_MEDIUM,
      SMALL: TEXTURES.ASTEROID_SMALL
    }[size];
  }

  static spawnRandom(scene, size) {
    const config = ASTEROID.SIZES[size];
    const speedMult = scene.difficultyManager
      ? scene.difficultyManager.speedMultiplier : 1;
    let x, y, vx, vy;
    const roll = Math.random();

    if (roll < 0.7) {
      // From top
      x = Phaser.Math.Between(50, GAME.WIDTH - 50);
      y = -config.radius;
      vx = Phaser.Math.Between(-60, 60);
      vy = Phaser.Math.Between(config.speed.min, config.speed.max) * speedMult;
    } else if (roll < 0.85) {
      // From left
      x = -config.radius;
      y = Phaser.Math.Between(0, GAME.HEIGHT / 2);
      vx = Phaser.Math.Between(config.speed.min, config.speed.max) * speedMult * 0.8;
      vy = Phaser.Math.Between(40, 100) * speedMult;
    } else {
      // From right
      x = GAME.WIDTH + config.radius;
      y = Phaser.Math.Between(0, GAME.HEIGHT / 2);
      vx = -Phaser.Math.Between(config.speed.min, config.speed.max) * speedMult * 0.8;
      vy = Phaser.Math.Between(40, 100) * speedMult;
    }

    Asteroid.createSprite(scene, x, y, vx, vy, size);
  }

  static spawnAt(scene, x, y, size) {
    const config = ASTEROID.SIZES[size];
    const speedMult = scene.difficultyManager
      ? scene.difficultyManager.speedMultiplier : 1;
    const angle = Phaser.Math.FloatBetween(-Math.PI * 0.75, -Math.PI * 0.25);
    const speed = Phaser.Math.Between(config.speed.min, config.speed.max) * speedMult;
    const vx = Math.cos(angle) * speed * Phaser.Math.FloatBetween(0.5, 1.5);
    const vy = Math.abs(Math.sin(angle) * speed);

    Asteroid.createSprite(scene, x, y, vx, vy, size);
  }

  static createSprite(scene, x, y, vx, vy, size) {
    const texture = Asteroid.textureFor(size);
    const asteroid = scene.asteroids.create(x, y, texture);
    if (!asteroid) return;
    asteroid.setVelocity(vx, vy);
    asteroid.setData('size', size);
    asteroid.setAngularVelocity(Phaser.Math.Between(-120, 120));
    const r = ASTEROID.SIZES[size].radius * 0.8;
    asteroid.body.setCircle(r, asteroid.width / 2 - r, asteroid.height / 2 - r);
    return asteroid;
  }
}
