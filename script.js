import {
  MAX_QUESTIONS_PER_ROUND,
  addGeneratedResult,
  answerCurrentQuestion,
  createNewGame,
  refreshCurrentQuestion,
  resetRound,
  skipCurrentQuestion
} from './game.js';

const answerButton = document.querySelector('#answer-button');
const answerInput = document.querySelector('#answer-input');
const answerList = document.querySelector('#answer-list');
const answerProgress = document.querySelector('#answer-progress');
const generateButton = document.querySelector('#generate-button');
const historyCount = document.querySelector('#history-count');
const historyList = document.querySelector('#history-list');
const questionCard = document.querySelector('#question-card');
const questionCount = document.querySelector('#question-count');
const questionLabel = document.querySelector('#question-label');
const refreshButton = document.querySelector('#refresh-button');
const resetButton = document.querySelector('#reset-button');
const resultBalls = document.querySelector('#result-balls');
const skipButton = document.querySelector('#skip-button');
const status = document.querySelector('#status');

let game = createNewGame();

answerButton.addEventListener('click', () => {
  const result = answerCurrentQuestion(game, answerInput.value);
  game = result.game;
  answerInput.value = '';
  status.textContent = game.readyToGenerate
    ? 'Your lucky answers are ready. Generate your Powerball set.'
    : 'Answer recorded. One question at a time.';
  render();
});

answerInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    answerButton.click();
  }
});

skipButton.addEventListener('click', () => {
  const result = skipCurrentQuestion(game);
  game = result.game;
  answerInput.value = '';
  status.textContent = game.readyToGenerate
    ? 'Three prompts are complete. Generate your numbers.'
    : 'Question skipped. Here comes the next one.';
  render();
});

refreshButton.addEventListener('click', () => {
  const result = refreshCurrentQuestion(game);
  game = result.game;
  answerInput.value = '';
  status.textContent = result.changed
    ? 'Fresh question loaded.'
    : 'No fresh questions are available right now.';
  render();
});

generateButton.addEventListener('click', () => {
  const result = addGeneratedResult(game);

  if (!result.result) {
    status.textContent = 'Finish three questions first, even if you skip them.';
    render();
    return;
  }

  game = result.game;
  status.textContent = 'Your Powerball set is ready.';
  render();
});

resetButton.addEventListener('click', () => {
  game = resetRound(game);
  answerInput.value = '';
  status.textContent = 'New round ready. Answer, skip, or refresh three lucky questions.';
  render();
});

function render() {
  renderQuestion();
  renderAnswers();
  renderResult();
  renderHistory();

  generateButton.disabled = !game.readyToGenerate;
}

function renderQuestion() {
  const answeredCount = game.answers.length;
  questionCount.textContent = game.readyToGenerate
    ? `${MAX_QUESTIONS_PER_ROUND} of ${MAX_QUESTIONS_PER_ROUND} complete`
    : `Question ${answeredCount + 1} of ${MAX_QUESTIONS_PER_ROUND}`;
  answerProgress.textContent = `${answeredCount} / ${MAX_QUESTIONS_PER_ROUND} ready`;

  questionCard.classList.toggle('is-complete', game.readyToGenerate);
  answerInput.disabled = game.readyToGenerate;
  answerButton.disabled = game.readyToGenerate;
  skipButton.disabled = game.readyToGenerate;
  refreshButton.disabled = game.readyToGenerate;

  if (game.currentQuestion) {
    questionLabel.textContent = game.currentQuestion.prompt;
    answerInput.placeholder = 'Type your answer, or skip';
    return;
  }

  questionLabel.textContent = 'Your three lucky prompts are complete.';
  answerInput.placeholder = 'Ready to generate';
}

function renderAnswers() {
  answerList.innerHTML = '';

  if (game.answers.length === 0) {
    const empty = document.createElement('span');
    empty.className = 'empty-copy';
    empty.textContent = 'Your answers and skips will stack here.';
    answerList.append(empty);
    return;
  }

  for (const answer of game.answers) {
    const item = document.createElement('article');
    item.className = 'answer-chip';

    const prompt = document.createElement('span');
    prompt.textContent = answer.prompt;

    const value = document.createElement('strong');
    value.textContent = answer.skipped || !answer.value ? 'Skipped' : answer.value;

    item.append(prompt, value);
    answerList.append(item);
  }
}

function renderResult() {
  resultBalls.innerHTML = '';

  if (!game.latestResult) {
    const empty = document.createElement('span');
    empty.className = 'empty-result';
    empty.textContent = game.readyToGenerate
      ? 'Press Generate Numbers to reveal your set.'
      : 'Your lucky set will appear here.';
    resultBalls.append(empty);
    return;
  }

  for (const number of game.latestResult.whiteBalls) {
    resultBalls.append(createBall(number, 'white-ball', `White ball ${number}`));
  }

  resultBalls.append(createBall(game.latestResult.powerball, 'power-ball', `Powerball ${game.latestResult.powerball}`));
}

function renderHistory() {
  historyList.innerHTML = '';
  historyCount.textContent = `${game.history.length} saved`;

  if (game.history.length === 0) {
    const empty = document.createElement('span');
    empty.className = 'empty-copy';
    empty.textContent = 'Generated sets will land here.';
    historyList.append(empty);
    return;
  }

  for (const result of game.history) {
    const item = document.createElement('article');
    item.className = 'history-set';

    const whiteBalls = document.createElement('span');
    whiteBalls.textContent = result.whiteBalls.join('  ');

    const powerball = document.createElement('strong');
    powerball.textContent = `PB ${result.powerball}`;

    item.append(whiteBalls, powerball);
    historyList.append(item);
  }
}

function createBall(number, className, label) {
  const ball = document.createElement('span');
  ball.className = `number-ball ${className}`;
  ball.textContent = number;
  ball.setAttribute('aria-label', label);
  return ball;
}

render();
