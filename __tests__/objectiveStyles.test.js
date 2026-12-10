import fs from 'fs';
import path from 'path';

describe('objective counter styles', () => {
  const css = fs.readFileSync(path.resolve(__dirname, '..', 'styles', 'game.css'), 'utf8');

  test('font size and padding apply to the counters, not the instrument inside them', () => {
    // A descendant selector would also match <span class="objective-symbol">
    // and apply the font size twice, so finished instruments would look smaller or larger.
    expect(css).not.toMatch(/#objective-counters\s+span\b/);
    expect(css.match(/#objective-counters > span\s*\{/g)).toHaveLength(2);
  });

  test('a finished instrument does not need its own padding reset', () => {
    const rule = css.match(/#objective-counters \.done \.objective-symbol\s*\{([^}]*)\}/);
    expect(rule).not.toBeNull();
    expect(rule[1]).not.toMatch(/padding/);
  });

  test('defines scoped pulse and completion-pop animations', () => {
    expect(css).toMatch(/#objective-counters > span\.objective-counter-pulse\s*\{[^}]*animation:\s*objectiveCounterPulse/);
    expect(css).toMatch(/@keyframes objectiveCounterPulse\s*\{/);
    expect(css).toMatch(/#objective-counters > span\.objective-counter-complete-pop\s*\{[^}]*animation:\s*objectiveCounterCompletePop/);
    expect(css).toMatch(/@keyframes objectiveCounterCompletePop\s*\{/);
  });

  test('disables objective counter animations for reduced motion', () => {
    expect(css).toMatch(
      /@media \(prefers-reduced-motion: reduce\)\s*\{[^}]*#objective-counters > span\.objective-counter-pulse,\s*#objective-counters > span\.objective-counter-complete-pop\s*\{[^}]*animation:\s*none !important;/
    );
  });
});
