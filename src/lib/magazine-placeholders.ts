/**
 * High-quality editorial images (Unsplash) when posts lack covers.
 * Curated to match magazine / Ohio-style topic variety.
 */
export const MAGAZINE_PLACEHOLDER_IMAGES: string[] = [
  "https://images.unsplash.com/photo-1486325212027-8081e485255e?w=1600&q=85&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1543353071-873f17a7a088?w=1600&q=85&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=1600&q=85&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=1600&q=85&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1449824913865-658a57db41a2?w=1600&q=85&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1600&q=85&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1513471839307-0049e81c42b?w=1600&q=85&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1509391366360-2e959784a276?w=1600&q=85&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=1600&q=85&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1600&q=85&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1497366216548-37526070297c?w=1600&q=85&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?w=1600&q=85&auto=format&fit=crop",
];

export function magazinePlaceholderSrc(seed: number): string {
  const i = ((seed % MAGAZINE_PLACEHOLDER_IMAGES.length) + MAGAZINE_PLACEHOLDER_IMAGES.length) % MAGAZINE_PLACEHOLDER_IMAGES.length;
  return MAGAZINE_PLACEHOLDER_IMAGES[i]!;
}
