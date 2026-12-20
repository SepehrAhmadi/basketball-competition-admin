<template>
  <div dir="rtl">
    <!-- ── games.view guard ── -->
    <v-row v-if="!canView">
      <v-col cols="12">
        <v-card class="tw:rounded-xl!">
          <v-card-text
            class="tw:flex tw:flex-col tw:items-center tw:justify-center tw:gap-2 tw:py-16!"
          >
            <icon-lock class="tw:text-[35px] tw:text-color-lighter" />
            <div class="tw:text-color-lighter tw:text-[14px]">
              شما دسترسی لازم برای مشاهده این بخش را ندارید.
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- ── Invalid params ── -->
    <div
      v-else-if="!validParams"
      class="tw:flex tw:flex-col tw:items-center tw:justify-center tw:gap-3 tw:py-16!"
    >
      <div class="tw:text-color-lighter tw:text-[14px]">
        شناسه‌ی بازی یا دوره‌ی لیگ نامعتبر است.
      </div>
      <BackBtn />
    </div>

    <!-- ── Loading ── -->
    <div
      v-else-if="scoresheetStore.loading && !scoresheet"
      class="tw:flex tw:justify-center tw:py-16"
    >
      <v-progress-circular indeterminate color="primary" />
    </div>

    <!-- ── Load failed ── -->
    <div
      v-else-if="scoresheetStore.loadError && !scoresheet"
      class="tw:flex tw:flex-col tw:justify-center tw:items-center tw:gap-3 tw:py-16!"
    >
      <div class="tw:flex tw:items-center tw:gap-2">
        <icon-row-chart class="tw:text-color-lighter tw:text-[35px]" />
        <div class="tw:text-color-lighter tw:text-[14px]">
          دریافت اسکورشیت بازی ناموفق بود.
        </div>
      </div>
      <div class="tw:flex tw:items-center tw:gap-2">
        <v-btn
          class="tw:bg-secondary-dark! tw:text-white! tw:rounded-md!"
          :loading="scoresheetStore.loading"
          :disabled="scoresheetStore.loading"
          @click="load()"
        >
          <icon-refresh class="tw:text-[18px]" />
          <span class="tw:mr-1!">تلاش دوباره</span>
        </v-btn>
        <BackBtn />
      </div>
    </div>

    <!-- ── Ready ── -->
    <template v-else-if="scoresheet">
      <ScoresheetHeaderBar
        :scoresheet="scoresheet"
        :mode="mode"
        :can-edit="canEdit"
        :can-live-edit="canLiveEdit"
        :can-save-manual="canSaveManual"
        :mutating="scoresheetStore.mutating"
        :refreshing="scoresheetStore.loading"
        :can-undo="!!latestUndoableEvent"
        :finish-disabled="finishDisabled"
        :finish-tooltip="finishTooltip"
        @update:mode="mode = $event"
        @change-period="onChangePeriod"
        @undo="onUndo"
        @open-finish="finishDialogOpen = true"
        @save-manual="manualTableRef?.submit()"
        @refresh="load()"
      />

      <!-- Active locks & issues -->
      <div class="tw:space-y-1.5 tw:mb-2!">
        <v-alert
          v-if="mode === 'live' && scoresheet.liveLock"
          type="info"
          variant="tonal"
          density="compact"
          class="tw:text-[12px]!"
        >
          {{ scoresheet.liveLock.message }}
        </v-alert>
        <v-alert
          v-if="
            mode === 'manual' &&
            scoresheet.statsLock &&
            scoresheet.game.status !== 'LIVE'
          "
          type="info"
          variant="tonal"
          density="compact"
          class="tw:text-[12px]!"
        >
          {{ scoresheet.statsLock.message }}
        </v-alert>
        <v-alert
          v-for="(issue, idx) in scoresheet.issues ?? []"
          :key="`${issue.code}-${idx}`"
          type="warning"
          variant="tonal"
          density="compact"
          class="tw:text-[12px]!"
        >
          {{ issue.message }}
        </v-alert>
      </div>

      <!-- Live 3-column cockpit -->
      <v-row v-if="mode === 'live'" density="compact">
        <v-col cols="12" lg="4">
          <div class="tw:lg:h-[calc(100vh-225px)] tw:lg:min-h-[480px]">
            <ScoresheetTeamPanel
              side="home"
              :team="scoresheet.game.homeTeam"
              :roster="scoresheet.rosters.home"
              :selected-member-id="selectedMemberId"
              :swap-out-member-id="
                swapState?.side === 'home' ? swapState.outMemberId : null
              "
              :editable="canLiveEdit"
              :mutating="scoresheetStore.mutating"
              @select="selectedMemberId = $event"
              @start-swap="startSwap('home', $event)"
              @cancel-swap="swapState = null"
              @complete-swap="completeSwap('home', $event)"
              @open-starters="openStarters('home')"
            />
          </div>
        </v-col>

        <v-col cols="12" lg="4">
          <div class="tw:lg:h-[calc(100vh-225px)] tw:lg:min-h-[480px]">
            <ScoresheetActionPad
              :selected-player="selectedPlayerInfo"
              :event-types="dropdownStore.gameEventTypes ?? []"
              :recent-events="scoresheet.recentEvents ?? []"
              :editable="canLiveEdit"
              :mutating="scoresheetStore.mutating"
              :reloading-events="eventTypesLoading"
              @record="onRecordEvent"
              @delete-event="onDeleteEvent"
              @reload-events="loadEventTypes"
            />
          </div>
        </v-col>

        <v-col cols="12" lg="4">
          <div class="tw:lg:h-[calc(100vh-225px)] tw:lg:min-h-[480px]">
            <ScoresheetTeamPanel
              side="away"
              :team="scoresheet.game.awayTeam"
              :roster="scoresheet.rosters.away"
              :selected-member-id="selectedMemberId"
              :swap-out-member-id="
                swapState?.side === 'away' ? swapState.outMemberId : null
              "
              :editable="canLiveEdit"
              :mutating="scoresheetStore.mutating"
              @select="selectedMemberId = $event"
              @start-swap="startSwap('away', $event)"
              @cancel-swap="swapState = null"
              @complete-swap="completeSwap('away', $event)"
              @open-starters="openStarters('away')"
            />
          </div>
        </v-col>
      </v-row>

      <!-- Manual post-game box-score table (or read-only live box score) -->
      <ScoresheetManualTable
        v-else
        ref="manualTableRef"
        :scoresheet="scoresheet"
        :can-edit="canEdit"
        :mutating="scoresheetStore.mutating"
        @save="onSaveManualStats"
        @invalid="handlerStore.setError($event)"
        @back-to-live="mode = 'live'"
      />

      <!-- Dialogs -->
      <StartersDialog
        v-model="startersDialogOpen"
        :team-name="startersTargetTeamName"
        :roster="startersTargetRoster"
        :loading="scoresheetStore.mutating"
        @submit="onSubmitStarters"
      />

      <FinishGameDialog
        v-model="finishDialogOpen"
        :game="scoresheet.game"
        :has-lineup-warning="hasLineupIncomplete"
        :loading="scoresheetStore.mutating"
        @confirm="onConfirmFinish"
      />
    </template>
  </div>
</template>

<script setup lang="ts">
import { useScoresheetStore } from "~/store/scoresheet";
import { useDropdownStore } from "~/store/dropdown";
import { useHandlerStore } from "~/store/handler";
import ScoresheetHeaderBar from "~/components/competition/scoresheet/ScoresheetHeaderBar.vue";
import ScoresheetTeamPanel from "~/components/competition/scoresheet/ScoresheetTeamPanel.vue";
import ScoresheetActionPad from "~/components/competition/scoresheet/ScoresheetActionPad.vue";
import ScoresheetManualTable from "~/components/competition/scoresheet/ScoresheetManualTable.vue";
import StartersDialog from "~/components/competition/scoresheet/dialogs/StartersDialog.vue";
import FinishGameDialog from "~/components/competition/scoresheet/dialogs/FinishGameDialog.vue";

const route = useRoute();
const { $socket } = useNuxtApp();
const scoresheetStore = useScoresheetStore();
const dropdownStore = useDropdownStore();
const handlerStore = useHandlerStore();
const { hasPermission } = usePermission();
const { setPageTitle } = usePageTitle();

const canView = computed(() => hasPermission("games.view"));
const canEdit = computed(() => hasPermission("games.result"));

const gameId = computed(() => Number(route.params.gameId));
const editionId = computed(() => Number(route.query.editionId));
const validParams = computed(
  () =>
    Number.isInteger(gameId.value) &&
    gameId.value > 0 &&
    Number.isInteger(editionId.value) &&
    editionId.value > 0,
);

const scoresheet = computed(() => scoresheetStore.scoresheet);

const mode = ref<"live" | "manual">("live");
const initializedModeForGame = ref<number | null>(null);
const selectedMemberId = ref<number | null>(null);
const swapState = ref<{ side: "home" | "away"; outMemberId: number } | null>(
  null,
);
const startersDialogOpen = ref(false);
const startersSide = ref<"home" | "away">("home");
const finishDialogOpen = ref(false);
const eventTypesLoading = ref(false);
const manualTableRef = ref<{ submit: () => void } | null>(null);

watchEffect(() => {
  setPageTitle("اسکورشیت");
});

const canLiveEdit = computed(
  () => canEdit.value && scoresheet.value?.liveLock === null,
);

// Auto-collapse the side bar once, when live recording becomes possible.
const collapseSidebarRequest = useState<number>("sidebar-collapse-request", () => 0);
const autoCollapsedForGame = ref<number | null>(null);
watch(
  [canLiveEdit, () => scoresheet.value?.game?.id, () => scoresheet.value?.game?.status],
  ([can, gameId]) => {
    if (
      can &&
      gameId &&
      scoresheet.value?.game?.status === "LIVE" &&
      autoCollapsedForGame.value !== gameId
    ) {
      autoCollapsedForGame.value = gameId as number;
      collapseSidebarRequest.value++;
    }
  },
  { immediate: true },
);

const canSaveManual = computed(
  () =>
    mode.value === "manual" &&
    canEdit.value &&
    scoresheet.value?.game?.status !== "LIVE" &&
    !scoresheet.value?.statsLock,
);

const latestUndoableEvent = computed(() =>
  (scoresheet.value?.recentEvents ?? []).find(
    (ev: any) => ev.eventType !== "SUB_IN" && ev.eventType !== "SUB_OUT",
  ),
);

const isTied = computed(() => {
  const g = scoresheet.value?.game;
  if (!g) return true;
  return (g.homeScore ?? 0) === (g.awayScore ?? 0);
});

const finishDisabled = computed(
  () => !canLiveEdit.value || isTied.value,
);

const finishTooltip = computed(() => {
  if (scoresheet.value?.liveLock) return scoresheet.value.liveLock.message;
  if (isTied.value) return "در بسکتبال نتیجه‌ی مساوی ثبت نمی‌شود؛ وقت اضافه را ثبت کنید.";
  return "";
});

const hasLineupIncomplete = computed(() =>
  (scoresheet.value?.issues ?? []).some(
    (i: any) => i.code === "LINEUP_INCOMPLETE",
  ),
);

const selectedPlayerInfo = computed(() => {
  if (!scoresheet.value || selectedMemberId.value === null) return null;
  const homeMatch = (scoresheet.value.rosters?.home ?? []).find(
    (p: any) => p.leagueTeamMemberId === selectedMemberId.value,
  );
  if (homeMatch) {
    return {
      ...homeMatch,
      teamName: scoresheet.value.game.homeTeam.team.name,
    };
  }
  const awayMatch = (scoresheet.value.rosters?.away ?? []).find(
    (p: any) => p.leagueTeamMemberId === selectedMemberId.value,
  );
  if (awayMatch) {
    return {
      ...awayMatch,
      teamName: scoresheet.value.game.awayTeam.team.name,
    };
  }
  return null;
});

const startersTargetTeamName = computed(() => {
  const g = scoresheet.value?.game;
  if (!g) return "";
  return startersSide.value === "home"
    ? g.homeTeam.team.name
    : g.awayTeam.team.name;
});

const startersTargetRoster = computed(() => {
  if (!scoresheet.value) return [];
  return startersSide.value === "home"
    ? scoresheet.value.rosters.home
    : scoresheet.value.rosters.away;
});

const syncSelection = (s: any) => {
  if (!s) return;
  if (initializedModeForGame.value !== s.game.id) {
    mode.value = s.game.status === "LIVE" ? "live" : "manual";
    initializedModeForGame.value = s.game.id;
  }
  const all = [...(s.rosters?.home ?? []), ...(s.rosters?.away ?? [])];
  if (
    selectedMemberId.value === null ||
    !all.some((p: any) => p.leagueTeamMemberId === selectedMemberId.value)
  ) {
    const firstOnCourt =
      s.onCourt?.home?.[0] ??
      s.onCourt?.away?.[0] ??
      s.rosters?.home?.[0] ??
      s.rosters?.away?.[0];
    selectedMemberId.value = firstOnCourt?.leagueTeamMemberId ?? null;
  }
};

const load = async (options?: { silent?: boolean }) => {
  const silent = options?.silent ?? false;
  if (!canView.value || !validParams.value) return;
  if (!silent && scoresheetStore.loading) return;
  const ok = await scoresheetStore.getScoresheet(
    editionId.value,
    gameId.value,
    { silent },
  );
  if (ok) syncSelection(scoresheetStore.scoresheet);
};

// Re-sync silently after network or socket reconnect to recover any missed updates
let sawSocketDisconnect = false;

const resyncAfterReconnect = () => {
  if (!canView.value || !validParams.value || scoresheetStore.mutating) return;
  void load({ silent: Boolean(scoresheet.value) });
};

const onWindowOnline = () => {
  resyncAfterReconnect();
};

const onSocketDisconnect = () => {
  sawSocketDisconnect = true;
};

const onSocketConnect = () => {
  if (sawSocketDisconnect || !scoresheet.value || scoresheetStore.loadError) {
    sawSocketDisconnect = false;
    resyncAfterReconnect();
  }
};

const onChangePeriod = (period: number) => {
  scoresheetStore.updatePeriod(editionId.value, gameId.value, period);
};

const onRecordEvent = (eventType: string) => {
  if (selectedMemberId.value === null) return;
  scoresheetStore.recordEvent(editionId.value, gameId.value, {
    leagueTeamMemberId: selectedMemberId.value,
    eventType,
  });
};

const onDeleteEvent = (eventId: number) => {
  scoresheetStore.deleteEvent(editionId.value, gameId.value, eventId);
};

const onUndo = () => {
  if (!latestUndoableEvent.value) return;
  scoresheetStore.deleteEvent(
    editionId.value,
    gameId.value,
    latestUndoableEvent.value.id,
  );
};

const startSwap = (side: "home" | "away", outMemberId: number) => {
  swapState.value = { side, outMemberId };
};

const completeSwap = async (side: "home" | "away", inMemberId: number) => {
  if (!scoresheet.value) return;
  const leagueTeamId =
    side === "home"
      ? scoresheet.value.game.homeTeam.leagueTeamId
      : scoresheet.value.game.awayTeam.leagueTeamId;
  const outMemberId =
    swapState.value?.side === side ? swapState.value.outMemberId : null;

  const ok = await scoresheetStore.updateLineup(editionId.value, gameId.value, {
    mode: "SUBSTITUTE",
    leagueTeamId,
    outMemberId,
    inMemberId,
  });
  if (ok) {
    swapState.value = null;
    selectedMemberId.value = inMemberId;
  }
};

const openStarters = (side: "home" | "away") => {
  startersSide.value = side;
  startersDialogOpen.value = true;
};

const onSubmitStarters = async (memberIds: number[]) => {
  if (!scoresheet.value) return;
  const leagueTeamId =
    startersSide.value === "home"
      ? scoresheet.value.game.homeTeam.leagueTeamId
      : scoresheet.value.game.awayTeam.leagueTeamId;
  const ok = await scoresheetStore.updateLineup(editionId.value, gameId.value, {
    mode: "SET_STARTERS",
    leagueTeamId,
    memberIds,
  });
  if (ok) {
    startersDialogOpen.value = false;
    selectedMemberId.value = memberIds[0] ?? selectedMemberId.value;
  }
};

const onConfirmFinish = async (resultNote: string | null) => {
  const ok = await scoresheetStore.finishGame(editionId.value, gameId.value, {
    resultNote,
  });
  if (ok) {
    finishDialogOpen.value = false;
    mode.value = "manual";
  }
};

const onSaveManualStats = (stats: any[]) => {
  scoresheetStore.saveManualStats(editionId.value, gameId.value, { stats });
};

watch(
  () => [route.params.gameId, route.query.editionId],
  () => {
    initializedModeForGame.value = null;
    selectedMemberId.value = null;
    swapState.value = null;
    load();
  },
);

const loadEventTypes = async () => {
  if (eventTypesLoading.value) return;
  if (typeof dropdownStore.getGameEventTypes === "function") {
    eventTypesLoading.value = true;
    try {
      await dropdownStore.getGameEventTypes();
    } finally {
      eventTypesLoading.value = false;
    }
  }
};

onMounted(() => {
  if (!dropdownStore.gameEventTypes?.length) {
    loadEventTypes();
  }
  load();

  window.addEventListener("online", onWindowOnline);
  if ($socket) {
    $socket.on("disconnect", onSocketDisconnect);
    $socket.on("connect", onSocketConnect);
  }
});

onUnmounted(() => {
  window.removeEventListener("online", onWindowOnline);
  if ($socket) {
    $socket.off("disconnect", onSocketDisconnect);
    $socket.off("connect", onSocketConnect);
  }
  scoresheetStore.resetScoresheet();
});
</script>
