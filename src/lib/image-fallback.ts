export const IMAGE_FALLBACK = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000"><rect width="800" height="1000" fill="#f1e6c8"/><circle cx="400" cy="450" r="92" fill="none" stroke="#b8912f" stroke-width="6"/><text x="400" y="466" text-anchor="middle" font-family="Georgia,serif" font-size="36" fill="#5c4033">Zorie</text><text x="400" y="620" text-anchor="middle" font-family="Arial,sans-serif" font-size="18" letter-spacing="6" fill="#9c7721">COLLECTIBLES</text></svg>`,
)}`;

export function fallbackImage(target: HTMLImageElement, id: string) {
  const stage = target.dataset.imageFallback;
  if (stage === "final") return;
  if (stage === "local") {
    target.dataset.imageFallback = "final";
    target.src = IMAGE_FALLBACK;
    return;
  }
  target.dataset.imageFallback = "local";
  target.removeAttribute("srcset");
  target.src = `/images/${id}.jpg`;
}
