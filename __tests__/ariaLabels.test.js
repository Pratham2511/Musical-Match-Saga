import fs from 'fs';
import path from 'path';

describe('index.html aria-labels', () => {
  beforeAll(() => {
    const html = fs.readFileSync(path.resolve(__dirname, '..', 'index.html'), 'utf8');
    document.documentElement.innerHTML = html;
  });

  test('buttons with visible text do not repeat it in an aria-label', () => {
    const buttons = [...document.querySelectorAll('button[aria-label]')];
    const repeating = buttons.filter((button) => button.textContent.trim() !== '' && !button.classList.contains('close'));
    expect(repeating.map((button) => button.id)).toEqual([]);
  });

  test('the x close buttons keep their "Close" label', () => {
    const closeButtons = [...document.querySelectorAll('button.close')];
    expect(closeButtons.length).toBeGreaterThan(0);
    closeButtons.forEach((button) => {
      expect(button.getAttribute('aria-label')).toBe('Close');
    });
  });

  test.each([
    ['restartLevelModal', 'Restart Level?'],
    ['nextLevelModal', 'Level Complete!']
  ])('#%s is a modal dialog named by its heading', (id, title) => {
    const modal = document.getElementById(id);
    expect(modal.getAttribute('role')).toBe('dialog');
    expect(modal.getAttribute('aria-modal')).toBe('true');

    const heading = modal.querySelector('h2');
    expect(heading.textContent).toBe(title);
    expect(modal.getAttribute('aria-labelledby')).toBe(heading.id);
    expect(document.getElementById(heading.id)).toBe(heading);
  });

  test.each([
    'highScoreDisplay',
    'highestLevelDisplay',
    'levelDisplay',
    'livesDisplay',
    'movesDisplay',
    'scoreDisplay',
    'timerDisplay',
    'totalScoreDisplay'
  ])('#%s has no aria-label', (id) => {
    expect(document.getElementById(id).hasAttribute('aria-label')).toBe(false);
  });
});
