import { computed, watch } from "vue";
import type { CompetitionContext } from "./useCompetitionContext";
import type { useGamesList } from "./useGamesList";
import type { useGroupsBoard } from "./useGroupsBoard";
import type { useGameForm } from "./useGameForm";
import type { useGameActions } from "./useGameActions";
import type { useBracket } from "./useBracket";

export function useLeagueSelection(
  ctx: CompetitionContext,
  deps: {
    games: ReturnType<typeof useGamesList>;
    board: ReturnType<typeof useGroupsBoard>;
    gameForm: ReturnType<typeof useGameForm>;
    gameActions: ReturnType<typeof useGameActions>;
    bracket: ReturnType<typeof useBracket>;
  },
) {
  const { games, board, gameForm, gameActions, bracket } = deps;
  const {
    groupStore,
    gameStore,
    leagueStore,
    dropdownStore,
    selectedLeagueId,
    league,
    pageState,
  } = ctx;

  const route = useRoute();
  const router = useRouter();

  let leagueSearchTimeout: ReturnType<typeof setTimeout> | null = null;
  let loadedLeagueId: number | null = null;
  let lastSelectedLabel: string | null = null;
  let hasActiveSearch = false;

  const leagueLabel = (item: any) =>
    `${item.series?.name ?? "—"} — ${item.season?.name ?? "—"} — ${item.ageCategory?.name ?? "—"}`;

  const leagueOptions = computed(() => {
    const list = [...dropdownStore.leaguesResult];
    if (
      league.value &&
      selectedLeagueId.value === league.value.id &&
      !list.some((o: any) => o.value === league.value.id)
    ) {
      list.unshift({
        value: league.value.id,
        label: leagueLabel(league.value),
        status: league.value.status,
      });
    }
    return list;
  });

  const routeLeagueId = computed<number | null>(() => {
    const n = Number(route.query.leagueId);
    return Number.isInteger(n) && n > 0 ? n : null;
  });

  const loadLeagueOptions = (search?: string) => {
    hasActiveSearch = Boolean(search?.trim());
    return dropdownStore.getLeagueDropdown({
      page: 1,
      pageSize: 20,
      ...(search ? { search } : {}),
    });
  };

  const onLeagueSearch = (text: string) => {
    // Vuetify may emit the chosen title right before or after a selection — ignore it.
    const selected = leagueOptions.value.find(
      (o: any) => o.value === selectedLeagueId.value,
    );
    const activeLabel =
      selected?.label ?? (league.value ? leagueLabel(league.value) : null);
    if (
      (activeLabel && text === activeLabel) ||
      (lastSelectedLabel && text === lastSelectedLabel)
    ) {
      return;
    }

    if (leagueSearchTimeout) clearTimeout(leagueSearchTimeout);
    leagueSearchTimeout = setTimeout(() => {
      loadLeagueOptions(text);
    }, 300);
  };

  const onLeagueSelect = (id: number | null) => {
    if (leagueSearchTimeout) {
      clearTimeout(leagueSearchTimeout);
      leagueSearchTimeout = null;
    }

    if (id) {
      const chosen = leagueOptions.value.find((o: any) => o.value === id);
      lastSelectedLabel = chosen?.label ?? null;
      if (hasActiveSearch) {
        loadLeagueOptions();
      }
    } else {
      lastSelectedLabel = null;
      if (hasActiveSearch) {
        loadLeagueOptions();
      }
    }

    const nextQuery: Record<string, string> = {};
    if (id) nextQuery.leagueId = String(id);
    if (ctx.activeView.value) nextQuery.view = ctx.activeView.value;
    router.replace({ query: id ? nextQuery : {} });
  };

  const resetLocal = () => {
    league.value = null;
    groupStore.groupList = [];
    groupStore.groupLeague = null;
    groupStore.groupLock = null;
    groupStore.groupIssues = [];
    groupStore.unassignedCount = 0;
    groupStore.unassignedList = [];
    groupStore.unassignedMeta = null;
    board.resetBoard();
    ctx.mutating.value = false;
    ctx.busyTeamId.value = null;
    gameActions.closeAll();
    gameStore.resetGames();
    dropdownStore.clearLeagueDropdowns();
    games.resetGameFilters();
    games.resetGamePage();
    gameForm.resetGameForm();
    board.openCreate();
    bracket.resetBracketLocal();
  };

  const loadLeague = (id: number | null) => {
    const token = ++ctx.loadToken.value;
    loadedLeagueId = id;
    selectedLeagueId.value = id;
    resetLocal();

    if (!id) {
      pageState.value = "idle";
      return;
    }

    pageState.value = "loading";
    // Groups are only requested when the user may view them.
    Promise.all([
      leagueStore.getLeagueById(id),
      ctx.canGroups.value ? groupStore.getGroups(id) : Promise.resolve(true),
    ]).then(([lg, ok]) => {
      if (token !== ctx.loadToken.value) return;
      if (!lg || !ok) {
        pageState.value = "error";
        return;
      }
      league.value = lg;
      pageState.value = "ready";
      if (
        lg.format === "KNOCKOUT_ONLY" &&
        ctx.activeView.value === "groups" &&
        ctx.canBrackets.value
      ) {
        ctx.activeView.value = "bracket";
      }
      if (ctx.canGroups.value && ctx.isGroupedFormat.value)
        board.loadUnassigned();
      if (ctx.activeView.value === "games") {
        games.loadGames();
        games.loadFilterOptions();
      } else if (ctx.activeView.value === "bracket" && ctx.canBrackets.value) {
        bracket.loadBracket();
      }
    });
  };

  const onRefresh = () => {
    board.refreshData(true);
    if (ctx.activeView.value === "games" && ctx.canGames.value) {
      games.loadGames();
      games.loadFilterOptions();
    } else if (ctx.activeView.value === "bracket" && ctx.canBrackets.value) {
      bracket.refreshBracket();
    }
  };

  const goEditStructure = () => {
    if (!league.value) return;
    navigateTo(`/leagues?editLeagueId=${league.value.id}&tab=format`);
  };

  const init = () => {
    if (!ctx.perms.value.competitionView) return;

    if (ctx.canGames.value && dropdownStore.gameStatuses.length === 0) {
      dropdownStore.getGameStatuses();
    }
    if (dropdownStore.leagueFormats.length === 0) {
      dropdownStore.getLeagueFormats();
    }
    if (dropdownStore.groupRoundTypes.length === 0) {
      dropdownStore.getGroupRoundTypes();
    }

    loadLeagueOptions();
    if (routeLeagueId.value) loadLeague(routeLeagueId.value);
  };

  watch(routeLeagueId, (id) => {
    if (!ctx.perms.value.competitionView) return;
    if (id === loadedLeagueId) return;
    loadLeague(id);
  });

  return {
    leagueOptions,
    loadLeagueOptions,
    onLeagueSearch,
    onLeagueSelect,
    resetLocal,
    loadLeague,
    onRefresh,
    goEditStructure,
    init,
  };
}
