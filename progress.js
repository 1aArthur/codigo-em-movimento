export const STORAGE_KEY = 'codigo-em-movimento-progress-v1';
export const TRACK_LIMITS = Object.freeze({ '30': 30, '100': 100 });
const DAY_MS = 24 * 60 * 60 * 1000;
export const MAX_NOTE = 2000;
export const MAX_BACKUP_BYTES = 1_700_000;

export function createEmptyProgress() {
  return { schema: 2, courses: { '30': {}, '100': {} }, notes: { '30': {}, '100': {} } };
}

export function millisecondsToNextDay(date = new Date()) {
  const midnight = new Date(date);
  midnight.setHours(24, 0, 0, 0);
  return midnight.getTime() - date.getTime();
}

export function serializeProgress(progress, date = new Date()) {
  return JSON.stringify({ ...progress, exportedAt: date.toISOString() }, null, 2);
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

const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)
  && [Object.prototype, null].includes(Object.getPrototypeOf(value));
const trackKeys = Object.keys(TRACK_LIMITS);
const validDay = (track, day) => Object.hasOwn(TRACK_LIMITS, track) && /^\d+$/.test(String(day))
  && String(Number(day)) === String(day) && Number(day) >= 1 && Number(day) <= TRACK_LIMITS[track];

export function parseProgress(raw) {
  if (raw == null || raw === '') return null;
  let parsed;
  try {
    if (typeof raw === 'string' && (raw.length > MAX_BACKUP_BYTES || new TextEncoder().encode(raw).length > MAX_BACKUP_BYTES)) return null;
    parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
  } catch {
    return null;
  }
  if (!isRecord(parsed) || ![1, 2].includes(parsed.schema) || !Object.hasOwn(parsed, 'courses')) return null;
  const expected = parsed.schema === 1 ? ['schema', 'courses', 'exportedAt'] : ['schema', 'courses', 'notes', 'exportedAt'];
  if (!Object.keys(parsed).every((key) => expected.includes(key))) return null;
  if (Object.hasOwn(parsed, 'exportedAt') && (typeof parsed.exportedAt !== 'string' || parsed.exportedAt.length > 32 || !Number.isFinite(Date.parse(parsed.exportedAt)))) return null;
  const normalized = createEmptyProgress();
  for (const group of parsed.schema === 1 ? ['courses'] : ['courses', 'notes']) {
    const records = parsed[group];
    if (!isRecord(records) || Object.keys(records).length !== trackKeys.length) return null;
    for (const track of trackKeys) {
      if (!Object.hasOwn(records, track) || !isRecord(records[track])) return null;
      for (const [day, value] of Object.entries(records[track])) {
        if (!validDay(track, day)) return null;
        if (group === 'courses' && ordinalForDateKey(value) == null) return null;
        if (group === 'notes' && (typeof value !== 'string' || value.length > MAX_NOTE)) return null;
        if (value !== '') normalized[group][track][day] = value;
      }
    }
  }
  return normalized;
}

function changeEntry(progress, group, track, day, value) {
  const records = progress[group][track];
  if (records[day] === value) return progress;
  const next = { ...records };
  if (value === undefined) delete next[day];
  else next[day] = value;
  return { ...progress, [group]: { ...progress[group], [track]: next } };
}

export function completeDay(progress, track, day, completedOn = todayKey()) {
  if (!validDay(track, day) || ordinalForDateKey(completedOn) == null || progress.courses[track][day]) return progress;
  return changeEntry(progress, 'courses', track, day, completedOn);
}

export function uncompleteDay(progress, track, day) {
  return validDay(track, day) ? changeEntry(progress, 'courses', track, day, undefined) : progress;
}

export function toggleDay(progress, track, day, completedOn = todayKey()) {
  if (!validDay(track, day) || ordinalForDateKey(completedOn) == null) return progress;
  return progress.courses[track][day] ? uncompleteDay(progress, track, day) : completeDay(progress, track, day, completedOn);
}

export function setNote(progress, track, day, text) {
  if (!validDay(track, day) || typeof text !== 'string' || text.length > MAX_NOTE) return progress;
  return changeEntry(progress, 'notes', track, day, text || undefined);
}

export function resetTrack(progress, track) {
  if (!Object.hasOwn(TRACK_LIMITS, track)) return progress;
  return { ...progress, courses: { ...progress.courses, [track]: {} }, notes: { ...progress.notes, [track]: {} } };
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

