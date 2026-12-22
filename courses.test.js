import test from 'node:test';
import assert from 'node:assert/strict';
import { courses } from './courses.js';

test('cada rota tem a quantidade exata de dias, sem lacunas ou missões vazias', () => {
  for (const [track, expected] of [['30', 30], ['100', 100]]) {
    const days = courses[track].days;
    assert.equal(days.length, expected);
    assert.deepEqual(days.map((day) => day.day), Array.from({ length: expected }, (_, index) => index + 1));
    assert.ok(days.every((day) => day.focus.trim() && day.mission.trim() && day.phase.trim()));
  }
});

test('a rota longa possui as dez fases planejadas', () => {
  assert.equal(new Set(courses['100'].days.map((day) => day.phase)).size, 10);
});
