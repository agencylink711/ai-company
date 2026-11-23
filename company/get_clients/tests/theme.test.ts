import test from 'node:test';
import assert from 'node:assert/strict';
import { initialTheme, themeReducer } from '../src/ui/theme';

test('theme defaults to hybrid dark and toggles independently', () => {
  let s = themeReducer(initialTheme, { type: 'INIT' });
  assert.deepEqual(s, { family: 'hybrid', mode: 'dark' });
  s = themeReducer(s, { type: 'TOGGLE_FAMILY' });
  assert.deepEqual(s, { family: 'screenshot', mode: 'dark' });
  s = themeReducer(s, { type: 'TOGGLE_MODE' });
  assert.deepEqual(s, { family: 'screenshot', mode: 'light' });
});

test('theme state can be restored from local storage', () => {
  const s = themeReducer(initialTheme, { type: 'RESTORE', value: { family: 'screenshot', mode: 'light' } });
  assert.deepEqual(s, { family: 'screenshot', mode: 'light' });
});
