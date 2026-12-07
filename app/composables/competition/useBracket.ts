import { computed, ref, watch } from "vue";
import type { CompetitionContext } from "./useCompetitionContext";
import type { useGroupsBoard } from "./useGroupsBoard";
import {
  buildPreviewBracketTree,
  roundLabel,
  type BestOfValue,
} from "~/utils/bracket/bracket";

export interface SwappableOption {
  key: string;
  seriesId: number;
  slot: "A" | "B";
  leagueTeamId: number;
  seed: number;
  teamName: string;
  isBye: boolean;
  roundNumber: number;
  seriesSlot: number;
  label: string;
}

export function useBracket(
  ctx: CompetitionContext,
  board: ReturnType<typeof useGroupsBoard>,
) {
  const {
    bracketStore,
    gameStore,
    handlerStore,
    selectedLeagueId,
    perms,
    canBrackets,
  } = ctx;

  const defaultBestOf = ref<BestOfValue>(1);
  const knockoutCandidates = ref<any[]>([]);

  const seedsDialogOpen = ref<boolean>(false);
  const swapDialogOpen = ref<boolean>(false);
  const deleteDialogOpen = ref<boolean>(false);

  const seriesDialogOpen = ref<boolean>(false);
  const activeSeriesId = ref<number | null>(null);

  watch(
    () => bracketStore.preview,
    (val) => {
      if (val?.mode === "KNOCKOUT_ONLY") {
        knockoutCandidates.value = [...(val.candidates ?? [])];
      } else {
        knockoutCandidates.value = [];
      }
    },
  );

  const activeSeries = computed(() => {
    const id = activeSeriesId.value;
    const b = bracketStore.bracket;
    if (!id || !b) return null;
    for (const round of b.rounds ?? []) {
      const found = (round.series ?? []).find((s: any) => s.id === id);
      if (found) return found;
    }
    return null;
  });

  const previewTree = computed(() => {
    const p = bracketStore.preview;
    if (!p) return null;
    if (p.mode === "GROUPED" && (p.seeds?.length ?? 0) >= 2) {
      return buildPreviewBracketTree(p.seeds, defaultBestOf.value);
    }
    if (p.mode === "KNOCKOUT_ONLY" && knockoutCandidates.value.length >= 2) {
      const entries = knockoutCandidates.value.map((c: any, idx: number) => ({
        seed: idx + 1,
        leagueTeamId: c.leagueTeamId,
        groupId: null,
        team: c.team,
        organization: c.organization,
      }));
      return buildPreviewBracketTree(entries, defaultBestOf.value);
    }
    return null;
  });

  const swappableOptions = computed<SwappableOption[]>(() => {
    const b = bracketStore.bracket;
    if (!b) return [];
    const totalRounds = b.totalRounds ?? 1;
    const list: SwappableOption[] = [];

    for (const round of b.rounds ?? []) {
      for (const s of round.series ?? []) {
        for (const side of ["A", "B"] as const) {
          const slotObj = side === "A" ? s.teamA : s.teamB;
          if (
            !slotObj ||
            slotObj.leagueTeamId === null ||
            slotObj.swapLock !== null
          )
            continue;
          const teamName = slotObj.team?.name ?? "—";
          const where = slotObj.isBye
            ? "استراحت"
            : `${roundLabel(s.roundNumber, totalRounds)} · بازی ${s.slot}`;
          list.push({
            key: `${s.id}:${side}`,
            seriesId: s.id,
            slot: side,
            leagueTeamId: slotObj.leagueTeamId,
            seed: slotObj.seed,
            teamName,
            isBye: !!slotObj.isBye,
            roundNumber: s.roundNumber,
            seriesSlot: s.slot,
            label: `${teamName} — سید ${slotObj.seed} (${where})`,
          });
        }
      }
    }

    list.sort((a, b) => a.seed - b.seed);
    return list;
  });

  const liveSeeds = computed(() => {
    const seeds = bracketStore.bracket?.seeds ?? [];
    if (!ctx.isGroupedFormat.value || seeds.length === 0) return seeds;

    const standingByTeam = new Map<
      number,
      {
        groupName: string;
        rankInGroup: number | null;
        avgPoints: number;
        avgDifference: number;
      }
    >();

    for (const g of ctx.groupStore.groupList ?? []) {
      const standingsByTeam = new Map<number, any>(
        (g.standings ?? []).map((row: any) => [row.leagueTeamId, row] as const),
      );
      for (const t of g.teams ?? []) {
        const st = standingsByTeam.get(t.leagueTeamId);
        const played = Number(st?.played ?? 0);
        const points = Number(st?.points ?? 0);
        const diff = Number(st?.difference ?? 0);
        standingByTeam.set(t.leagueTeamId, {
          groupName: g.name,
          rankInGroup: st?.rank ?? null,
          avgPoints:
            played > 0 ? Math.round((points / played) * 100) / 100 : 0,
          avgDifference:
            played > 0 ? Math.round((diff / played) * 100) / 100 : 0,
        });
      }
    }

    return seeds.map((s: any) => {
      const info = standingByTeam.get(s.leagueTeamId);
      if (!info) return s;
      return {
        ...s,
        groupName: s.groupName ?? info.groupName,
        rankInGroup: s.rankInGroup ?? info.rankInGroup,
        avgPoints: s.avgPoints ?? info.avgPoints,
        avgDifference: s.avgDifference ?? info.avgDifference,
      };
    });
  });

  const canSwapAny = computed(
    () => perms.value.bracketsUpdate && swappableOptions.value.length >= 2,
  );

  const loadBracket = async () => {
    const id = selectedLeagueId.value;
    if (!id || !canBrackets.value) return;
    const ok = await bracketStore.getBracket(id);
    if (!ok) return;
    if (!bracketStore.bracket && perms.value.bracketsCreate) {
      await bracketStore.getPreview(id);
    }
  };

  const refreshBracket = async () => {
    const id = selectedLeagueId.value;
    if (!id || !canBrackets.value) return;
    await bracketStore.getBracket(id);
    if (!bracketStore.bracket && perms.value.bracketsCreate) {
      await bracketStore.getPreview(id);
    }
    if (seriesDialogOpen.value && activeSeriesId.value) {
      await bracketStore.getSeriesGames(id, activeSeriesId.value);
    }
  };

  const moveCandidateUp = (index: number) => {
    if (index <= 0) return;
    const list = [...knockoutCandidates.value];
    const tmp = list[index - 1];
    list[index - 1] = list[index];
    list[index] = tmp;
    knockoutCandidates.value = list;
  };

  const moveCandidateDown = (index: number) => {
    if (index >= knockoutCandidates.value.length - 1) return;
    const list = [...knockoutCandidates.value];
    const tmp = list[index + 1];
    list[index + 1] = list[index];
    list[index] = tmp;
    knockoutCandidates.value = list;
  };

  const submitCreate = async () => {
    const id = selectedLeagueId.value;
    if (!id) return;
    const body: Record<string, any> = {
      defaultBestOf: defaultBestOf.value,
    };
    if (ctx.format.value === "KNOCKOUT_ONLY") {
      if (knockoutCandidates.value.length < 2) {
        handlerStore.setError("حداقل ۲ تیم برای ساخت براکت لازم است.");
        return;
      }
      body.seeds = knockoutCandidates.value.map((c: any) => c.leagueTeamId);
    }
    const ok = await bracketStore.createBracket(id, body);
    if (ok) {
      board.refreshData();
    } else {
      await loadBracket();
    }
  };

  const changeRoundBestOf = async (roundNumber: number, bestOf: BestOfValue) => {
    const id = selectedLeagueId.value;
    if (!id) return;
    await bracketStore.updateRoundBestOf(id, roundNumber, bestOf);
  };

  const submitSwap = async (firstKey: string, secondKey: string) => {
    const id = selectedLeagueId.value;
    if (!id) return;
    const first = swappableOptions.value.find((o) => o.key === firstKey);
    const second = swappableOptions.value.find((o) => o.key === secondKey);
    if (!first || !second) {
      handlerStore.setError("هر دو تیم را انتخاب کنید.");
      return;
    }
    if (first.key === second.key) {
      handlerStore.setError("دو تیم انتخاب‌شده نمی‌توانند یکسان باشند.");
      return;
    }
    const ok = await bracketStore.swapSlots(id, {
      first: { seriesId: first.seriesId, slot: first.slot },
      second: { seriesId: second.seriesId, slot: second.slot },
    });
    if (ok) swapDialogOpen.value = false;
  };

  const changeStatus = async (status: "DRAFT" | "PUBLISHED") => {
    const id = selectedLeagueId.value;
    if (!id) return;
    await bracketStore.updateBracketStatus(id, status);
  };

  const confirmDelete = async () => {
    const id = selectedLeagueId.value;
    if (!id) return;
    const ok = await bracketStore.deleteBracket(id);
    deleteDialogOpen.value = false;
    if (ok) {
      seriesDialogOpen.value = false;
      activeSeriesId.value = null;
      await loadBracket();
      board.refreshData();
    }
  };

  const openSeriesGames = async (series: any) => {
    const id = selectedLeagueId.value;
    if (!id) return;
    activeSeriesId.value = series.id;
    seriesDialogOpen.value = true;
    await bracketStore.getSeriesGames(id, series.id);
  };

  const createSeriesGame = async (payload: {
    homeLeagueTeamId: number;
    awayLeagueTeamId: number;
    scheduledDate?: string | null;
    scheduledTime?: string | null;
    rescheduledFromGameId?: number | null;
  }) => {
    const id = selectedLeagueId.value;
    const seriesId = activeSeriesId.value;
    if (!id || !seriesId) return false;
    const created = await gameStore.createGame(id, {
      bracketSeriesId: seriesId,
      homeLeagueTeamId: payload.homeLeagueTeamId,
      awayLeagueTeamId: payload.awayLeagueTeamId,
      scheduledDate: payload.scheduledDate || null,
      scheduledTime: payload.scheduledTime || null,
      ...(payload.rescheduledFromGameId
        ? { rescheduledFromGameId: payload.rescheduledFromGameId }
        : {}),
    });
    if (!created) return false;
    await Promise.all([
      bracketStore.getSeriesGames(id, seriesId),
      bracketStore.getBracket(id),
    ]);
    return true;
  };

  const updateSeriesGameSchedule = async (
    gameId: number,
    payload: { scheduledDate: string | null; scheduledTime: string | null },
  ) => {
    const id = selectedLeagueId.value;
    const seriesId = activeSeriesId.value;
    if (!id || !seriesId) return false;
    const ok = await gameStore.updateGameSchedule(id, gameId, payload);
    if (!ok) return false;
    await bracketStore.getSeriesGames(id, seriesId);
    return true;
  };

  const resetBracketLocal = () => {
    defaultBestOf.value = 1;
    knockoutCandidates.value = [];
    seedsDialogOpen.value = false;
    swapDialogOpen.value = false;
    deleteDialogOpen.value = false;
    seriesDialogOpen.value = false;
    activeSeriesId.value = null;
    bracketStore.resetBracket();
  };

  return {
    defaultBestOf,
    knockoutCandidates,
    seedsDialogOpen,
    swapDialogOpen,
    deleteDialogOpen,
    seriesDialogOpen,
    activeSeriesId,
    activeSeries,
    previewTree,
    liveSeeds,
    swappableOptions,
    canSwapAny,
    loadBracket,
    refreshBracket,
    moveCandidateUp,
    moveCandidateDown,
    submitCreate,
    changeRoundBestOf,
    submitSwap,
    changeStatus,
    confirmDelete,
    openSeriesGames,
    createSeriesGame,
    updateSeriesGameSchedule,
    resetBracketLocal,
  };
}
