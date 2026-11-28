import type { PhotonImage } from '@cf-wasm/photon';
import { waitUntil } from 'cloudflare:workers';
import { Hono } from 'hono';

import { readResponseBytes } from '~/lib/bookmark-parser';
import { coverImageSourceFromPath, coverImageVariantPath, coverWidths } from '~/lib/cover-image';

const MAX_SOURCE_BYTES = 5 * 1024 * 1024;
const MAX_SOURCE_PIXELS = 12_000_000;

function hasDefaultExifOrientation(exif: DataView): boolean {
  if (exif.byteLength < 8) return false;
  // WebP metadata may include the JPEG-style Exif prefix before the TIFF header.
  const start = exif.getUint32(0) === 0x45786966 ? 6 : 0;
  if (start + 8 > exif.byteLength) return false;
  const order = exif.getUint16(start);
  const littleEndian = order === 0x4949;
  if (order !== 0x4d4d && !littleEndian) return false;

  const directory = start + exif.getUint32(start + 4, littleEndian);
  if (directory + 2 > exif.byteLength) return false;
  const end = directory + 2 + 12 * exif.getUint16(directory, littleEndian);
  if (end > exif.byteLength) return false;
  for (let entry = directory + 2; entry < end; entry += 12) {
    if (exif.getUint16(entry, littleEndian) === 0x0112) {
      return exif.getUint16(entry + 8, littleEndian) === 1;
    }
  }
  return true;
}

function canConvertWebpToJpeg(bytes: Uint8Array): boolean {
  if (bytes.length < 30) return false;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const format = view.getUint32(12);
  // VP8L can declare transparency even without the extended WebP header.
  if (format === 0x5650384c) return (bytes[24] & 0x10) === 0;
  if (format !== 0x56503858) return format === 0x56503820;
  const flags = bytes[20];
  // Keep the original for color profiles, alpha or animation.
  if (flags & 0x32) return false;
  if (!(flags & 0x08)) return true;

  for (let offset = 12; offset + 8 <= view.byteLength; ) {
    const length = view.getUint32(offset + 4, true);
    const start = offset + 8;
    if (start + length > view.byteLength) return false;
    if (view.getUint32(offset) === 0x45584946) {
      return hasDefaultExifOrientation(
        new DataView(bytes.buffer, bytes.byteOffset + start, length),
      );
    }
    offset = start + length + (length % 2);
  }
  return false;
}

async function resizeCover(source: URL, width: number): Promise<Uint8Array<ArrayBuffer> | null> {
  const response = await fetch(source, { redirect: 'manual', signal: AbortSignal.timeout(5000) });
  if (!response.ok || response.headers.get('content-type')?.split(';', 1)[0] !== 'image/webp') {
    await response.body?.cancel();
    throw new Error('Cover image unavailable');
  }

  const bytes = await readResponseBytes(response, MAX_SOURCE_BYTES);
  if (!canConvertWebpToJpeg(bytes)) return null;

  const { PhotonImage, SamplingFilter, resize } = await import('@cf-wasm/photon');
  let image: PhotonImage | undefined;
  let resized: PhotonImage | undefined;
  try {
    image = PhotonImage.new_from_byteslice(bytes);
    const sourceWidth = image.get_width();
    const sourceHeight = image.get_height();
    if (sourceWidth <= width || sourceWidth * sourceHeight > MAX_SOURCE_PIXELS) return null;
    const height = Math.max(1, Math.round((sourceHeight * width) / sourceWidth));
    resized = resize(image, width, height, SamplingFilter.Triangle);
    const result = resized.get_bytes_jpeg(82);
    return result.length > 0 && result.length < bytes.length ? new Uint8Array(result) : null;
  } finally {
    resized?.free();
    image?.free();
  }
}

export const coverImageRouter = new Hono().get('/cover', async (c) => {
  const path = c.req.query('path') ?? '';
  const widthParam = c.req.query('width');
  const width = coverWidths.find((candidate) => String(candidate) === widthParam);
  const source = coverImageSourceFromPath(path);
  if (!width || !source) return c.notFound();

  const cacheKey = new Request(new URL(coverImageVariantPath(path, width), c.req.url));
  const cache = await caches.open('article-covers');
  const cached = await cache.match(cacheKey).catch(() => undefined);
  if (cached) return cached;

  let result: Uint8Array<ArrayBuffer> | null;
  try {
    result = await resizeCover(source, width);
  } catch (error) {
    console.warn('Cover image resize failed', error instanceof Error ? error.message : error);
    return new Response(null, {
      status: 302,
      headers: { Location: source.href, 'Cache-Control': 'no-store' },
    });
  }
  const response = result
    ? new Response(result, {
        headers: {
          'Content-Type': 'image/jpeg',
          'Cache-Control': 'public, max-age=86400',
        },
      })
    : new Response(null, {
        status: 302,
        headers: { Location: source.href, 'Cache-Control': 'public, max-age=3600' },
      });
  waitUntil(cache.put(cacheKey, response.clone()).catch(() => undefined));
  return response;
});
