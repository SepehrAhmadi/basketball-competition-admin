export const BEST_OF_VALUES = [1, 3, 5, 7] as const;
export type BestOfValue = (typeof BEST_OF_VALUES)[number];

export const BEST_OF_OPTIONS = [
  { value: 1 as BestOfValue, label: "تک بازی (Bo1)", short: "Bo1" },
  { value: 3 as BestOfValue, label: "۳ بازی (Bo3)", short: "Bo3" },
  { value: 5 as BestOfValue, label: "۵ بازی (Bo5)", short: "Bo5" },
  { value: 7 as BestOfValue, label: "۷ بازی (Bo7)", short: "Bo7" },
];

export function bestOfShort(bestOf: number): string {
  return `Bo${bestOf}`;
}

export function roundLabel(roundNumber: number, totalRounds: number): string {
  const remaining = totalRounds - roundNumber;
  if (remaining === 0) return "فینال";
  if (remaining === 1) return "نیمه‌نهایی";
  if (remaining === 2) return "یک‌چهارم نهایی";
  if (remaining === 3) return "یک‌هشتم نهایی";
  if (remaining === 4) return "یک‌شانزدهم نهایی";
  if (remaining === 5) return "یک‌سی‌ودوم نهایی";
  return `دور ${roundNumber}`;
}

export function seriesStatusLabel(status: string): string {
  switch (status) {
    case "PENDING":
      return "در انتظار تیم‌ها";
    case "READY":
      return "آماده برگزاری";
    case "IN_PROGRESS":
      return "در حال برگزاری";
    case "FINISHED":
      return "پایان‌یافته";
    default:
      return status;
  }
}

export function seriesStatusColor(status: string): string {
  switch (status) {
    case "PENDING":
      return "default";
    case "READY":
      return "info";
    case "IN_PROGRESS":
      return "warning";
    case "FINISHED":
      return "success";
    default:
      return "default";
  }
}

export function nextPowerOfTwo(n: number): number {
  let size = 1;
  while (size < n) size *= 2;
  return size;
}

export function standardBracketOrder(size: number): number[] {
  if (size <= 2) return [1, 2];
  const prev = standardBracketOrder(size / 2);
  const result: number[] = [];
  for (const seed of prev) {
    result.push(seed, size + 1 - seed);
  }
  return result;
}

export interface PreviewSeedEntry {
  seed: number;
  leagueTeamId: number;
  groupId?: number | null;
  team: { id: number; name: string; logoUrl: string | null };
  organization: { id: number; name: string } | null;
}

/**
 * Pure client-side mirror of the backend bracket algorithm used ONLY to draw
 * the live preview tree before POST /bracket is called.
 */
export function buildPreviewBracketTree(
  entries: PreviewSeedEntry[],
  defaultBestOf: BestOfValue = 1,
  roundBestOf: Record<number, BestOfValue> = {},
) {
  if (entries.length < 2) {
    return {
      size: 0,
      totalRounds: 0,
      byeCount: 0,
      firstRoundSeriesCount: 0,
      rounds: [],
    };
  }

  const ordered = [...entries].sort((a, b) => a.seed - b.seed);
  const bySeed = new Map(ordered.map((e) => [e.seed, e]));
  const totalTeams = ordered.length;
  const size = nextPowerOfTwo(totalTeams);
  const totalRounds = Math.round(Math.log2(size));
  const byeCount = size - totalTeams;
  const firstRoundSeriesCount = totalTeams - size / 2;

  const order = standardBracketOrder(size);
  const r1Slots = size / 2;

  type R1Pair = { slot: number; teamA: PreviewSeedEntry; teamB: PreviewSeedEntry };
  const r1Pairs: R1Pair[] = [];
  const byePlacements = new Map<string, PreviewSeedEntry>();

  for (let slot = 1; slot <= r1Slots; slot += 1) {
    const seedA = order[(slot - 1) * 2];
    const seedB = order[(slot - 1) * 2 + 1];
    const entryA = bySeed.get(seedA) ?? null;
    const entryB = bySeed.get(seedB) ?? null;

    if (entryA && entryB) {
      r1Pairs.push({ slot, teamA: entryA, teamB: entryB });
    } else {
      const survivor = entryA ?? entryB;
      if (survivor && totalRounds >= 2) {
        const nextSlot = Math.ceil(slot / 2);
        const side = slot % 2 === 1 ? "A" : "B";
        byePlacements.set(`2:${nextSlot}:${side}`, survivor);
      }
    }
  }

  const sameGroup = (a: PreviewSeedEntry, b: PreviewSeedEntry) =>
    a.groupId != null && b.groupId != null && a.groupId === b.groupId;

  for (let i = 0; i < r1Pairs.length; i += 1) {
    const cur = r1Pairs[i];
    if (!sameGroup(cur.teamA, cur.teamB)) continue;
    let bestIdx = -1;
    let bestDelta = Number.POSITIVE_INFINITY;
    for (let j = 0; j < r1Pairs.length; j += 1) {
      if (i === j) continue;
      const other = r1Pairs[j];
      if (sameGroup(cur.teamA, other.teamB)) continue;
      if (sameGroup(other.teamA, cur.teamB)) continue;
      const delta = Math.abs(cur.teamB.seed - other.teamB.seed);
      if (delta < bestDelta) {
        bestDelta = delta;
        bestIdx = j;
      }
    }
    if (bestIdx !== -1) {
      const tmp = cur.teamB;
      cur.teamB = r1Pairs[bestIdx].teamB;
      r1Pairs[bestIdx].teamB = tmp;
    }
  }

  const rounds: any[] = [];
  let syntheticId = 1;
  const idByKey = new Map<string, number>();

  // Assign synthetic IDs top-down so feeder links work cleanly in preview.
  for (let r = 1; r <= totalRounds; r += 1) {
    if (r === 1) {
      for (const pair of r1Pairs) {
        idByKey.set(`1:${pair.slot}`, syntheticId++);
      }
    } else {
      const count = size / 2 ** r;
      for (let slot = 1; slot <= count; slot += 1) {
        idByKey.set(`${r}:${slot}`, syntheticId++);
      }
    }
  }

  for (let r = 1; r <= totalRounds; r += 1) {
    const bestOf = roundBestOf[r] ?? defaultBestOf;
    const series: any[] = [];

    if (r === 1) {
      for (const pair of r1Pairs) {
        const nextSlot = totalRounds >= 2 ? Math.ceil(pair.slot / 2) : null;
        series.push({
          id: idByKey.get(`1:${pair.slot}`),
          roundNumber: 1,
          slot: pair.slot,
          status: "READY",
          bestOf,
          winsA: 0,
          winsB: 0,
          winnerLeagueTeamId: null,
          nextSeriesId:
            nextSlot !== null ? (idByKey.get(`2:${nextSlot}`) ?? null) : null,
          feedsIntoSlot:
            totalRounds >= 2 ? (pair.slot % 2 === 1 ? "A" : "B") : null,
          gamesCount: 0,
          teamA: {
            leagueTeamId: pair.teamA.leagueTeamId,
            seed: pair.teamA.seed,
            team: pair.teamA.team,
            organization: pair.teamA.organization,
            isBye: false,
            fromSeriesId: null,
            swapLock: null,
          },
          teamB: {
            leagueTeamId: pair.teamB.leagueTeamId,
            seed: pair.teamB.seed,
            team: pair.teamB.team,
            organization: pair.teamB.organization,
            isBye: false,
            fromSeriesId: null,
            swapLock: null,
          },
          addGameLock: null,
        });
      }
    } else {
      const count = size / 2 ** r;
      for (let slot = 1; slot <= count; slot += 1) {
        const byeA = r === 2 ? (byePlacements.get(`2:${slot}:A`) ?? null) : null;
        const byeB = r === 2 ? (byePlacements.get(`2:${slot}:B`) ?? null) : null;
        const feederASlot = (slot - 1) * 2 + 1;
        const feederBSlot = (slot - 1) * 2 + 2;
        const fromA = byeA ? null : (idByKey.get(`${r - 1}:${feederASlot}`) ?? null);
        const fromB = byeB ? null : (idByKey.get(`${r - 1}:${feederBSlot}`) ?? null);
        const nextSlot = r < totalRounds ? Math.ceil(slot / 2) : null;

        series.push({
          id: idByKey.get(`${r}:${slot}`),
          roundNumber: r,
          slot,
          status: "PENDING",
          bestOf,
          winsA: 0,
          winsB: 0,
          winnerLeagueTeamId: null,
          nextSeriesId:
            nextSlot !== null
              ? (idByKey.get(`${r + 1}:${nextSlot}`) ?? null)
              : null,
          feedsIntoSlot:
            r < totalRounds ? (slot % 2 === 1 ? "A" : "B") : null,
          gamesCount: 0,
          teamA: {
            leagueTeamId: byeA ? byeA.leagueTeamId : null,
            seed: byeA ? byeA.seed : null,
            team: byeA ? byeA.team : null,
            organization: byeA ? byeA.organization : null,
            isBye: !!byeA,
            fromSeriesId: fromA,
            swapLock: null,
          },
          teamB: {
            leagueTeamId: byeB ? byeB.leagueTeamId : null,
            seed: byeB ? byeB.seed : null,
            team: byeB ? byeB.team : null,
            organization: byeB ? byeB.organization : null,
            isBye: !!byeB,
            fromSeriesId: fromB,
            swapLock: null,
          },
          addGameLock: null,
        });
      }
    }

    rounds.push({
      roundNumber: r,
      bestOf,
      bestOfLock: null,
      series,
    });
  }

  return {
    size,
    totalRounds,
    byeCount,
    firstRoundSeriesCount,
    rounds,
  };
}
