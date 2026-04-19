import {
  createNewGame,
  drawNumber,
  getMatchingCellIndex,
  markCell
} from './game.js';

const cardGrid = document.querySelector('#card-grid');
const countLabel = document.querySelector('#count-label');
const drawButton = document.querySelector('#draw-button');
const historyList = document.querySelector('#history-list');
const numberBall = document.querySelector('#number-ball');
const resetButton = document.querySelector('#reset-button');
const status = document.querySelector('#status');

let game = createNewGame();

drawButton.addEventListener('click', () => {
  const result = drawNumber(game);

  if (!result.call) {
    status.textContent = game.gameWon
      ? 'Bingo already hit. Reset to play again.'
      : 'No numbers remain. Reset for a fresh card.';
    render();
    return;
  }

  game = result.game;
  animateCall(result.call);

  const matchIndex = getMatchingCellIndex(game, result.call.number);
  status.textContent = matchIndex === null
    ? `${result.call.label} dropped. No match on this card.`
    : `${result.call.label} dropped. Mark the glowing square.`;

  render();
});

resetButton.addEventListener('click', () => {
  game = createNewGame();
  numberBall.classList.remove('is-drop');
  numberBall.classList.add('is-idle');
  numberBall.querySelector('.call-letter').textContent = 'GO';
  numberBall.querySelector('.call-number').textContent = '!';
  status.textContent = 'New card ready. Drop the next number.';
  render();
});

function render() {
  renderCard();
  renderHistory();

  drawButton.disabled = game.gameWon || game.remainingNumbers.length === 0;
  document.body.classList.toggle('has-winner', game.gameWon);

  if (game.gameWon) {
    status.textContent = 'Bingo! You completed a winning line.';
  }
}

function renderCard() {
  cardGrid.innerHTML = '';

  game.card.forEach((cell) => {
    const button = document.createElement('button');
    button.className = 'card-cell';
    button.type = 'button';
    button.dataset.index = String(cell.index);

    if (cell.free) {
      button.innerHTML = '<span>FREE</span>';
      button.classList.add('is-free', 'is-marked');
      button.disabled = true;
    } else {
      button.innerHTML = `<small>${cell.letter}</small><span>${cell.number}</span>`;
      button.disabled = !game.calledNumbers.some((call) => call.number === cell.number) || cell.marked || game.gameWon;
    }

    button.classList.toggle('is-marked', cell.marked);
    button.classList.toggle('is-callable', !cell.marked && !cell.free && !button.disabled);
    button.setAttribute('aria-label', cell.free ? 'Free space' : `${cell.letter} ${cell.number}`);
    button.addEventListener('click', () => handleCellMark(cell.index));
    cardGrid.append(button);
  });
}

function renderHistory() {
  historyList.innerHTML = '';
  countLabel.textContent = `${game.calledNumbers.length} / 75`;

  for (const call of [...game.calledNumbers].reverse()) {
    const item = document.createElement('span');
    item.className = 'history-chip';
    item.textContent = call.label;
    historyList.append(item);
  }

  if (game.calledNumbers.length === 0) {
    const empty = document.createElement('span');
    empty.className = 'empty-history';
    empty.textContent = 'Numbers will land here.';
    historyList.append(empty);
  }
}

function handleCellMark(index) {
  const result = markCell(game, index);

  if (!result.changed) {
    return;
  }

  game = result.game;
  status.textContent = game.gameWon ? 'Bingo! You completed a winning line.' : 'Marked. Keep dropping numbers.';
  render();
}

function animateCall(call) {
  const [letter, number] = call.label.split('-');
  numberBall.querySelector('.call-letter').textContent = letter;
  numberBall.querySelector('.call-number').textContent = number;
  numberBall.classList.remove('is-idle', 'is-drop');

  window.requestAnimationFrame(() => {
    numberBall.classList.add('is-drop');
  });
}

render();
