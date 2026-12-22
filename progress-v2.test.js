import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import * as p from './progress.js';

const day = '2026-03-08';

test('registra uma missão só uma vez, sem trocar a data nem mexer na outra rota', () => {
  const start = p.createEmptyProgress();
  const once = p.completeDay(start, '30', 1, day);
  assert.equal(p.completeDay(once, '30', 1, '2026-03-09'), once);
  const twice = p.completeDay(once, '30', 2, day);
  assert.equal(p.getProgressStats('30', twice, day).completed, 2);
  assert.equal(p.getProgressStats('30', twice, day).studyDays, 1);
  assert.equal(p.getProgressStats('100', twice, day).completed, 0);
  assert.equal(p.completeDay(twice, '30', 31, day), twice);
  assert.equal(p.getProgressStats('30', p.uncompleteDay(twice, '30', 1), day).completed, 1);
});

test('vira na meia-noite local e conta dias consecutivos mesmo com horário de verão', () => {
  const source = `import { todayKey, getProgressStats, millisecondsToNextDay } from './progress.js';
    const before = new Date('2026-03-08T04:59:59Z');
    const after = new Date('2026-03-08T05:00:00Z');
    const progress = { courses: { '30': { 1: '2026-03-07', 2: '2026-03-08', 3: '2026-03-09' } } };
    console.log(JSON.stringify([todayKey(before), todayKey(after), millisecondsToNextDay(before), millisecondsToNextDay(after), getProgressStats('30', progress, '2026-03-10').currentStreak, getProgressStats('30', progress, '2026-03-11').currentStreak]));`;
  const child = spawnSync(process.execPath, ['--input-type=module', '-e', source], { cwd: new URL('.', import.meta.url), env: { ...process.env, TZ: 'America/New_York' }, encoding: 'utf8' });
  assert.equal(child.status, 0, child.stderr);
  assert.deepEqual(JSON.parse(child.stdout), ['2026-03-07', '2026-03-08', 1000, 23 * 60 * 60 * 1000, 3, 0]);
});

test('faz ida e volta no backup sem misturar diário e progresso', () => {
  let progress = p.completeDay(p.createEmptyProgress(), '100', 3, day);
  progress = p.setNote(progress, '30', 3, '<tag> Rascunho\nAprendizado');
  const backup = p.serializeProgress(progress, new Date('2026-03-08T12:00:00Z'));
  assert.deepEqual(p.parseProgress(backup), progress);
  assert.equal(JSON.parse(backup).exportedAt, '2026-03-08T12:00:00.000Z');
  assert.equal(p.setNote(progress, '30', 3, 'x'.repeat(p.MAX_NOTE + 1)), progress);
  assert.equal(p.setNote(progress, '30', 3, '').notes['30']['3'], undefined);
  assert.equal(p.resetTrack(progress, '30').notes['30']['3'], undefined);
  assert.equal(p.resetTrack(progress, '30').courses['100']['3'], day);
});

test('aceita backups antigos e rejeita estruturas incorretas sem sobrescrever dados', () => {
  const legacy = { schema: 1, courses: { '30': { '1': day }, '100': {} } };
  const initial = p.parseProgress(JSON.stringify(legacy));
  assert.deepEqual(initial.notes, { '30': {}, '100': {} });
  const invalid = [null, [], { schema: 1, courses: [] }, { schema: 1, courses: {} },
    { ...legacy, courses: { ...legacy.courses, '70': {} } },
    { ...legacy, schema: 2, notes: { '30': { '31': 'fora' }, '100': {} } },
    { ...legacy, schema: 2, notes: { '30': { '1': 'x'.repeat(p.MAX_NOTE + 1) }, '100': {} } },
    JSON.parse('{"schema":1,"courses":{"30":{"__proto__":"2026-03-08"},"100":{}}}')];
  for (const data of invalid) {
    assert.equal(p.parseProgress(JSON.stringify(data)), null, JSON.stringify(data).slice(0, 100));
    assert.equal(initial.courses['30']['1'], day);
  }
  assert.equal(p.parseProgress(' '.repeat(p.MAX_BACKUP_BYTES + 1)), null);
});
