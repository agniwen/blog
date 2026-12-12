import { expect, test } from 'bun:test';

import { pickBannerPalette } from '../src/components/features/blog/banner-backdrop.ts';

function palette(...colors) {
  return pickBannerPalette(new Uint8ClampedArray(colors.flat()));
}

test('banner palette preserves distinct colors regardless of where the subjects appear', () => {
  const blue = [64, 128, 192, 255];
  const gold = [224, 176, 112, 255];
  const shadow = [25, 25, 26, 255];
  const hidden = [255, 0, 0, 0];
  const result = palette(blue, shadow, gold, hidden, blue);
  expect(result).toEqual([
    [64, 128, 192],
    [224, 176, 112],
  ]);
  expect(palette(gold, hidden, blue, blue, shadow)).toEqual(result);
});

test('a single hue does not introduce an unrelated accent', () => {
  const [main, accent] = palette([30, 120, 75, 255], [39, 130, 80, 255]);
  expect(main).toEqual(accent);
});

test('neutral banners stay neutral and transparent covers have no backdrop', () => {
  const [main, accent] = palette([0, 0, 0, 255], [254, 254, 254, 255]);
  expect(new Set([...main, ...accent]).size).toBe(1);
  expect(palette([250, 20, 30, 0])).toBeNull();
});
