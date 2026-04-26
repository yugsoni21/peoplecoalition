import {
  Circle,
  HardHat,
  HeartPulse,
  Home,
  Landmark,
  Leaf,
  Scale,
  Wallet,
  type LucideIcon,
} from "lucide-react";

const map: Record<string, LucideIcon> = {
  Home,
  Leaf,
  Landmark,
  HardHat,
  Wallet,
  HeartPulse,
  Scale,
};

const fallbackIcons: LucideIcon[] = [Home, Leaf, Landmark, HardHat, Wallet, HeartPulse, Scale];

function hashSeed(seed: string): number {
  let h = 0;
  for (let i = 0; i < seed.length; i += 1) {
    h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return h;
}

export function IssueIcon({
  name,
  seed = "",
}: {
  name: string | null | undefined;
  seed?: string;
}) {
  const fallback = fallbackIcons[hashSeed(seed) % fallbackIcons.length] ?? Circle;
  const Icon = (name && map[name]) || fallback;
  return <Icon className="h-5 w-5" aria-hidden />;
}
