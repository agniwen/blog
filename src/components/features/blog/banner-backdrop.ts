import { coverImageSource, coverImageVariantPath, coverWidths } from '~/lib/cover-image';

type Color = [number, number, number];
type Palette = [Color, Color];

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

// Group by hue, giving colorful areas more influence than shadows and highlights.
// Only the colors survive this step, never the positions of the original pixels.
export function pickBannerPalette(pixels: Uint8ClampedArray): Palette | null {
  const hues = Array.from({ length: 12 }, (_, hue) => ({ hue, weight: 0, r: 0, g: 0, b: 0 }));
  let neutral = 0;
  let count = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3] < 128) continue;
    const r = pixels[i];
    const g = pixels[i + 1];
    const b = pixels[i + 2];
    count++;
    neutral += (r + g + b) / 3;
    const chroma = Math.max(r, g, b) - Math.min(r, g, b);
    if (chroma < 18) continue;
    const angle = Math.atan2(Math.sqrt(3) * (g - b), 2 * r - g - b);
    const bucket = hues[(Math.round((angle * 6) / Math.PI) + 12) % 12];
    const weight = chroma * chroma;
    bucket.weight += weight;
    bucket.r += r * weight;
    bucket.g += g * weight;
    bucket.b += b * weight;
  }
  if (!count) return null;
  hues.sort((a, b) => b.weight - a.weight);
  const primary = hues[0];
  if (!primary.weight) {
    const gray = 80 + (neutral / count) * 0.35;
    const color: Color = [gray, gray, gray];
    return [color, color];
  }

  const accent = hues.find(({ hue, weight }) => {
    const distance = Math.abs(hue - primary.hue);
    return Math.min(distance, 12 - distance) >= 2 && weight >= primary.weight * 0.035;
  });

  function color({ r, g, b, weight }: typeof primary): Color {
    return [r / weight, g / weight, b / weight];
  }
  return [color(primary), color(accent ?? primary)];
}

function samplePalette(image: HTMLImageElement): Palette | null {
  const sample = document.createElement('canvas');
  sample.width = 64;
  sample.height = 40;
  const ctx = sample.getContext('2d');
  if (!ctx || !image.naturalWidth) return null;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, 0, 0, sample.width, sample.height);
  return pickBannerPalette(ctx.getImageData(0, 0, sample.width, sample.height).data);
}

function paintBackdrop(canvas: HTMLCanvasElement, [primary, accent]: Palette): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const step = Math.max(2, canvas.clientWidth / 720);
  const width = Math.ceil(canvas.clientWidth / step);
  const height = Math.ceil(canvas.clientHeight / step);
  if (!width || !height) return;
  canvas.width = width;
  canvas.height = height;
  const frame = ctx.createImageData(width, height);
  const { data } = frame;

  for (let y = 0; y < height; y++) {
    const v = y / height;
    for (let x = 0; x < width; x++) {
      const u = x / width;
      const blend = (0.5 - 0.5 * Math.cos(5.8 * u - 0.7 + 1.6 * v)) ** 2;
      const wave = Math.sin(7 * u + 4 * v);
      const density = 0.54 + 0.25 * Math.cos(12 * u - 5 * v + wave) + 0.11 * wave;
      const threshold = (BAYER[(y % 4) * 4 + (x % 4)] + 0.5) / 16;
      const index = 4 * (y * width + x);
      for (let i = 0; i < 3; i++) {
        data[index + i] = primary[i] + (accent[i] - primary[i]) * blend;
      }
      data[index + 3] = 255 * (0.26 * density + 0.74 * Number(density > threshold));
    }
  }
  ctx.putImageData(frame, 0, 0);
}

export function observeBannerBackdrop(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
): () => void {
  let observer: ResizeObserver | undefined;
  let preview: HTMLImageElement | undefined;

  function observeCover(cover: HTMLImageElement) {
    const palette = samplePalette(cover);
    if (!palette) return;
    observer = new ResizeObserver(() => paintBackdrop(canvas, palette));
    observer.observe(canvas);
  }

  try {
    observeCover(image);
  } catch (error) {
    // Large variants can redirect to the CDN. Try the smallest readable cover once.
    if (!(error instanceof DOMException && error.name === 'SecurityError')) throw error;
    const source = coverImageSource(image.src);
    const path = source && coverImageVariantPath(source.pathname, coverWidths[0]);
    if (path && image.currentSrc !== new URL(path, location.origin).href) {
      const small = new Image();
      small.crossOrigin = 'anonymous';
      small.onload = () => observeCover(small);
      small.src = path;
      preview = small;
    }
  }
  return () => {
    if (preview) preview.onload = null;
    observer?.disconnect();
  };
}
