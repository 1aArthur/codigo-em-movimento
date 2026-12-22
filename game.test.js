import test from 'node:test';
import assert from 'node:assert/strict';
import * as game from './game.js';

test('abre o jogo depois de metade da rota, não antes, e mantém acesso opcional', () => {
  assert.equal(game.gameRequirement('30'), 16);
  assert.equal(game.gameRequirement('100'), 51);
  assert.equal(game.gameEligible('30', 15), false);
  assert.equal(game.gameEligible('30', 16), true);
  assert.equal(game.gameEligible('100', 50), false);
  assert.equal(game.gameEligible('100', 51), true);
});

test('desafios têm alternativas distintas, explicação e dica; as rotas têm bancos próprios', () => {
  for (const track of ['30', '100']) {
    const deck = game.decks[track];
    assert.ok(deck.length >= 8);
    assert.equal(new Set(deck.map((q) => q.titulo)).size, deck.length);
    for (const q of deck) {
      assert.equal(new Set(q.opcoes).size, 3);
      assert.ok(q.opcoes[q.correta]);
      assert.ok(q.explicacao.length > 35 && q.dica.length > 18 && q.codigo.length > 20);
    }
  }
  assert.notDeepEqual(game.decks['30'], game.decks['100']);
});

test('pontua uma resposta apenas uma vez e não permite avançar sem responder', () => {
  const start = game.startGame();
  const deck = game.decks['30'];
  assert.equal(game.advanceGame(start, deck), start);
  assert.equal(game.answerGame(start, deck, 9), start);
  const answered = game.answerGame(start, deck, deck[0].correta);
  assert.equal(answered.score, 1);
  assert.equal(game.answerGame(answered, deck, 1), answered);
  const next = game.advanceGame(answered, deck);
  assert.equal(next.index, 1);
  assert.equal(next.answer, null);
  const final = game.advanceGame(game.answerGame({ ...game.startGame(), index: deck.length - 1 }, deck, (deck.at(-1).correta + 1) % 3), deck);
  assert.equal(final.finished, true);
  assert.equal(final.score, 0);
});
