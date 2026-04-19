# Arcade Bingo Design

## Goal

Build a single-page browser bingo game that feels playful and arcade-like while staying easy to run locally. The first version should open directly into the game, draw random bingo numbers from 1 to 75, animate each number dropping onto the screen, let the player mark a generated bingo card, and detect wins.

## Scope

The game includes:

- A 5x5 bingo card with B/I/N/G/O columns and a free center square.
- A random draw system that calls each number at most once.
- A prominent animated drop area for the newest called number.
- A called-number history area.
- Card marking for matching called numbers.
- Automatic bingo detection for rows, columns, and diagonals.
- Reset/new-game controls.

The first version does not include multiplayer, accounts, saved games, printed cards, prizes, or network play.

## User Experience

The first screen is the game. The player sees the drop zone, the bingo card, the latest called number, draw/reset controls, and called-number history. Pressing Draw selects a remaining number, animates it into the drop zone, adds it to the history, and makes any matching card square eligible to mark. When the player marks a square, the board immediately checks for bingo. On a win, the game shows a clear celebration state and offers a new game.

## Architecture

Use plain HTML, CSS, and JavaScript:

- `index.html` contains the game layout.
- `styles.css` defines the arcade visual treatment, responsive layout, card grid, animation, and win state.
- `script.js` manages game state, random draws, card generation, marking, history, and bingo detection.

The state model should stay small and explicit:

- `card`: 25 cell objects with label, number, marked/free, and column data.
- `calledNumbers`: ordered list of drawn numbers.
- `remainingNumbers`: numbers not yet drawn.
- `latestCall`: the current number shown in the drop zone.
- `gameWon`: whether the player has completed bingo.

## Game Rules

Numbers use standard bingo ranges:

- B: 1-15
- I: 16-30
- N: 31-45
- G: 46-60
- O: 61-75

Each card column contains five unique numbers from its range, except the center N cell is free. The free space starts marked. A bingo is any fully marked row, column, or diagonal.

## Error Handling

If all numbers have been drawn without a win, the Draw button is disabled and the interface explains that no numbers remain. Reset always starts a fresh card, fresh number pool, empty history, and no win state.

## Testing

Manual verification is enough for the first browser-only version:

- Open the game in a browser.
- Confirm a fresh card is generated with correct column ranges and a free center.
- Draw repeatedly and confirm numbers are not repeated.
- Confirm called numbers appear in history.
- Confirm matching card numbers can be marked.
- Confirm rows, columns, and diagonals trigger bingo.
- Confirm reset creates a new playable game.

