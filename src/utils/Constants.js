export const GAME = {
  WIDTH: 800,
  HEIGHT: 600,
  BACKGROUND_COLOR: 0x0a0a2e
};

export const PLAYER = {
  SPEED: 300,
  DRAG: 600,
  MAX_SPEED: 400,
  FIRE_RATE: 250,
  RAPID_FIRE_RATE: 100,
  INITIAL_LIVES: 3,
  INVINCIBILITY_DURATION: 1500,
  SHIELD_DURATION: 5000,
  RAPID_FIRE_DURATION: 6000,
  MULTI_SHOT_DURATION: 6000
};

export const BULLET = {
  SPEED: -500,
  LIFESPAN: 2000
};

export const AMMO = {
  MAGAZINE_SIZE: 30,
  RELOAD_TIME: 1500,
  MULTI_SHOT_COST: 3,
  SINGLE_SHOT_COST: 1
};

export const ASTEROID = {
  SIZES: {
    LARGE:  { radius: 40, speed: { min: 60,  max: 120 }, score: 20 },
    MEDIUM: { radius: 24, speed: { min: 80,  max: 160 }, score: 50 },
    SMALL:  { radius: 12, speed: { min: 100, max: 200 }, score: 100 }
  },
  SPLIT_COUNT: 2,
  INITIAL_SPAWN_DELAY: 1500,
  MIN_SPAWN_DELAY: 400
};

export const ENEMY = {
  TYPES: {
    SCOUT: {
      hp: 1, speed: 180, fireRate: 2000, bulletSpeed: 250,
      score: 150, color: 0xff3333, size: 20
    },
    FIGHTER: {
      hp: 2, speed: 120, fireRate: 1500, bulletSpeed: 300,
      burstCount: 2, score: 300, color: 0xff8800, size: 26
    },
    HEAVY: {
      hp: 4, speed: 60, fireRate: 2500, bulletSpeed: 200,
      spreadCount: 3, score: 500, color: 0xaa44ff, size: 34
    },
    KAMIKAZE: {
      hp: 1, speed: 190, fireRate: Infinity, bulletSpeed: 0,
      score: 100, color: 0xffff00, size: 16
    },
    SNIPER: {
      hp: 2, speed: 30, fireRate: 3000, bulletSpeed: 400,
      score: 400, color: 0x00ff88, size: 22
    },
    CARRIER: {
      hp: 6, speed: 40, fireRate: 3000, bulletSpeed: 200,
      score: 600, color: 0x8888ff, size: 40
    },
    STEALTH: {
      hp: 2, speed: 100, fireRate: 2500, bulletSpeed: 250,
      score: 350, color: 0x666666, size: 20
    }
  },
  DROP_CHANCE: 0.15,
  UNLOCK_LEVELS: {
    SCOUT: 2,
    FIGHTER: 4,
    KAMIKAZE: 5,
    HEAVY: 7,
    SNIPER: 8,
    STEALTH: 10,
    CARRIER: 12
  }
};

export const BOSS = {
  LEVELS: [5, 10, 15],
  HP: [30, 45, 60],
  SCORE: [3500, 6000, 9000],
  SIZE: 80,
  SPEED: 18,
  COLOR: 0xff1111,
  ATTACK_INTERVAL: 4500,
  BULLET_DAMAGE: 6,
  ATTACKS: {
    BULLET_RAIN: { count: 3, speed: 150 },
    SPREAD_SHOT: { count: 3, speed: 130 },
    CHARGE: { speed: 140, retreatSpeed: 60 },
    SPIRAL: { count: 6, speed: 120 }
  }
};

export const POWERUP = {
  DROP_CHANCE: 0.09,
  FALL_SPEED: 120,
  TYPES: {
    SHIELD:     { color: 0x00ffff, label: 'S', weight: 30 },
    RAPID_FIRE: { color: 0xff8800, label: 'R', weight: 30 },
    MULTI_SHOT: { color: 0xff00ff, label: 'M', weight: 25 },
    EXTRA_LIFE: { color: 0x00ff00, label: '+', weight: 10 },
    BOMB:       { color: 0xff0000, label: 'B', weight: 5 }
  }
};

export const WAVE = {
  FIRST_WAVE_LEVEL: 2,
  INTERVAL: { min: 15000, max: 20000 },
  FORMATIONS: {
    V_SHAPE: { count: 5 },
    LINE: { count: 5 },
    ZIGZAG: { count: 4 },
    SURROUND: { count: 4 }
  }
};

export const DIFFICULTY = {
  INCREASE_INTERVAL: 10000,
  SPEED_MULTIPLIER_STEP: 0.08,
  SPAWN_DELAY_REDUCTION: 100,
  MAX_LEVEL: 15,
  ENEMY_HP_STEP_LEVELS: 3,
  ENEMY_SPEED_STEP: 0.05,
  ENEMY_BULLET_SPEED_STEP: 0.04,
  ENEMY_FIRE_RATE_STEP: 0.03,
  WAVE_SIZE_STEP_LEVELS: 4,
  ASTEROID_EXTRA_SPAWN_STEP: 0.04
};

export const LEVEL_PROGRESS = {
  BASE_TARGET: 24,
  STEP_PER_LEVEL: 10,
  KILL_VALUES: {
    ASTEROID_SMALL: 1,
    ASTEROID_MEDIUM: 2,
    ASTEROID_LARGE: 3,
    ENEMY_SCOUT: 4,
    ENEMY_KAMIKAZE: 4,
    ENEMY_FIGHTER: 6,
    ENEMY_STEALTH: 6,
    ENEMY_SNIPER: 6,
    ENEMY_HEAVY: 8,
    ENEMY_CARRIER: 10
  }
};

export const DIFFICULTY_PRESETS = {
  EASY: {
    label: 'Easy',
    asteroidSpeedStepMult: 0.6,
    spawnReductionMult: 0.6,
    enemyHpBonusMult: 0.5,
    enemySpeedStepMult: 0.65,
    enemyBulletStepMult: 0.65,
    enemyFireRateStepMult: 0.7,
    waveSizeBonusMult: 0.6,
    waveDelayStepMult: 0.7,
    extraAsteroidChanceMult: 0.6
  },
  NORMAL: {
    label: 'Normal',
    asteroidSpeedStepMult: 1,
    spawnReductionMult: 1,
    enemyHpBonusMult: 1,
    enemySpeedStepMult: 1,
    enemyBulletStepMult: 1,
    enemyFireRateStepMult: 1,
    waveSizeBonusMult: 1,
    waveDelayStepMult: 1,
    extraAsteroidChanceMult: 1
  },
  HARD: {
    label: 'Hard',
    asteroidSpeedStepMult: 1.6,
    spawnReductionMult: 1.4,
    enemyHpBonusMult: 1.8,
    enemySpeedStepMult: 1.5,
    enemyBulletStepMult: 1.5,
    enemyFireRateStepMult: 1.4,
    waveSizeBonusMult: 1.4,
    waveDelayStepMult: 1.5,
    extraAsteroidChanceMult: 1.5
  }
};

export const COMBO = {
  TIMEOUT: 3000,
  MAX_MULTIPLIER: 10
};

export const BOMB = {
  INITIAL_COUNT: 1
};

export const STAGE = {
  STAGES: [
    { name: 'SECTOR ALPHA', levels: [1, 5],   bgColor: 0x0a0a2e },
    { name: 'NEBULA ZONE',  levels: [6, 10],  bgColor: 0x1a0a2e },
    { name: 'DARK CORE',    levels: [11, 15], bgColor: 0x0a0000 }
  ],
  getStage(level) {
    return STAGE.STAGES.findIndex(s => level >= s.levels[0] && level <= s.levels[1]);
  }
};

export const TEXTURES = {
  PLAYER: 'player',
  BULLET: 'bullet',
  ENEMY_BULLET: 'enemy_bullet',
  ASTEROID_LARGE: 'asteroid_large',
  ASTEROID_MEDIUM: 'asteroid_medium',
  ASTEROID_SMALL: 'asteroid_small',
  ENEMY_SCOUT: 'enemy_scout',
  ENEMY_FIGHTER: 'enemy_fighter',
  ENEMY_HEAVY: 'enemy_heavy',
  ENEMY_KAMIKAZE: 'enemy_kamikaze',
  ENEMY_SNIPER: 'enemy_sniper',
  ENEMY_CARRIER: 'enemy_carrier',
  ENEMY_STEALTH: 'enemy_stealth',
  BOSS: 'boss',
  POWERUP_SHIELD: 'powerup_shield',
  POWERUP_RAPID: 'powerup_rapid',
  POWERUP_MULTI: 'powerup_multi',
  POWERUP_LIFE: 'powerup_life',
  POWERUP_BOMB: 'powerup_bomb',
  PARTICLE: 'particle',
  SHIELD_EFFECT: 'shield_effect'
};
