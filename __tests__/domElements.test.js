// domElements.test.js - Guards the central DOM element registry (#435)
//
// The game reads every DOM element through src/domElements.js. A missing or
// misspelt export means a feature silently stops working (see #412, where
// the storage warning never showed because `storageNotice` was used but not
// exported). This test loads the real index.html first, then checks that
// every export resolves to a real element and that every `dom.<name>` the
// game code uses is actually exported.
import fs from 'fs';
import path from 'path';

const SRC_DIR = path.resolve(__dirname, '..', 'src');

function loadRealPage() {
  const html = fs.readFileSync(path.resolve(__dirname, '..', 'index.html'), 'utf8');
  const body = html.match(/<body>([\s\S]*)<\/body>/)[1];
  document.body.innerHTML = body;
}

function findDomUsages() {
  const names = new Set();
  for (const file of fs.readdirSync(SRC_DIR).filter((name) => name.endsWith('.js'))) {
    const source = fs.readFileSync(path.join(SRC_DIR, file), 'utf8');
    for (const match of source.matchAll(/\bdom\.([A-Za-z_$][\w$]*)/g)) {
      names.add(match[1]);
    }
  }
  return names;
}

describe('domElements', () => {
  let dom;

  beforeAll(async () => {
    loadRealPage();
    dom = await import('../src/domElements.js');
  });

  test('every export resolves to a real element in index.html', () => {
    for (const element of Object.values(dom)) {
      expect(element).not.toBeNull();
    }
  });

  test('every dom.<name> used in src/ is exported', () => {
    for (const name of findDomUsages()) {
      expect(Object.prototype.hasOwnProperty.call(dom, name)).toBe(true);
    }
  });
});
