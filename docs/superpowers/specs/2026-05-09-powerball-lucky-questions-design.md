# Powerball Lucky Questions Design

## Goal

Transform the current bingo draw experience into a single-page Powerball-style number generator. The app should feel playful and personal: users answer, skip, or refresh up to three lucky questions, then generate five white-ball numbers and one Powerball.

## Scope

The feature includes:

- A Powerball generator that produces five unique white-ball numbers from 1-69.
- A Powerball value from 1-26.
- A lucky-question flow that asks one question at a time.
- A maximum of three questions per generation round.
- Refresh and skip controls for each question.
- Optional answers; users can generate numbers even if they skip all questions.
- A generated-results display and short history of previous generated sets.
- Reset/new-round behavior that clears current answers and starts a fresh question sequence.

The feature does not include real lottery predictions, accounts, saved profiles, payments, tickets, gambling mechanics, or claims that answers improve lottery odds.

## User Experience

The first screen remains the usable app, not a landing page. The user sees a question prompt, an input for the current answer, controls to refresh or skip the prompt, and a clear button to continue through the question round. The app asks at most three prompts. Example questions include favorite color, lucky number, birth day, graduation year, meaningful month, or favorite place.

Users can refresh a prompt if they dislike it. Refreshing swaps to another unused question and keeps the round at the same question count. Users can skip a prompt without entering text. After three answered or skipped prompts, the generator becomes ready and the user can reveal numbers. The result display shows five main number balls and one visually distinct Powerball.

## Architecture

Use the existing plain HTML, CSS, and JavaScript structure:

- `index.html` contains the Powerball generator layout.
- `styles.css` defines the responsive app surface, question controls, number balls, result history, and Powerball styling.
- `game.js` owns pure generator logic, question selection, answer recording, and state transitions.
- `script.js` owns DOM rendering, event handlers, and animation triggers.

The state model should stay small and explicit:

- `questions`: available question bank.
- `currentQuestion`: the prompt currently shown.
- `askedQuestions`: prompt ids already used in this round.
- `answers`: up to three response records with prompt, answer text, and skipped state.
- `readyToGenerate`: whether three prompts have been answered or skipped.
- `latestResult`: the most recent generated Powerball set.
- `history`: recent generated results.

## Generation Rules

Each generated set contains:

- Five unique white-ball numbers from 1 through 69, sorted ascending for readability.
- One Powerball number from 1 through 26.

Question answers are folded into a lightweight personalization seed that is mixed with normal random generation. This makes the round feel tied to the user's answers without promising prediction accuracy or improved lottery odds.

## Error Handling

If the user tries to continue with an empty answer, the app records the prompt as skipped. Refreshing should not repeat a question already answered or skipped in the current round unless the question bank is exhausted. Reset always clears answers, current result, readiness, and starts a fresh round.

## Testing

Automated tests should cover pure logic in `game.js`:

- Generated white balls are unique and within 1-69.
- The Powerball is within 1-26.
- A round accepts no more than three answered or skipped prompts.
- Refreshing questions avoids already used prompts when possible.
- Reset creates a fresh round.

Manual browser verification should confirm the UI asks one question at a time, allows answer/skip/refresh, enables generation after three prompts, displays the results clearly, records history, and works on mobile and desktop widths.
