import { describe, expect, it, vi } from 'vitest';
import { DifficultyManager } from './DifficultyManager.js';
import { ASTEROID, BOSS, LEVEL_PROGRESS } from '../utils/Constants.js';

function createScene() {
  return {
    updateSpawnDelay: vi.fn(),
    spawnBoss: vi.fn(),
    hud: {
      showLevelUp: vi.fn(),
      updateLevelProgress: vi.fn()
    },
    cameras: {
      main: {
        setBackgroundColor: vi.fn()
      }
    },
    time: {
      delayedCall: vi.fn()
    }
  };
}

describe('DifficultyManager', () => {
  it('levels up when enough progress points are earned', () => {
    const scene = createScene();
    const manager = new DifficultyManager(scene);

    manager.registerProgress(LEVEL_PROGRESS.BASE_TARGET);

    expect(manager.level).toBe(2);
    expect(manager.speedMultiplier).toBeGreaterThan(1);
    expect(manager.currentSpawnDelay).toBe(
      ASTEROID.INITIAL_SPAWN_DELAY - 100
    );
    expect(scene.updateSpawnDelay).toHaveBeenCalledWith(manager.currentSpawnDelay);
    expect(scene.hud.showLevelUp).toHaveBeenCalledWith(2);
  });

  it('does not progress while boss is active', () => {
    const scene = createScene();
    const manager = new DifficultyManager(scene);
    manager.setBossActive(true);

    manager.registerProgress(999);

    expect(manager.level).toBe(1);
    expect(scene.updateSpawnDelay).not.toHaveBeenCalled();
  });

  it('schedules boss spawn when a boss level is reached via progress', () => {
    const scene = createScene();
    const manager = new DifficultyManager(scene);
    manager.syncToLevel(BOSS.LEVELS[0] - 1);

    manager.registerProgress(1000);

    expect(manager.level).toBe(BOSS.LEVELS[0]);
    expect(scene.time.delayedCall).toHaveBeenCalledTimes(1);
    const [, callback] = scene.time.delayedCall.mock.calls[0];
    callback();
    expect(scene.spawnBoss).toHaveBeenCalledTimes(1);
  });
});
