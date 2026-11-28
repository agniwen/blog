import { expect, test } from 'bun:test';

import { isComposingKey } from '../src/lib/keyboard.ts';

test('ignores IME confirmation keydowns, including Safari late compositionend handling', () => {
  expect(isComposingKey({ isComposing: true, keyCode: 13 })).toBe(true);
  expect(isComposingKey({ isComposing: false, keyCode: 229 })).toBe(true);
  expect(isComposingKey({ isComposing: false, keyCode: 13 })).toBe(false);
});
