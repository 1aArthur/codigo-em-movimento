export type Progress = {
  schema: number;
  courses: { '30': Record<string, string>; '100': Record<string, string> };
  notes: { '30': Record<string, string>; '100': Record<string, string> };
};

import { decks } from '../game.js';
export type Deck = (typeof decks)['30'][number];
