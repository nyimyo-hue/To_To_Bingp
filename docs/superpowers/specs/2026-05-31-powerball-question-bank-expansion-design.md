# Powerball Question Bank Expansion Design

## Goal

Expand the lucky-question prompt bank in the Powerball app so each round feels more varied and personal, while keeping the current three-question flow and number-generation behavior unchanged.

## Scope

This update includes:

- Adding a larger set of new prompts to the existing question bank.
- Broadening prompt themes beyond simple lucky favorites.
- Keeping the current maximum of three prompts per round.
- Keeping answer, skip, refresh, reset, and generation logic unchanged.

This update does not include category filters, weighted questions, UI redesign, extra rounds, persistence, or changes to the Powerball generation rules.

## User Experience

The app should feel fresher from round to round because users see a wider mix of prompt styles. New prompts should include aspirational and personal-life themes such as dream car, dream house, first thing to buy, places to visit, goals, favorite celebrations, and memorable experiences. The prompts should remain short, friendly, and easy to answer in one line.

Users should not need to learn anything new. The screen, controls, and result flow stay the same. The only visible change is that refreshed and newly loaded prompts have more variety and repeat less often across rounds.

## Architecture

Keep the implementation scoped to the existing prompt bank in `game.js`.

- Expand `QUESTION_BANK` with additional prompt objects.
- Preserve the current prompt shape of `{ id, prompt }`.
- Leave `pickQuestion`, round state, and rendering logic untouched unless a small supporting cleanup is needed for consistency.

## Prompt Design Rules

New prompts should:

- Stay playful, personal, and non-sensitive.
- Be easy to answer with a short phrase or number.
- Mix themes such as dreams, purchases, travel, memories, favorites, and future goals.
- Avoid repetitive wording patterns so the bank feels less templated.
- Avoid medical, financial-account, or otherwise invasive prompts.

## Error Handling

Because the update only expands static prompt data, no new runtime error paths are expected. Existing refresh behavior should continue avoiding already used prompts when possible, now with a larger pool to choose from.

## Testing

Automated tests should continue verifying the existing prompt-selection logic in `game.js`.

Manual verification should confirm:

- The app still shows one prompt at a time.
- Refresh still swaps to another prompt when available.
- Multiple resets reveal a noticeably wider variety of prompts.
- The rest of the round flow behaves exactly as before.
