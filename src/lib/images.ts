// Responsive variants for Unsplash-hosted images. Card images render at
// ~400px wide, so serving the 1200px default to every visitor wastes bytes.
// Rewrites the `w=` query param into a srcset; returns undefined for
// non-Unsplash URLs so callers can spread it unconditionally.
export function unsplashSrcSet(url: string, widths: number[] = [480, 800, 1200]): string | undefined {
  if (!/[?&]w=\d+/.test(url)) return undefined
  return widths.map((width) => `${url.replace(/([?&])w=\d+/, `$1w=${width}`)} ${width}w`).join(', ')
}
