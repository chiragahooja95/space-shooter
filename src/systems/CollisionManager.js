export class CollisionManager {
  constructor(scene) {
    this.scene = scene;

    // Player bullet hits asteroid
    scene.physics.add.overlap(
      scene.bullets,
      scene.asteroids,
      (bullet, asteroid) => scene.destroyAsteroid(bullet, asteroid),
      null, scene
    );

    // Player hits asteroid
    scene.physics.add.overlap(
      scene.player.sprite,
      scene.asteroids,
      (player, asteroid) => scene.playerCollideAsteroid(asteroid),
      null, scene
    );

    // Player bullet hits enemy
    scene.physics.add.overlap(
      scene.bullets,
      scene.enemies,
      (bullet, enemy) => scene.bulletHitEnemy(bullet, enemy),
      null, scene
    );

    // Enemy bullet hits player
    scene.physics.add.overlap(
      scene.player.sprite,
      scene.enemyBullets,
      (player, bullet) => scene.enemyBulletHitPlayer(bullet),
      null, scene
    );

    // Player hits enemy
    scene.physics.add.overlap(
      scene.player.sprite,
      scene.enemies,
      (player, enemy) => scene.playerCollideEnemy(enemy),
      null, scene
    );

    // Player collects power-up
    scene.physics.add.overlap(
      scene.player.sprite,
      scene.powerUps,
      (player, powerUp) => scene.collectPowerUp(powerUp),
      null, scene
    );
  }

  // Call after boss spawns to add boss-specific colliders
  addBossColliders(boss) {
    const scene = this.scene;

    // Player bullet hits boss
    scene.physics.add.overlap(
      scene.bullets,
      boss,
      (a, b) => scene.bulletHitBoss(a, b),
      null, scene
    );

    // Boss collides with player
    scene.physics.add.overlap(
      scene.player.sprite,
      boss,
      () => scene.playerHit(),
      null, scene
    );
  }
}
