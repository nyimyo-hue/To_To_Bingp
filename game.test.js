import test from 'node:test';
import assert from 'node:assert/strict';

import {
  COLUMN_RANGES,
  createNewGame,
  drawNumber,
  getCallLabel,
  hasBingo,
  markCell
} from './game.js';

test('creates a 5x5 card with standard bingo ranges and a marked free center', () => {
  const game = createNewGame();

  assert.equal(game.card.length, 25);

  for (const cell of game.card) {
    const range = COLUMN_RANGES[cell.letter];

    if (cell.free) {
      assert.equal(cell.index, 12);
      assert.equal(cell.number, null);
      assert.equal(cell.marked, true);
    } else {
      assert.ok(cell.number >= range.min);
      assert.ok(cell.number <= range.max);
      assert.equal(cell.marked, false);
    }
  }
});

test('draws each number only once and records the call history', () => {
  let game = createNewGame();
  const seen = new Set();

  for (let i = 0; i < 75; i += 1) {
    const result = drawNumber(game);
    game = result.game;

    assert.equal(seen.has(result.call.number), false);
    seen.add(result.call.number);
    assert.equal(game.calledNumbers.length, i + 1);
    assert.equal(game.remainingNumbers.length, 74 - i);
  }

  const exhausted = drawNumber(game);
  assert.equal(exhausted.call, null);
  assert.equal(exhausted.game.remainingNumbers.length, 0);
});

test('formats called numbers with their bingo column letter', () => {
  assert.equal(getCallLabel(1), 'B-1');
  assert.equal(getCallLabel(22), 'I-22');
  assert.equal(getCallLabel(33), 'N-33');
  assert.equal(getCallLabel(54), 'G-54');
  assert.equal(getCallLabel(75), 'O-75');
});

test('marks only non-free cells whose number has been called', () => {
  let game = createNewGame();
  const target = game.card.find((cell) => !cell.free);

  let result = markCell(game, target.index);
  assert.equal(result.changed, false);
  assert.equal(result.game.card[target.index].marked, false);

  game = {
    ...game,
    calledNumbers: [{ number: target.number, label: getCallLabel(target.number) }]
  };

  result = markCell(game, target.index);
  assert.equal(result.changed, true);
  assert.equal(result.game.card[target.index].marked, true);
});

test('detects row, column, and diagonal bingo patterns', () => {
  const game = createNewGame();
  const markedIndexes = [0, 1, 2, 3, 4];
  const rowGame = markIndexes(game, markedIndexes);
  assert.equal(hasBingo(rowGame.card), true);

  const columnGame = markIndexes(game, [0, 5, 10, 15, 20]);
  assert.equal(hasBingo(columnGame.card), true);

  const diagonalGame = markIndexes(game, [0, 6, 12, 18, 24]);
  assert.equal(hasBingo(diagonalGame.card), true);
});

function markIndexes(game, indexes) {
  return {
    ...game,
    card: game.card.map((cell) => ({
      ...cell,
      marked: cell.marked || indexes.includes(cell.index)
    }))
  };
}
