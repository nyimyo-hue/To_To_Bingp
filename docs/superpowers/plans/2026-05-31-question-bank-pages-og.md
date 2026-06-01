# Question Bank, Pages, and Open Graph Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Expand the Powerball app question bank, add Facebook/Open Graph metadata, and configure GitHub Pages deployment for the static site.

**Architecture:** Keep the feature logic change scoped to `game.js` and `game.test.js`. Keep social-sharing metadata in `index.html` with a static preview asset under `assets/`, and add a GitHub Actions Pages workflow under `.github/workflows` so deployment happens from the existing static files without introducing a build step.

**Tech Stack:** Plain HTML, CSS, JavaScript ES modules, Node `node:test`, GitHub Actions.

---

## File Structure

- Modify `game.test.js`: add failing tests for expanded question variety.
- Modify `game.js`: expand `QUESTION_BANK` with more aspirational and lifestyle prompts.
- Create `assets/powerball-preview.png`: static social preview image for Facebook/Open Graph.
- Modify `index.html`: add Open Graph and Twitter card metadata with the GitHub Pages URL.
- Create `.github/workflows/deploy-pages.yml`: publish the static site to GitHub Pages.

### Task 1: Expanded Question Bank

**Files:**
- Modify: `game.test.js`
- Modify: `game.js`

- [ ] **Step 1: Write the failing tests**
- [ ] **Step 2: Run `node --test` and confirm the new assertions fail**
- [ ] **Step 3: Expand `QUESTION_BANK` with varied dream, travel, purchase, memory, and goal prompts**
- [ ] **Step 4: Run `node --test` and confirm all tests pass**
- [ ] **Step 5: Commit**

### Task 2: Social Sharing Metadata

**Files:**
- Create: `assets/powerball-preview.png`
- Modify: `index.html`

- [ ] **Step 1: Add a static preview image asset**
- [ ] **Step 2: Add `og:*` and `twitter:*` metadata pointing at the GitHub Pages URL**
- [ ] **Step 3: Verify the HTML serves with the new tags and preview asset**
- [ ] **Step 4: Commit**

### Task 3: GitHub Pages Deployment

**Files:**
- Create: `.github/workflows/deploy-pages.yml`

- [ ] **Step 1: Add a GitHub Actions workflow that uploads the repo root as a Pages artifact**
- [ ] **Step 2: Verify workflow file contents and repo status**
- [ ] **Step 3: Commit and push**
