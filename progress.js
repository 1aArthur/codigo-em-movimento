export const STORAGE_KEY = 'codigo-em-movimento-progress-v1';
export const TRACK_LIMITS = Object.freeze({ '30': 30, '100': 100 });
const DAY_MS = 24 * 60 * 60 * 1000;

export function createEmptyProgress() {
  return { schema: 1, courses: { '30': {}, '100': {} } };
}

export function todayKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function ordinalForDateKey(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  return Math.floor(date.getTime() / DAY_MS);
}

export function parseProgress(raw) {
  if (raw == null || raw === '') return null;
  let parsed;
  try {
    parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== 'object' || parsed.schema !== 1 || !parsed.courses || typeof parsed.courses !== 'object') return null;

  const normalized = createEmptyProgress();
  for (const track of Object.keys(TRACK_LIMITS)) {
    const entries = parsed.courses[track] ?? {};
    if (!entries || typeof entries !== 'object' || Array.isArray(entries)) return null;
    for (const [dayKey, dateKey] of Object.entries(entries)) {
      const day = Number(dayKey);
      if (!Number.isInteger(day) || day < 1 || day > TRACK_LIMITS[track] || String(day) !== dayKey) return null;
      if (ordinalForDateKey(dateKey) == null) return null;
      normalized.courses[track][dayKey] = dateKey;
    }
  }
  return normalized;
}

export function toggleDay(progress, track, day, completedOn = todayKey()) {
  const limit = TRACK_LIMITS[String(track)];
  if (!limit || !Number.isInteger(Number(day)) || Number(day) < 1 || Number(day) > limit || ordinalForDateKey(completedOn) == null) {
    return progress;
  }
  const trackKey = String(track);
  const dayKey = String(Number(day));
  const next = {
    schema: 1,
    courses: {
      '30': { ...(progress?.courses?.['30'] ?? {}) },
      '100': { ...(progress?.courses?.['100'] ?? {}) }
    }
  };
  if (next.courses[trackKey][dayKey]) delete next.courses[trackKey][dayKey];
  else next.courses[trackKey][dayKey] = completedOn;
  return next;
}

export function getProgressStats(track, progress, today = todayKey()) {
  const trackKey = String(track);
  const limit = TRACK_LIMITS[trackKey] ?? 0;
  const entries = progress?.courses?.[trackKey] ?? {};
  const completed = Object.keys(entries).filter((day) => Number.isInteger(Number(day)) && Number(day) >= 1 && Number(day) <= limit).length;
  const todayOrdinal = ordinalForDateKey(today);
  const ordinals = [...new Set(Object.values(entries)
    .map(ordinalForDateKey)
    .filter((ordinal) => ordinal != null && (todayOrdinal == null || ordinal <= todayOrdinal)))].sort((a, b) => a - b);
  const dateSet = new Set(ordinals);
  let currentStreak = 0;
  if (todayOrdinal != null) {
    let cursor = dateSet.has(todayOrdinal) ? todayOrdinal : dateSet.has(todayOrdinal - 1) ? todayOrdinal - 1 : null;
    while (cursor != null && dateSet.has(cursor)) {
      currentStreak += 1;
      cursor -= 1;
    }
  }
  let bestStreak = 0;
  let run = 0;
  let previous = null;
  for (const ordinal of ordinals) {
    run = previous != null && ordinal === previous + 1 ? run + 1 : 1;
    bestStreak = Math.max(bestStreak, run);
    previous = ordinal;
  }
  return {
    completed,
    total: limit,
    percent: limit ? Math.round((completed / limit) * 100) : 0,
    studyDays: ordinals.length,
    currentStreak,
    bestStreak
  };
}
