import { TEXTURES, ASTEROID, POWERUP, ENEMY, BOSS } from './Constants.js';

export class AssetGenerator {

  static generateAll(scene) {
    AssetGenerator.generatePlayer(scene);
    AssetGenerator.generateBullets(scene);
    AssetGenerator.generateAsteroids(scene);
    AssetGenerator.generateEnemies(scene);
    AssetGenerator.generateBoss(scene);
    AssetGenerator.generatePowerUps(scene);
    AssetGenerator.generateParticle(scene);
    AssetGenerator.generateShieldEffect(scene);
  }

  // Cyan triangle with orange engine glow
  static generatePlayer(scene) {
    const g = scene.add.graphics();
    g.fillStyle(0x00ffff, 1);
    g.fillTriangle(16, 0, 0, 40, 32, 40);
    g.fillStyle(0xff4400, 1);
    g.fillTriangle(10, 36, 16, 44, 22, 36);
    g.generateTexture(TEXTURES.PLAYER, 32, 44);
    g.destroy();
  }

  static generateBullets(scene) {
    // Player bullet — yellow circle
    let g = scene.add.graphics();
    g.fillStyle(0xffff00, 1);
    g.fillCircle(3, 3, 3);
    g.generateTexture(TEXTURES.BULLET, 6, 6);
    g.destroy();

    // Enemy bullet — red circle
    g = scene.add.graphics();
    g.fillStyle(0xff3333, 1);
    g.fillCircle(4, 4, 4);
    g.generateTexture(TEXTURES.ENEMY_BULLET, 8, 8);
    g.destroy();
  }

  // Irregular polygons for 3 asteroid sizes
  static generateAsteroids(scene) {
    const configs = [
      { key: TEXTURES.ASTEROID_LARGE,  r: ASTEROID.SIZES.LARGE.radius },
      { key: TEXTURES.ASTEROID_MEDIUM, r: ASTEROID.SIZES.MEDIUM.radius },
      { key: TEXTURES.ASTEROID_SMALL,  r: ASTEROID.SIZES.SMALL.radius }
    ];
    configs.forEach(({ key, r }) => {
      const g = scene.add.graphics();
      const size = r * 2;
      const cx = r;
      const cy = r;
      g.fillStyle(0x888888, 1);
      g.lineStyle(2, 0xaaaaaa, 1);
      g.beginPath();
      const verts = 8;
      for (let i = 0; i < verts; i++) {
        const angle = (i / verts) * Math.PI * 2;
        const wobble = 0.7 + Math.random() * 0.3;
        const vx = cx + Math.cos(angle) * r * wobble;
        const vy = cy + Math.sin(angle) * r * wobble;
        if (i === 0) g.moveTo(vx, vy);
        else g.lineTo(vx, vy);
      }
      g.closePath();
      g.fillPath();
      g.strokePath();
      g.generateTexture(key, size, size);
      g.destroy();
    });
  }

  static generateEnemies(scene) {
    // Scout — red diamond
    let g = scene.add.graphics();
    const ss = ENEMY.TYPES.SCOUT.size;
    g.fillStyle(ENEMY.TYPES.SCOUT.color, 1);
    g.lineStyle(2, 0xff6666, 1);
    g.fillTriangle(ss / 2, 0, 0, ss, ss, ss);
    g.fillTriangle(ss / 2, ss, 0, ss * 0.4, ss, ss * 0.4);
    g.strokeTriangle(ss / 2, 0, 0, ss, ss, ss);
    g.generateTexture(TEXTURES.ENEMY_SCOUT, ss, ss);
    g.destroy();

    // Fighter — orange arrow/chevron
    g = scene.add.graphics();
    const fs = ENEMY.TYPES.FIGHTER.size;
    g.fillStyle(ENEMY.TYPES.FIGHTER.color, 1);
    g.lineStyle(2, 0xffaa44, 1);
    g.beginPath();
    g.moveTo(fs / 2, 0);
    g.lineTo(fs, fs * 0.7);
    g.lineTo(fs * 0.75, fs);
    g.lineTo(fs / 2, fs * 0.75);
    g.lineTo(fs * 0.25, fs);
    g.lineTo(0, fs * 0.7);
    g.closePath();
    g.fillPath();
    g.strokePath();
    g.generateTexture(TEXTURES.ENEMY_FIGHTER, fs, fs);
    g.destroy();

    // Heavy — purple hexagon
    g = scene.add.graphics();
    const hs = ENEMY.TYPES.HEAVY.size;
    const hr = hs / 2;
    g.fillStyle(ENEMY.TYPES.HEAVY.color, 1);
    g.lineStyle(2, 0xcc66ff, 1);
    g.beginPath();
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2 - Math.PI / 2;
      const px = hr + Math.cos(angle) * hr;
      const py = hr + Math.sin(angle) * hr;
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.closePath();
    g.fillPath();
    g.strokePath();
    g.fillStyle(0x6622aa, 1);
    g.fillCircle(hr, hr, hr * 0.4);
    g.generateTexture(TEXTURES.ENEMY_HEAVY, hs, hs);
    g.destroy();

    // Kamikaze — yellow downward-pointing dart
    g = scene.add.graphics();
    const ks = ENEMY.TYPES.KAMIKAZE.size;
    g.fillStyle(ENEMY.TYPES.KAMIKAZE.color, 1);
    g.lineStyle(2, 0xdddd00, 1);
    g.beginPath();
    g.moveTo(ks / 2, ks);         // bottom point
    g.lineTo(0, 0);                // top-left
    g.lineTo(ks / 2, ks * 0.3);   // inner notch
    g.lineTo(ks, 0);               // top-right
    g.closePath();
    g.fillPath();
    g.strokePath();
    g.generateTexture(TEXTURES.ENEMY_KAMIKAZE, ks, ks);
    g.destroy();

    // Sniper — green cross/plus shape
    g = scene.add.graphics();
    const sn = ENEMY.TYPES.SNIPER.size;
    g.fillStyle(ENEMY.TYPES.SNIPER.color, 1);
    g.lineStyle(2, 0x00cc66, 1);
    const t = sn * 0.3; // thickness of cross arms
    g.fillRect((sn - t) / 2, 0, t, sn);       // vertical bar
    g.fillRect(0, (sn - t) / 2, sn, t);        // horizontal bar
    g.fillCircle(sn / 2, sn / 2, t * 0.6);     // center dot
    g.generateTexture(TEXTURES.ENEMY_SNIPER, sn, sn);
    g.destroy();

    // Carrier — large blue rectangle with details
    g = scene.add.graphics();
    const cs = ENEMY.TYPES.CARRIER.size;
    g.fillStyle(ENEMY.TYPES.CARRIER.color, 1);
    g.lineStyle(2, 0xaaaaff, 1);
    g.fillRect(2, 4, cs - 4, cs - 8);
    g.strokeRect(2, 4, cs - 4, cs - 8);
    // Bay doors
    g.fillStyle(0x4444aa, 1);
    g.fillRect(cs * 0.15, cs * 0.6, cs * 0.2, cs * 0.25);
    g.fillRect(cs * 0.65, cs * 0.6, cs * 0.2, cs * 0.25);
    // Bridge
    g.fillStyle(0xccccff, 1);
    g.fillRect(cs * 0.3, cs * 0.15, cs * 0.4, cs * 0.2);
    g.generateTexture(TEXTURES.ENEMY_CARRIER, cs, cs);
    g.destroy();

    // Stealth — gray transparent diamond
    g = scene.add.graphics();
    const st = ENEMY.TYPES.STEALTH.size;
    g.fillStyle(ENEMY.TYPES.STEALTH.color, 0.7);
    g.lineStyle(1, 0x999999, 0.5);
    g.beginPath();
    g.moveTo(st / 2, 0);
    g.lineTo(st, st / 2);
    g.lineTo(st / 2, st);
    g.lineTo(0, st / 2);
    g.closePath();
    g.fillPath();
    g.strokePath();
    g.generateTexture(TEXTURES.ENEMY_STEALTH, st, st);
    g.destroy();
  }

  // Boss — large red/black ship
  static generateBoss(scene) {
    const g = scene.add.graphics();
    const s = BOSS.SIZE;
    const cx = s / 2;

    // Main body — dark red
    g.fillStyle(0x880000, 1);
    g.beginPath();
    g.moveTo(cx, 0);
    g.lineTo(s, s * 0.3);
    g.lineTo(s * 0.85, s * 0.8);
    g.lineTo(s * 0.15, s * 0.8);
    g.lineTo(0, s * 0.3);
    g.closePath();
    g.fillPath();

    // Wings
    g.fillStyle(0xcc0000, 1);
    g.fillTriangle(0, s * 0.3, s * 0.25, s * 0.5, s * 0.1, s * 0.8);
    g.fillTriangle(s, s * 0.3, s * 0.75, s * 0.5, s * 0.9, s * 0.8);

    // Cockpit
    g.fillStyle(0xff4444, 1);
    g.fillCircle(cx, s * 0.4, s * 0.12);

    // Engine glow
    g.fillStyle(0xff6600, 1);
    g.fillRect(s * 0.25, s * 0.78, s * 0.15, s * 0.1);
    g.fillRect(s * 0.6, s * 0.78, s * 0.15, s * 0.1);

    g.lineStyle(2, 0xff3333, 1);
    g.strokeRect(0, 0, s, s * 0.88);

    g.generateTexture(TEXTURES.BOSS, s, s);
    g.destroy();
  }

  // Power-up icons — colored rounded squares
  static generatePowerUps(scene) {
    const mapping = [
      { key: TEXTURES.POWERUP_SHIELD, color: POWERUP.TYPES.SHIELD.color },
      { key: TEXTURES.POWERUP_RAPID,  color: POWERUP.TYPES.RAPID_FIRE.color },
      { key: TEXTURES.POWERUP_MULTI,  color: POWERUP.TYPES.MULTI_SHOT.color },
      { key: TEXTURES.POWERUP_LIFE,   color: POWERUP.TYPES.EXTRA_LIFE.color },
      { key: TEXTURES.POWERUP_BOMB,   color: POWERUP.TYPES.BOMB.color }
    ];
    mapping.forEach(({ key, color }) => {
      const g = scene.add.graphics();
      g.fillStyle(color, 0.8);
      g.fillRoundedRect(0, 0, 28, 28, 6);
      g.lineStyle(2, 0xffffff, 1);
      g.strokeRoundedRect(0, 0, 28, 28, 6);
      g.generateTexture(key, 28, 28);
      g.destroy();
    });
  }

  static generateParticle(scene) {
    const g = scene.add.graphics();
    g.fillStyle(0xffffff, 1);
    g.fillRect(0, 0, 4, 4);
    g.generateTexture(TEXTURES.PARTICLE, 4, 4);
    g.destroy();
  }

  static generateShieldEffect(scene) {
    const g = scene.add.graphics();
    g.lineStyle(2, 0x00ffff, 0.6);
    g.strokeCircle(24, 24, 24);
    g.fillStyle(0x00ffff, 0.15);
    g.fillCircle(24, 24, 24);
    g.generateTexture(TEXTURES.SHIELD_EFFECT, 48, 48);
    g.destroy();
  }
}
