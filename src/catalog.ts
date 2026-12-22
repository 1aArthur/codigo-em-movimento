import { courses as _courses } from '../courses.js';

export const courses = _courses;
export const tracks = ['30', '100'] as const;
export type Track = typeof tracks[number];
export const meta = {
  '30': { tag: 'Fundamentos na prática', description: 'Construa o Farol no navegador: formulário, regras, persistência local e publicação.', rhythm: '60–90 min por missão', level: 'Para começar', phase: '06 ciclos' },
  '100': { tag: 'Do protótipo à operação', description: 'Revise os fundamentos e leve o Farol a uma API tipada, testes, banco e operação.', rhythm: '75–120 min por missão', level: 'Do básico ao avançado', phase: '10 blocos' },
};
export type View = { kind: 'home' | 'method' | 'resources' } | { kind: 'track'; track: Track; day?: number } | { kind: 'game'; track: Track };
export type Lesson = { dia: number; objetivo: string; explicacao: string; arquivo: string; codigo: string; pratica: string; dica: string; criterio: string };
export type Day = typeof courses['30']['days'][number];
export const trackHref = (track: Track, day?: number) => `#jornada/${track}${day ? `/dia/${day}` : ''}`;
export const gameHref = (track: Track) => `#jogo/${track}`;
export const clean = (text: string) => text.replace(/\*\*(.*?)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1');
export const normalize = (text: string) => clean(text).normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('pt-BR');
export const pad = (day: number) => String(day).padStart(2, '0');

export function readView(hash: string): View {
  if (hash === '#metodo') return { kind: 'method' };
  if (hash === '#recursos') return { kind: 'resources' };
  const match = /^#(jornada|jogo)\/(30|100)(?:\/dia\/([1-9]\d{0,2}))?$/.exec(hash);
  if (!match) return { kind: 'home' };
  const track = match[2] as Track;
  if (match[1] === 'jogo') return { kind: 'game', track };
  const day = Number(match[3]);
  return { kind: 'track', track, day: day >= 1 && day <= Number(track) ? day : undefined };
}

const loaders = {
  short: () => import('../lessons/30.json'),
  first: () => import('../lessons/100-01-30.json'),
  second: () => import('../lessons/100-31-60.json'),
  third: () => import('../lessons/100-61-80.json'),
  fourth: () => import('../lessons/100-81-100.json'),
};
export async function loadLesson(track: Track, day: number): Promise<Lesson> {
  const key = track === '30' ? 'short' : day <= 30 ? 'first' : day <= 60 ? 'second' : day <= 80 ? 'third' : 'fourth';
  const list: Lesson[] = (await loaders[key]()).default;
  const lesson = list.find((entry) => entry.dia === day);
  if (!lesson) throw new Error('Aula não encontrada.');
  return lesson;
}
