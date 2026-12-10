// a11y.test.js - Automated accessibility checks for the real page (#129)
//
// Loads index.html into jsdom, starts the real entry point (src/script.js)
// and runs axe over the home screen, the game screen and every modal, so a
// new accessibility error fails the test suite.
//
import fs from 'fs';
import path from 'path';
import { axe, toHaveNoViolations } from 'jest-axe';
import { stopTimer } from '../src/timer.js';
import { gameState } from '../src/gameState.js';

expect.extend(toHaveNoViolations);

const AXE_OPTIONS = {
  rules: {
    // jsdom cannot work out colours, so colour contrast is checked by hand.
    'color-contrast': { enabled: false },
  },
};

const MODAL_IDS = [
  'restartLevelModal',
  'nextLevelModal',
  'gameOverModal',
  'congratsModal',
  'howToPlayModal',
  'confirmHomeModal',
  'otherTabModal',
];

function loadRealPage() {
  const html = fs.readFileSync(path.resolve(__dirname, '..', 'index.html'), 'utf8');
  const body = html.match(/<body>([\s\S]*)<\/body>/)[1];
  document.body.innerHTML = body;
}

function loadStylesheet(relPath) {
  const css = fs.readFileSync(path.resolve(__dirname, '..', relPath), 'utf8');
  const style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);
}

describe('accessibility checks with axe', () => {
  beforeAll(async () => {
    loadRealPage();
    await import('../src/script.js');
    document.dispatchEvent(new Event('DOMContentLoaded'));
  });

  afterAll(() => {
    stopTimer(gameState);
  });

  test('the home screen has no violations', async () => {
    expect(await axe(document.body, AXE_OPTIONS)).toHaveNoViolations();
  });

  test('the game screen after pressing Play has no violations', async () => {
    document.getElementById('playBtn').click();
    expect(document.getElementById('game-board-container').classList.contains('hidden')).toBe(false);
    expect(await axe(document.body, AXE_OPTIONS)).toHaveNoViolations();
  });

  test('the game screen keeps the h1 outside any hidden parent (#414)', () => {
    loadStylesheet('styles/game.css');
    document.getElementById('playBtn').click();

    const headings = document.querySelectorAll('h1');
    expect(headings).toHaveLength(1);
    const h1 = headings[0];
    expect(h1.classList.contains('sr-only')).toBe(true);

    // A display:none ancestor would hide the h1 from screen readers too,
    // so every ancestor up to <body> must stay rendered during play.
    let parent = h1.parentElement;
    while (parent && parent !== document.body) {
      expect(getComputedStyle(parent).display).not.toBe('none');
      parent = parent.parentElement;
    }

    // The rest of the home screen content is hidden instead.
    expect(getComputedStyle(document.querySelector('.home-description')).display).toBe('none');
    expect(getComputedStyle(document.querySelector('.home-bottom')).display).toBe('none');
  });

  test.each(MODAL_IDS)('the %s modal has no violations', async (modalId) => {
    const modal = document.getElementById(modalId);
    modal.classList.remove('hidden');
    try {
      expect(await axe(document.body, AXE_OPTIONS)).toHaveNoViolations();
    } finally {
      modal.classList.add('hidden');
    }
  });
});
