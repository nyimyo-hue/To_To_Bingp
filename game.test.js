import test from 'node:test';
import assert from 'node:assert/strict';

import {
  MAX_QUESTIONS_PER_ROUND,
  POWERBALL_RANGE,
  QUESTION_BANK,
  WHITE_BALL_RANGE,
  answerCurrentQuestion,
  createNewGame,
  generatePowerballResult,
  refreshCurrentQuestion,
  resetRound,
  skipCurrentQuestion
} from './game.js';

test('question bank avoids sensitive personal categories', () => {
  const blockedTerms = /\b(race|color|skin|sex|gender|religion|faith|church|mosque|temple)\b/i;

  for (const question of QUESTION_BANK) {
    assert.doesNotMatch(question.prompt, blockedTerms);
    assert.doesNotMatch(question.id, blockedTerms);
  }
});

test('question bank has expanded variety for dream and lifestyle prompts', () => {
  assert.ok(QUESTION_BANK.length >= 24);

  const prompts = QUESTION_BANK.map((question) => question.prompt.toLowerCase());

  assert.ok(prompts.some((prompt) => prompt.includes('dream car')));
  assert.ok(prompts.some((prompt) => prompt.includes('dream house')));
  assert.ok(prompts.some((prompt) => prompt.includes('buy first')));
  assert.ok(prompts.some((prompt) => prompt.includes('travel')));
  assert.ok(prompts.some((prompt) => prompt.includes('memory')));
  assert.ok(prompts.some((prompt) => prompt.includes('goal')));
});

test('generates five unique white balls and one powerball in range', () => {
  const result = generatePowerballResult(['blue', '7', 'Friday']);

  assert.equal(result.whiteBalls.length, 5);
  assert.equal(new Set(result.whiteBalls).size, 5);
  assert.deepEqual(result.whiteBalls, [...result.whiteBalls].sort((a, b) => a - b));

  for (const number of result.whiteBalls) {
    assert.ok(number >= WHITE_BALL_RANGE.min);
    assert.ok(number <= WHITE_BALL_RANGE.max);
  }

  assert.ok(result.powerball >= POWERBALL_RANGE.min);
  assert.ok(result.powerball <= POWERBALL_RANGE.max);
});

test('generated white balls are shuffled instead of taking a consecutive run', () => {
  const results = Array.from({ length: 10 }, () => generatePowerballResult(['blue']));
  const hasNonConsecutiveSet = results.some((result) => (
    result.whiteBalls.some((number, index, numbers) => (
      index > 0 && number - numbers[index - 1] !== 1
    ))
  ));

  assert.equal(hasNonConsecutiveSet, true);
});

test('starts a round with one current question and no answers', () => {
  const game = createNewGame();

  assert.equal(game.answers.length, 0);
  assert.equal(game.readyToGenerate, false);
  assert.ok(game.currentQuestion.id);
  assert.ok(game.currentQuestion.prompt);
});

test('records no more than three answered or skipped questions', () => {
  let game = createNewGame();

  game = answerCurrentQuestion(game, 'blue').game;
  game = skipCurrentQuestion(game).game;
  game = answerCurrentQuestion(game, '2009').game;
  const extra = answerCurrentQuestion(game, 'extra');

  assert.equal(game.answers.length, MAX_QUESTIONS_PER_ROUND);
  assert.equal(game.readyToGenerate, true);
  assert.equal(game.currentQuestion, null);
  assert.equal(extra.changed, false);
  assert.equal(extra.game.answers.length, MAX_QUESTIONS_PER_ROUND);
});

test('refresh swaps the current question without counting as an answer', () => {
  const game = createNewGame();
  const firstQuestionId = game.currentQuestion.id;
  const result = refreshCurrentQuestion(game);

  assert.equal(result.changed, true);
  assert.notEqual(result.game.currentQuestion.id, firstQuestionId);
  assert.equal(result.game.answers.length, 0);
  assert.equal(result.game.readyToGenerate, false);
});

test('reset starts a fresh question round and preserves history when supplied', () => {
  const result = generatePowerballResult(['green']);
  const game = {
    ...createNewGame(),
    latestResult: result,
    history: [result]
  };

  const reset = resetRound(game);

  assert.equal(reset.answers.length, 0);
  assert.equal(reset.latestResult, null);
  assert.equal(reset.history.length, 1);
  assert.equal(reset.readyToGenerate, false);
  assert.ok(reset.currentQuestion.id);
});
