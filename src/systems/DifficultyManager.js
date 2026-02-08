import { DIFFICULTY, DIFFICULTY_PRESETS, LEVEL_PROGRESS, ASTEROID, BOSS, ENEMY, STAGE } from '../utils/Constants.js';

export class DifficultyManager {
  constructor(scene) {
    this.scene = scene;
    this.level = 1;
    this.speedMultiplier = 1.0;
    this.currentSpawnDelay = ASTEROID.INITIAL_SPAWN_DELAY;
    this.lastIncreaseTime = 0;
    this.bossActive = false;
    this.bossesDefeated = 0;
    this.currentStageIndex = 0;
    this.difficultyPreset = 'NORMAL';
    this.scaling = DIFFICULTY_PRESETS.NORMAL;
    this.progressPoints = 0;
    this.progressTarget = LEVEL_PROGRESS.BASE_TARGET;
  }

  setDifficultyPreset(preset) {
    const normalized = String(preset || 'NORMAL').toUpperCase();
    this.difficultyPreset = DIFFICULTY_PRESETS[normalized] ? normalized : 'NORMAL';
    this.scaling = DIFFICULTY_PRESETS[this.difficultyPreset];
  }

  syncToLevel(level) {
    const clampedLevel = Math.max(1, Math.min(level, DIFFICULTY.MAX_LEVEL));
    this.level = clampedLevel;
    this.progressTarget = this.getTargetForLevel(clampedLevel);
    this.progressPoints = 0;
    this.speedMultiplier = 1 + (clampedLevel - 1) * DIFFICULTY.SPEED_MULTIPLIER_STEP * this.scaling.asteroidSpeedStepMult;
    this.currentSpawnDelay = Math.max(
      ASTEROID.MIN_SPAWN_DELAY,
      ASTEROID.INITIAL_SPAWN_DELAY - (clampedLevel - 1) * DIFFICULTY.SPAWN_DELAY_REDUCTION * this.scaling.spawnReductionMult
    );
    this.currentStageIndex = Math.max(0, STAGE.getStage(clampedLevel));
    if (this.scene.hud?.updateLevelProgress) {
      this.scene.hud.updateLevelProgress(this.progressPoints, this.progressTarget);
    }
  }

  getTargetForLevel(level) {
    return LEVEL_PROGRESS.BASE_TARGET + (level - 1) * LEVEL_PROGRESS.STEP_PER_LEVEL;
  }

  update(_time) {
    // Progression is now driven by kill-based progress points.
  }

  registerProgress(points) {
    if (this.bossActive) return;
    if (this.level >= DIFFICULTY.MAX_LEVEL) return;
    if (!Number.isFinite(points) || points <= 0) return;

    this.progressPoints += points;

    while (this.progressPoints >= this.progressTarget && this.level < DIFFICULTY.MAX_LEVEL) {
      this.progressPoints -= this.progressTarget;
      this.level++;

      this.speedMultiplier += DIFFICULTY.SPEED_MULTIPLIER_STEP * this.scaling.asteroidSpeedStepMult;
      this.currentSpawnDelay = Math.max(
        ASTEROID.MIN_SPAWN_DELAY,
        this.currentSpawnDelay - DIFFICULTY.SPAWN_DELAY_REDUCTION * this.scaling.spawnReductionMult
      );

      this.scene.updateSpawnDelay(this.currentSpawnDelay);
      this.scene.hud.showLevelUp(this.level);

      const newStageIndex = STAGE.getStage(this.level);
      if (newStageIndex !== this.currentStageIndex && newStageIndex >= 0) {
        this.currentStageIndex = newStageIndex;
        const stageConfig = STAGE.STAGES[newStageIndex];
        this.scene.cameras.main.setBackgroundColor(stageConfig.bgColor);
      }

      this.progressTarget = this.getTargetForLevel(this.level);
      if (BOSS.LEVELS.includes(this.level)) {
        this.scene.time.delayedCall(1500, () => {
          this.scene.spawnBoss();
        });
        break;
      }
    }

    if (this.scene.hud?.updateLevelProgress) {
      this.scene.hud.updateLevelProgress(this.progressPoints, this.progressTarget);
    }
  }

  getAvailableEnemyTypes() {
    const types = [];
    if (this.level >= ENEMY.UNLOCK_LEVELS.SCOUT) types.push('SCOUT');
    if (this.level >= ENEMY.UNLOCK_LEVELS.FIGHTER) types.push('FIGHTER');
    if (this.level >= ENEMY.UNLOCK_LEVELS.KAMIKAZE) types.push('KAMIKAZE');
    if (this.level >= ENEMY.UNLOCK_LEVELS.HEAVY) types.push('HEAVY');
    if (this.level >= ENEMY.UNLOCK_LEVELS.SNIPER) types.push('SNIPER');
    if (this.level >= ENEMY.UNLOCK_LEVELS.STEALTH) types.push('STEALTH');
    if (this.level >= ENEMY.UNLOCK_LEVELS.CARRIER) types.push('CARRIER');
    return types;
  }

  setBossActive(active) {
    this.bossActive = active;
  }

  getEnemyHpBonus() {
    return Math.floor(((this.level - 1) / DIFFICULTY.ENEMY_HP_STEP_LEVELS) * this.scaling.enemyHpBonusMult);
  }

  getEnemySpeedMultiplier() {
    return 1 + Math.min((this.level - 1) * DIFFICULTY.ENEMY_SPEED_STEP * this.scaling.enemySpeedStepMult, 0.9);
  }

  getEnemyBulletSpeedMultiplier() {
    return 1 + Math.min((this.level - 1) * DIFFICULTY.ENEMY_BULLET_SPEED_STEP * this.scaling.enemyBulletStepMult, 0.7);
  }

  getEnemyFireRateMultiplier() {
    return Math.max(0.55, 1 - (this.level - 1) * DIFFICULTY.ENEMY_FIRE_RATE_STEP * this.scaling.enemyFireRateStepMult);
  }

  getWaveSizeBonus() {
    return Math.min(
      3,
      Math.floor(((this.level - 1) / DIFFICULTY.WAVE_SIZE_STEP_LEVELS) * this.scaling.waveSizeBonusMult)
    );
  }

  getWaveDelayMultiplier() {
    return Math.max(0.55, 1 - (this.level - 1) * 0.03 * this.scaling.waveDelayStepMult);
  }

  getExtraAsteroidSpawnChance() {
    return Math.min(
      0.45,
      (this.level - 1) * DIFFICULTY.ASTEROID_EXTRA_SPAWN_STEP * this.scaling.extraAsteroidChanceMult
    );
  }
}
