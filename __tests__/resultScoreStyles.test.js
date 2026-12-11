import fs from 'fs';
import path from 'path';

describe('result score styles', () => {
  const css = fs.readFileSync(path.resolve(__dirname, '..', 'styles', 'modals.css'), 'utf8');

  test('the score colour uses the primary-dark variable, not a written-out colour', () => {
    // #407: #6c5ce7 only reaches 4.50–4.57:1 on the dialog background and
    // drops below 4.5:1 further down the gradient; --color-primary-dark
    // (#5849c7) stays at 5.72:1 even on #f0edff.
    const rule = css.match(/\.result-score\s*\{([^}]*)\}/);
    expect(rule).not.toBeNull();
    expect(rule[1]).toMatch(/color:\s*var\(--color-primary-dark\)/);
    expect(rule[1]).not.toMatch(/#6c5ce7/);
  });

  test('the 15px spacing is pinned for all three end-of-level dialogs', () => {
    // #407: the `#…Modal p` rules are more specific than `.result-score`,
    // so the score line needs a scoped override of its own.
    const rule = css.match(
      /#nextLevelModal p\.result-score,\s*#gameOverModal p\.result-score,\s*#congratsModal p\.result-score\s*\{([^}]*)\}/
    );
    expect(rule).not.toBeNull();
    expect(rule[1]).toMatch(/margin:\s*15px 0/);
  });
});
