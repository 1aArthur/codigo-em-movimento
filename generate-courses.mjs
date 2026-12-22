import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = dirname(fileURLToPath(import.meta.url));
const tracks = {};

for (const size of ['30', '100']) {
  const markdown = await readFile(resolve(root, `trilha-${size}-dias.md`), 'utf8');
  const days = [];
  let phase = '';

  for (const line of markdown.split(/\r?\n/)) {
    if (line.startsWith('## ')) phase = line.slice(3).trim();
    if (!line.startsWith('|')) continue;
    const cells = line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((cell) => cell.trim());
    if (cells.length !== 3 || !/^\d+$/.test(cells[0])) continue;
    days.push({ day: Number(cells[0]), focus: cells[1], mission: cells[2], phase });
  }

  const expected = Number(size);
  const sequence = days.map((day) => day.day);
  if (days.length !== expected || sequence.some((day, index) => day !== index + 1)) {
    throw new Error(`A rota de ${size} dias precisa ter exatamente os dias 1–${size}, sem lacunas ou duplicações.`);
  }
  tracks[size] = { title: `Rota de ${size} dias`, days };
  console.log(`Rota ${size}: ${days.length} dias em ${new Set(days.map((day) => day.phase)).size} fases.`);
}

const output = `export const courses = ${JSON.stringify(tracks, null, 2)};\n`;
await writeFile(resolve(root, 'courses.js'), output, 'utf8');
console.log('courses.js atualizado a partir dos guias Markdown.');
