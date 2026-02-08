const SETTINGS_KEY = 'spaceShooterSettingsV2';
const SCORES_KEY = 'spaceShooterHighScoresV2';
const ACHIEVEMENTS_KEY = 'spaceShooterAchievementsV2';

export const ACHIEVEMENTS = [
  { id: 'first_blood', name: 'First Blood', description: 'Finish one game.' },
  { id: 'score_5k', name: '5K Pilot', description: 'Score at least 5,000 points.' },
  { id: 'score_20k', name: '20K Ace', description: 'Score at least 20,000 points.' },
  { id: 'reach_lvl_10', name: 'Deep Space', description: 'Reach level 10.' },
  { id: 'boss_slayer', name: 'Boss Slayer', description: 'Defeat at least one boss.' }
];

export function getDefaultSettings() {
  return {
    difficulty: 'NORMAL',
    controlMode: 'KEYBOARD',
    mouseSensitivity: 1,
    keyboardSensitivity: 1,
    autoShoot: false,
    musicEnabled: true,
    keybinds: {
      up: 'KeyW',
      down: 'KeyS',
      left: 'KeyA',
      right: 'KeyD',
      fire: 'Space',
      bomb: 'KeyB'
    },
    cheatUnlocked: false
  };
}

function safeParse(raw, fallback) {
  try {
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function loadSettings() {
  const settings = safeParse(localStorage.getItem(SETTINGS_KEY), {});
  return {
    ...getDefaultSettings(),
    ...settings,
    keybinds: {
      ...getDefaultSettings().keybinds,
      ...(settings.keybinds || {})
    }
  };
}

export function saveSettings(settings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function loadHighScores() {
  return safeParse(localStorage.getItem(SCORES_KEY), []);
}

export function recordHighScore(entry) {
  const all = loadHighScores();
  all.push(entry);
  all.sort((a, b) => b.score - a.score);
  const trimmed = all.slice(0, 10);
  localStorage.setItem(SCORES_KEY, JSON.stringify(trimmed));
  return trimmed;
}

export function loadAchievements() {
  const raw = safeParse(localStorage.getItem(ACHIEVEMENTS_KEY), {});
  const out = {};
  ACHIEVEMENTS.forEach(a => {
    out[a.id] = Boolean(raw[a.id]);
  });
  return out;
}

export function updateAchievementsFromRun(run) {
  const current = loadAchievements();
  const newlyUnlocked = [];
  const maybeUnlock = (id, shouldUnlock) => {
    if (shouldUnlock && !current[id]) {
      current[id] = true;
      newlyUnlocked.push(id);
    }
  };

  maybeUnlock('first_blood', true);
  maybeUnlock('score_5k', run.score >= 5000);
  maybeUnlock('score_20k', run.score >= 20000);
  maybeUnlock('reach_lvl_10', run.level >= 10);
  maybeUnlock('boss_slayer', run.bossesDefeated >= 1);

  localStorage.setItem(ACHIEVEMENTS_KEY, JSON.stringify(current));
  return { all: current, newlyUnlocked };
}
