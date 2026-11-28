const coverOrigin = 'https://cdn.akumanoko.com';
export const coverWidths = [480, 768, 1260] as const;
export const coverSizes = '(max-width: 662px) calc(100vw - 2rem), 630px';

export function coverImageSource(src: string, base?: string): URL | null {
  let url: URL;
  try {
    url = new URL(src, base);
  } catch {
    return null;
  }
  if (
    url.origin !== coverOrigin ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    !/^\/assets\/image\/webp\/[^/]{1,512}\.webp$/i.test(url.pathname) ||
    /%2f|%5c/i.test(url.pathname)
  ) {
    return null;
  }
  return url;
}

export function coverImageVariantPath(path: string, width: number): string {
  return `/api/images/cover?${new URLSearchParams({ path, width: String(width) })}`;
}

export function coverImageSrcSet(src: string): string | undefined {
  const source = coverImageSource(src);
  if (!source) return;
  return coverWidths
    .map((width) => `${coverImageVariantPath(source.pathname, width)} ${width}w`)
    .join(', ');
}

export function coverImageSourceFromPath(path: string): URL | null {
  const source = coverImageSource(path, coverOrigin);
  return source?.pathname === path ? source : null;
}
