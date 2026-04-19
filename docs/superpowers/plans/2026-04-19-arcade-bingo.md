# Arcade Bingo Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a playable single-page arcade bingo game with random number drops, card marking, history, reset, and win detection.

**Architecture:** Keep game rules in `game.js` so they can be tested with Node's built-in test runner. Keep browser behavior in `script.js`, which renders state from `game.js` into `index.html`. Use `styles.css` for responsive arcade presentation and the drop animation.

**Tech Stack:** Plain HTML, CSS, JavaScript ES modules, Node built-in `node:test`.

---

### Task 1: Core Bingo Rules

**Files:**
- Create: `game.js`
- Create: `game.test.js`
- Modify: `package.json`

- [ ] **Step 1: Write failing tests**

Create `game.test.js` with tests for card ranges, free center, unique draws, marking rules, win detection, and reset-state helpers.

- [ ] **Step 2: Run tests to verify failure**

Run: `node --test`

Expected: FAIL because `game.js` does not exist yet.

- [ ] **Step 3: Implement core logic**

Create `game.js` with `createNewGame`, `drawNumber`, `markCell`, `hasBingo`, `getCallLabel`, and related pure helpers.

- [ ] **Step 4: Run tests to verify pass**

Run: `node --test`

Expected: PASS.

- [ ] **Step 5: Commit**

Run:

```bash
git add package.json game.js game.test.js docs/superpowers/plans/2026-04-19-arcade-bingo.md
git commit -m "feat: add bingo game logic"
```

### Task 2: Browser Game Screen

**Files:**
- Create: `index.html`
- Create: `script.js`
- Create: `styles.css`

- [ ] **Step 1: Add browser shell**

Create an HTML page with a drop stage, latest call display, draw/reset controls, bingo card grid, status area, and called-number history.

- [ ] **Step 2: Wire UI to tested logic**

Create `script.js` that imports `game.js`, renders the card, draws random numbers, triggers the drop animation, marks eligible squares, detects wins, and resets the game.

- [ ] **Step 3: Add arcade styling**

Create `styles.css` with a high-contrast game layout, responsive grid, stable button/card sizing, number ball styling, drop animation, history chips, and win state.

- [ ] **Step 4: Browser smoke test**

Run a local static server and open the game. Confirm the page loads without console errors, Draw changes the latest number, history grows, matching cells can be marked, and Reset starts over.

- [ ] **Step 5: Commit**

Run:

```bash
git add index.html script.js styles.css
git commit -m "feat: build arcade bingo browser game"
```

### Task 3: Final Verification

**Files:**
- Modify: any files needed for fixes found during verification

- [ ] **Step 1: Run automated tests**

Run: `node --test`

Expected: PASS.

- [ ] **Step 2: Run local server**

Run: `python3 -m http.server 5173`

Expected: server responds at `http://localhost:5173`.

- [ ] **Step 3: Inspect git status**

Run: `git status --short`

Expected: no uncommitted changes except intentional final edits.
