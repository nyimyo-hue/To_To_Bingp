export const COLUMN_RANGES = {
  B: { min: 1, max: 15 },
  I: { min: 16, max: 30 },
  N: { min: 31, max: 45 },
  G: { min: 46, max: 60 },
  O: { min: 61, max: 75 }
};

const LETTERS = Object.keys(COLUMN_RANGES);
const WIN_LINES = [
  [0, 1, 2, 3, 4],
  [5, 6, 7, 8, 9],
  [10, 11, 12, 13, 14],
  [15, 16, 17, 18, 19],
  [20, 21, 22, 23, 24],
  [0, 5, 10, 15, 20],
  [1, 6, 11, 16, 21],
  [2, 7, 12, 17, 22],
  [3, 8, 13, 18, 23],
  [4, 9, 14, 19, 24],
  [0, 6, 12, 18, 24],
  [4, 8, 12, 16, 20]
];

export function createNewGame() {
  return {
    card: createCard(),
    calledNumbers: [],
    remainingNumbers: shuffle(range(1, 75)),
    latestCall: null,
    gameWon: false
  };
}

export function createCard() {
  const card = [];

  LETTERS.forEach((letter, column) => {
    const { min, max } = COLUMN_RANGES[letter];
    const numbers = shuffle(range(min, max)).slice(0, 5);

    numbers.forEach((number, row) => {
      const index = row * 5 + column;
      const isFree = index === 12;

      card[index] = {
        index,
        row,
        column,
        letter,
        number: isFree ? null : number,
        marked: isFree,
        free: isFree
      };
    });
  });

  return card;
}

export function drawNumber(game) {
  if (game.remainingNumbers.length === 0 || game.gameWon) {
    return { game, call: null };
  }

  const [number, ...remainingNumbers] = game.remainingNumbers;
  const call = { number, label: getCallLabel(number) };
  const nextGame = {
    ...game,
    remainingNumbers,
    calledNumbers: [...game.calledNumbers, call],
    latestCall: call
  };

  return { game: nextGame, call };
}

export function markCell(game, index) {
  const cell = game.card[index];

  if (!cell || cell.free || cell.marked || !wasCalled(game, cell.number)) {
    return { game, changed: false };
  }

  const card = game.card.map((item) => (
    item.index === index ? { ...item, marked: true } : item
  ));
  const gameWon = hasBingo(card);

  return {
    game: {
      ...game,
      card,
      gameWon
    },
    changed: true
  };
}

export function hasBingo(card) {
  return WIN_LINES.some((line) => line.every((index) => card[index].marked));
}

export function getCallLabel(number) {
  const letter = LETTERS.find((candidate) => {
    const rangeForLetter = COLUMN_RANGES[candidate];
    return number >= rangeForLetter.min && number <= rangeForLetter.max;
  });

  return `${letter}-${number}`;
}

export function getMatchingCellIndex(game, number) {
  const match = game.card.find((cell) => cell.number === number);
  return match ? match.index : null;
}

function wasCalled(game, number) {
  return game.calledNumbers.some((call) => call.number === number);
}

function range(min, max) {
  return Array.from({ length: max - min + 1 }, (_, index) => min + index);
}

function shuffle(values) {
  const result = [...values];

  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }

  return result;
}
