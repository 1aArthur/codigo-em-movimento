import test from 'node:test';
import assert from 'node:assert/strict';
import { createEmptyProgress, getProgressStats, parseProgress, todayKey, toggleDay } from './progress.js';

test('conta missões, datas únicas e sequência incluindo o dia de hoje', () => {
  let progress = createEmptyProgress();
  progress = toggleDay(progress, '30', 1, '2026-12-19');
  progress = toggleDay(progress, '30', 2, '2026-12-20');
  progress = toggleDay(progress, '30', 3, '2026-12-20');
  progress = toggleDay(progress, '30', 4, '2026-12-21');
  assert.deepEqual(getProgressStats('30', progress, '2026-12-21'), {
    completed: 4, total: 30, percent: 13, studyDays: 3, currentStreak: 3, bestStreak: 3
  });
});

test('mantém a sequência até o dia seguinte e zera quando houve uma lacuna', () => {
  const progress = createEmptyProgress();
  progress.courses['100'] = { '1': '2026-12-20', '2': '2026-12-21' };
  assert.equal(getProgressStats('100', progress, '2026-12-22').currentStreak, 2);
  assert.equal(getProgressStats('100', progress, '2026-12-23').currentStreak, 0);
  assert.equal(getProgressStats('100', progress, '2026-12-23').bestStreak, 2);
});

test('calcula o melhor recorde sem contar datas futuras na sequência', () => {
  const progress = createEmptyProgress();
  progress.courses['30'] = { '1': '2026-12-10', '2': '2026-12-11', '3': '2026-12-12', '4': '2026-12-30' };
  const stats = getProgressStats('30', progress, '2026-12-12');
  assert.equal(stats.currentStreak, 3);
  assert.equal(stats.bestStreak, 3);
  assert.equal(stats.studyDays, 3);
  assert.equal(stats.completed, 4);
});

test('alternar missão cria cópia, grava a data e desfaz sem mutar o estado anterior', () => {
  const original = createEmptyProgress();
  const marked = toggleDay(original, '30', 7, '2026-12-21');
  assert.equal(original.courses['30']['7'], undefined);
  assert.equal(marked.courses['30']['7'], '2026-12-21');
  const undone = toggleDay(marked, '30', 7, '2026-12-21');
  assert.equal(undone.courses['30']['7'], undefined);
});

test('valida backup JSON e rejeita datas impossíveis ou dias fora da rota', () => {
  const valid = JSON.stringify({ schema: 1, courses: { '30': { '1': '2026-12-21' }, '100': { '100': '2026-12-21' } } });
  assert.equal(parseProgress(valid).courses['30']['1'], '2026-12-21');
  assert.equal(parseProgress('{"schema":1,"courses":'), null);
  assert.equal(parseProgress({ schema: 1, courses: { '30': { '31': '2026-12-21' }, '100': {} } }), null);
  assert.equal(parseProgress({ schema: 1, courses: { '30': { '1': '2026-02-30' }, '100': {} } }), null);
});

test('usa data local no formato ISO para marcar missões', () => {
  assert.match(todayKey(new Date(2026, 11, 21, 12)), /^2026-12-21$/);
});
