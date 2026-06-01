export const WHITE_BALL_RANGE = { min: 1, max: 69 };
export const POWERBALL_RANGE = { min: 1, max: 26 };
export const MAX_QUESTIONS_PER_ROUND = 3;
export const MAX_HISTORY_ITEMS = 5;

export const QUESTION_BANK = [
  { id: 'favorite-snack', prompt: 'What snack feels lucky to you?' },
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

  const nextQuestion = pickQuestion(game.usedQuestionIds);

  return {
    game: {
      ...game,
      currentQuestion: nextQuestion,
      usedQuestionIds: uniqueIds([...game.usedQuestionIds, nextQuestion.id])
    },
    changed: nextQuestion.id !== game.currentQuestion.id
  };
}

export function generatePowerballResult(answerValues = []) {
  const seed = createSeed(answerValues);
  const whiteBalls = shuffleWithSeed(range(WHITE_BALL_RANGE.min, WHITE_BALL_RANGE.max), seed)
    .slice(0, 5)
    .sort((a, b) => a - b);
  const powerball = shuffleWithSeed(range(POWERBALL_RANGE.min, POWERBALL_RANGE.max), `${seed}:powerball`)[0];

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

function shuffleWithSeed(values, seed) {
  const result = [...values];
  const random = createRandom(seed);

  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }

  return result;
}

function createRandom(seed) {
  let state = hashString(seed) || 1;

  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function hashString(input) {
  let hash = 0;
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
