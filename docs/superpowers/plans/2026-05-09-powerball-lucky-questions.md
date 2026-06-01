# Powerball Lucky Questions Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the bingo game with a Powerball-style generator that asks up to three refreshable or skippable lucky questions before revealing five white balls and one Powerball.

**Architecture:** Keep pure state and generation logic in `game.js`, DOM behavior in `script.js`, markup in `index.html`, and visual treatment in `styles.css`. Tests exercise `game.js` first so the lottery rules, question flow, refresh behavior, and reset behavior are protected before UI wiring.

**Tech Stack:** Plain HTML, CSS, JavaScript ES modules, Node's built-in `node:test`.

---

## File Structure

- Modify `game.test.js`: replace bingo tests with Powerball generator and question-flow tests.
- Modify `game.js`: export question bank, state creation, prompt progression, refresh, reset, and result generation.
- Modify `index.html`: replace bingo board markup with question, result, controls, and history regions.
- Modify `script.js`: render the question flow, process answer/skip/refresh, generate results, and reset rounds.
- Modify `styles.css`: restyle the app as a Powerball generator with responsive question controls, number balls, and history.

## Task 1: Pure Powerball Logic

**Files:**
- Modify: `game.test.js`
- Modify: `game.js`

- [ ] **Step 1: Write failing tests**

Replace `game.test.js` with tests for Powerball generation and question flow:

```js
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  MAX_QUESTIONS_PER_ROUND,
  POWERBALL_RANGE,
  WHITE_BALL_RANGE,
  answerCurrentQuestion,
  createNewGame,
  generatePowerballResult,
  refreshCurrentQuestion,
  resetRound,
  skipCurrentQuestion
} from './game.js';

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
```

- [ ] **Step 2: Run tests and verify failure**

Run: `npm test`

Expected: FAIL because the imported Powerball functions and constants do not exist yet.

- [ ] **Step 3: Implement pure logic**

Replace bingo logic in `game.js` with:

```js
export const WHITE_BALL_RANGE = { min: 1, max: 69 };
export const POWERBALL_RANGE = { min: 1, max: 26 };
export const MAX_QUESTIONS_PER_ROUND = 3;
export const MAX_HISTORY_ITEMS = 5;

export const QUESTION_BANK = [
  { id: 'favorite-color', prompt: 'What color do you like?' },
  { id: 'lucky-number', prompt: 'What is your lucky number?' },
  { id: 'birth-day', prompt: 'Which day were you born?' },
  { id: 'graduation-year', prompt: 'When did you pass high school or graduate?' },
  { id: 'meaningful-month', prompt: 'Which month feels lucky to you?' },
  { id: 'favorite-place', prompt: 'What place makes you feel lucky?' },
  { id: 'lucky-song', prompt: 'What song gives you good energy?' }
];

export function createNewGame() {
  return createRound({ history: [] });
}

export function resetRound(game) {
  return createRound({ history: game.history });
}

export function answerCurrentQuestion(game, answer) {
  return recordCurrentQuestion(game, answer.trim(), false);
}

export function skipCurrentQuestion(game) {
  return recordCurrentQuestion(game, '', true);
}

export function refreshCurrentQuestion(game) {
  if (!game.currentQuestion || game.readyToGenerate) {
    return { game, changed: false };
  }

  const nextQuestion = pickQuestion([
    ...game.usedQuestionIds,
    game.currentQuestion.id
  ]);

  return {
    game: {
      ...game,
      currentQuestion: nextQuestion,
      usedQuestionIds: uniqueIds([...game.usedQuestionIds, game.currentQuestion.id])
    },
    changed: nextQuestion.id !== game.currentQuestion.id
  };
}

export function generatePowerballResult(answerValues = []) {
  const seed = createSeed(answerValues);
  const whiteBalls = weightedShuffle(range(WHITE_BALL_RANGE.min, WHITE_BALL_RANGE.max), seed)
    .slice(0, 5)
    .sort((a, b) => a - b);
  const powerball = weightedShuffle(range(POWERBALL_RANGE.min, POWERBALL_RANGE.max), `${seed}:powerball`)[0];

  return {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    whiteBalls,
    powerball
  };
}

export function addGeneratedResult(game) {
  if (!game.readyToGenerate) {
    return { game, result: null };
  }

  const result = generatePowerballResult(game.answers.map((answer) => answer.value));

  return {
    game: {
      ...game,
      latestResult: result,
      history: [result, ...game.history].slice(0, MAX_HISTORY_ITEMS)
    },
    result
  };
}

function createRound({ history }) {
  const currentQuestion = pickQuestion([]);

  return {
    currentQuestion,
    usedQuestionIds: [currentQuestion.id],
    answers: [],
    readyToGenerate: false,
    latestResult: null,
    history
  };
}

function recordCurrentQuestion(game, value, skipped) {
  if (!game.currentQuestion || game.readyToGenerate) {
    return { game, changed: false };
  }

  const answers = [
    ...game.answers,
    {
      questionId: game.currentQuestion.id,
      prompt: game.currentQuestion.prompt,
      value,
      skipped
    }
  ];
  const readyToGenerate = answers.length >= MAX_QUESTIONS_PER_ROUND;
  const nextQuestion = readyToGenerate ? null : pickQuestion(game.usedQuestionIds);

  return {
    game: {
      ...game,
      answers,
      currentQuestion: nextQuestion,
      usedQuestionIds: nextQuestion
        ? uniqueIds([...game.usedQuestionIds, nextQuestion.id])
        : game.usedQuestionIds,
      readyToGenerate
    },
    changed: true
  };
}

function pickQuestion(usedQuestionIds) {
  const unusedQuestions = QUESTION_BANK.filter((question) => !usedQuestionIds.includes(question.id));
  const choices = unusedQuestions.length > 0 ? unusedQuestions : QUESTION_BANK;

  return choices[Math.floor(Math.random() * choices.length)];
}

function createSeed(values) {
  const normalized = values
    .map((value) => value.toLowerCase().trim())
    .filter(Boolean)
    .join('|');

  return `${normalized}|${Math.random()}`;
}

function weightedShuffle(values, seed) {
  return [...values].sort((left, right) => (
    scoreValue(left, seed) - scoreValue(right, seed)
  ));
}

function scoreValue(value, seed) {
  let hash = 0;
  const input = `${seed}:${value}`;

  for (let index = 0; index < input.length; index += 1) {
    hash = (hash * 31 + input.charCodeAt(index)) >>> 0;
  }

  return hash;
}

function range(min, max) {
  return Array.from({ length: max - min + 1 }, (_, index) => min + index);
}

function uniqueIds(ids) {
  return [...new Set(ids)];
}
```

- [ ] **Step 4: Run tests and verify pass**

Run: `npm test`

Expected: PASS for all five tests.

## Task 2: Powerball UI Wiring

**Files:**
- Modify: `index.html`
- Modify: `script.js`

- [ ] **Step 1: Replace markup**

Update `index.html` so the body contains named regions for status, question, answer input, controls, result balls, and history.

- [ ] **Step 2: Wire DOM behavior**

Update `script.js` to import `addGeneratedResult`, `answerCurrentQuestion`, `createNewGame`, `refreshCurrentQuestion`, `resetRound`, and `skipCurrentQuestion`. Bind Answer, Skip, Refresh, Generate, and Reset buttons. Render answered/skipped progress, latest result, and history.

- [ ] **Step 3: Run tests**

Run: `npm test`

Expected: PASS. UI-only changes should not break pure logic tests.

## Task 3: Responsive Styling And Manual Verification

**Files:**
- Modify: `styles.css`

- [ ] **Step 1: Replace bingo styling**

Style a polished Powerball generator surface with stable button sizes, readable inputs, white-ball and red Powerball treatments, history chips, and responsive layout down to mobile widths.

- [ ] **Step 2: Run tests**

Run: `npm test`

Expected: PASS.

- [ ] **Step 3: Run local server and verify manually**

Run: `python3 -m http.server 5173`

Open: `http://localhost:5173`

Verify: questions appear one at a time; Refresh swaps the prompt; Skip advances the round; answering three prompts enables generation; generated white balls are unique; Powerball is visually distinct; Reset starts a new round; layout is usable on desktop and mobile widths.
