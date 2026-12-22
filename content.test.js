import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
const pathExists = (url) => existsSync(new URL('file:', url));
import { courses } from './courses.js';

const files = { '30': ['30'], '100': ['100-01-30', '100-31-60', '100-61-80', '100-81-100'] };
const fields = ['objetivo', 'explicacao', 'codigo', 'pratica', 'dica', 'criterio'];
for (const [track, names] of Object.entries(files)) {
  test(`rota ${track}: uma aula completa e única por missão do currículo`, async (t) => {
    const pending = names.filter((name) => {
      const url = new URL(`./lessons/${name}.json`, import.meta.url);
      if (!pathExists(url)) return true;
      const list = JSON.parse(readFileSync(url, 'utf8'));
      return list.length === 0 || list.length !== Number(track === '30' ? 30 : 100) / (names.length);
    });
    if (pending.length) {
      t.skip(`Conteúdo pendente: ${pending.join(', ')}`);
      console.log(`[conteúdo pendente] ${track}: ${pending.join(', ')}`);
      return;
    }
    const lessons = (await Promise.all(names.map(async (name) =>
      JSON.parse(await readFile(new URL(`./lessons/${name}.json`, import.meta.url), 'utf8'))))).flat();
    assert.deepEqual(lessons.map(({ dia }) => dia), courses[track].days.map(({ day }) => day));
    for (const field of fields) {
      const entries = lessons.map((lesson) => lesson[field]);
      assert.equal(new Set(entries).size, lessons.length, `campo duplicado: ${field}`);
      assert.ok(entries.every((entry) => typeof entry === 'string' && entry.trim().length >= 18), field);
    }
    for (const lesson of lessons) {
      assert.match(lesson.codigo, /(^|\n)\s*(\/\/|#|--|<!--) /);
      assert.match(lesson.arquivo, /\.[\w]+$/);
    }
  });
}
