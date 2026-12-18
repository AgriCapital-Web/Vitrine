const LOCAL_SITE_MEDIA = new Set([
  "pepiniere-jeunes-plants.webp",
  "pepiniere-visite-terrain.webp",
  "pepiniere-controle-plants-1.webp",
  "pepiniere-controle-plants-2.webp",
]);

export function resolveSiteMediaUrl(value: string | null | undefined): string {
  if (!value) return "";
  const clean = value.split(/[?#]/, 1)[0];
  const filename = clean.slice(clean.lastIndexOf("/") + 1);
  return LOCAL_SITE_MEDIA.has(filename) ? `/media/${filename}` : value;
}
