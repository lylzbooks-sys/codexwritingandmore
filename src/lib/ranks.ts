export type Role = 'writer' | 'artist' | 'reader' | 'hybrid' | null;

export interface RankTier {
  name: string;
  minXp: number;
}

// Level index = how many thresholds you've passed; level 1 is 0 XP.
export const ROLE_RANKS: Record<Exclude<Role, null>, RankTier[]> = {
  writer: [
    { name: 'Novice Scribe',      minXp: 0 },
    { name: 'Apprentice Scribe',  minXp: 100 },
    { name: 'Journeyman Scribe',  minXp: 300 },
    { name: 'Master Wordsmith',   minXp: 600 },
    { name: 'Grand Loremaster',   minXp: 1000 },
  ],
  artist: [
    { name: 'Apprentice Illustrator', minXp: 0 },
    { name: 'Sketch Artist',          minXp: 100 },
    { name: 'Journeyman Painter',     minXp: 300 },
    { name: 'Master Illustration',    minXp: 600 },
    { name: 'Grand Visionary',        minXp: 1000 },
  ],
  reader: [
    { name: 'Page Turner',     minXp: 0 },
    { name: 'Bookworm',        minXp: 100 },
    { name: 'Devourer',        minXp: 300 },
    { name: 'Literary Critic', minXp: 600 },
    { name: 'Grand Bibliophile', minXp: 1000 },
  ],
  hybrid: [
    { name: 'Rookie Hybrid',   minXp: 0 },
    { name: 'Dual Talent',     minXp: 100 },
    { name: 'Renaissance Soul',minXp: 300 },
    { name: 'Master of Craft', minXp: 600 },
    { name: 'Grand Polymath',  minXp: 1000 },
  ],
};

// Fallback for users whose role is somehow unset
const DEFAULT_RANKS = ROLE_RANKS.writer;

export interface RankInfo {
  tier: RankTier;
  tierIndex: number; // 0-based, so level = tierIndex + 1
  level: number;
  next: RankTier | null;
  xpIntoTier: number;
  xpForTier: number;
  pct: number;
}

export function getRankInfo(xp: number, role: Role): RankInfo {
  const ladder = (role && ROLE_RANKS[role]) || DEFAULT_RANKS;
  let tierIndex = 0;
  for (let i = 0; i < ladder.length; i++) {
    if (xp >= ladder[i].minXp) tierIndex = i;
  }
  const tier = ladder[tierIndex];
  const next = ladder[tierIndex + 1] ?? null;
  const xpIntoTier = xp - tier.minXp;
  const xpForTier = next ? next.minXp - tier.minXp : 1;
  const pct = next ? Math.min(100, Math.round((xpIntoTier / xpForTier) * 100)) : 100;
  return { tier, tierIndex, level: tierIndex + 1, next, xpIntoTier, xpForTier, pct };
}

export const ROLE_LABELS: Record<Exclude<Role, null>, string> = {
  writer: 'Writer',
  artist: 'Artist',
  reader: 'Reader',
  hybrid: 'Hybrid',
};

export const ROLE_COLORS: Record<Exclude<Role, null>, { text: string; bg: string; border: string; avatar: string }> = {
  writer: {
    text: 'text-amber-400',
    bg: 'bg-amber-500/15',
    border: 'border-amber-500/40',
    avatar: 'bg-amber-500/20 border-amber-500/40 text-amber-300',
  },
  artist: {
    text: 'text-sky-400',
    bg: 'bg-sky-500/15',
    border: 'border-sky-500/40',
    avatar: 'bg-sky-500/20 border-sky-500/40 text-sky-300',
  },
  reader: {
    text: 'text-emerald-400',
    bg: 'bg-emerald-500/15',
    border: 'border-emerald-500/40',
    avatar: 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300',
  },
  hybrid: {
    text: 'text-rose-400',
    bg: 'bg-rose-500/15',
    border: 'border-rose-500/40',
    avatar: 'bg-rose-500/20 border-rose-500/40 text-rose-300',
  },
};

export function roleMeta(role: Role) {
  if (!role) return null;
  return {
    label: ROLE_LABELS[role],
    ...ROLE_COLORS[role],
  };
}
