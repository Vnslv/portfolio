import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extraDependencies } from '../check-deps.mjs';

// NFR-09: the runtime dependencies stay next, react and react-dom.
test('passes with only next, react and react-dom', () => {
  const pkg = { dependencies: { next: '^16', react: '^19', 'react-dom': '^19' } };
  assert.deepEqual(extraDependencies(pkg), []);
});

test('fails when dependencies gain anything else', () => {
  const pkg = { dependencies: { next: '^16', react: '^19', 'react-dom': '^19', howler: '^2' } };
  assert.deepEqual(extraDependencies(pkg), ['howler']);
});

test('dev dependencies are not runtime dependencies', () => {
  const pkg = { dependencies: { next: '^16' }, devDependencies: { vitest: '^5' } };
  assert.deepEqual(extraDependencies(pkg), []);
});

test('a missing dependencies field gains nothing', () => {
  assert.deepEqual(extraDependencies({}), []);
});
