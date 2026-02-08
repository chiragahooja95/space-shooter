import { describe, expect, it, vi } from 'vitest';
import { ComboManager } from './ComboManager.js';
import { COMBO } from '../utils/Constants.js';

function createScene() {
  return {
    hud: {
      showCombo: vi.fn(),
      hideCombo: vi.fn()
    },
    audioManager: {
      playCombo: vi.fn()
    }
  };
}

describe('ComboManager', () => {
  it('starts a combo on first kill and applies no multiplier bonus', () => {
    const manager = new ComboManager(createScene());
    const score = manager.registerKill(1000, 150);

    expect(score).toBe(150);
    expect(manager.combo).toBe(1);
    expect(manager.multiplier).toBe(1);
  });

  it('increments combo and triggers combo feedback within timeout', () => {
    const scene = createScene();
    const manager = new ComboManager(scene);

    manager.registerKill(1000, 100);
    const score = manager.registerKill(1000 + COMBO.TIMEOUT - 10, 100);

    expect(score).toBe(200);
    expect(manager.combo).toBe(2);
    expect(manager.multiplier).toBe(2);
    expect(scene.hud.showCombo).toHaveBeenCalledWith(2);
    expect(scene.audioManager.playCombo).toHaveBeenCalledTimes(1);
  });

  it('resets combo and hides HUD after timeout', () => {
    const scene = createScene();
    const manager = new ComboManager(scene);

    manager.registerKill(1000, 100);
    manager.registerKill(1500, 100);
    manager.update(1500 + COMBO.TIMEOUT + 1);

    expect(manager.combo).toBe(0);
    expect(manager.multiplier).toBe(1);
    expect(scene.hud.hideCombo).toHaveBeenCalledTimes(1);
  });
});
