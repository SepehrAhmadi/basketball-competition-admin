<template>
  <div dir="rtl">
    <!-- ── reports.view guard ── -->
    <v-row v-if="!hasPermission('reports.view')">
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

    <v-row v-else>
      <v-col>
        <ReportsFilterBar v-model="scope" show-dates @change="fetchReport" />

        <!-- Loading -->
        <div
          v-if="competitionsLoading"
          class="tw:flex tw:justify-center tw:py-16"
        >
          <v-progress-circular indeterminate color="primary" />
        </div>

        <template v-else-if="competitionsReport">
          <!-- Two minimal summary cards matching competition/index.vue -->
          <v-row>
            <v-col cols="12" xl="6">
              <v-card class="tw:rounded-xl! tw:h-full!">
                <v-card-text>
                  <div
                    class="tw:flex tw:items-center tw:justify-between tw:gap-2 tw:mb-4!"
                  >
                    <div
                      class="tw:flex tw:items-center tw:gap-1 tw:text-secondary-dark tw:dark:text-white"
                    >
                      <icon-cup class="tw:text-[23px]" />
                      <div class="tw:text-[15px]! tw:font-bold!">
                        وضعیت برگزاری بازی‌ها
                      </div>
                    </div>
                    <v-chip size="x-small" variant="tonal">
                      تکمیل:
                      {{
                        competitionsReport.gamesSummary.completionPct !== null
                          ? `${competitionsReport.gamesSummary.completionPct}%`
                          : "—"
                      }}
                    </v-chip>
                  </div>

                  <v-row density="compact">
                    <v-col
                      v-for="item in gameSummaryTiles"
                      :key="item.key"
                      cols="6"
                      sm="4"
                    >
                      <div
                        class="tw:h-full! tw:p-3.5! tw:bg-gray-50 tw:dark:bg-gray-800 tw:border tw:border-gray-200 tw:dark:border-gray-600 tw:rounded-md tw:flex tw:justify-center tw:items-center! tw:gap-2"
                      >
                        <component
                          :is="item.icon"
                          class="tw:text-[19px] tw:text-gray-500 tw:dark:text-gray-300 tw:shrink-0"
                        />
                        <div class="tw:flex tw:items-center tw:gap-1.5">
                          <div
                            class="tw:text-gray-600 tw:dark:text-gray-300 tw:text-[11px]!"
                          >
                            {{ item.label }}:
                          </div>
                          <div
                            class="tw:text-gray-800 tw:dark:text-gray-100 tw:text-[15px]! tw:font-bold! tw:tabular-nums"
                          >
                            {{ item.value }}
                          </div>
                        </div>
                      </div>
                    </v-col>
                  </v-row>
                </v-card-text>
              </v-card>
            </v-col>

            <v-col cols="12" xl="6">
              <v-card class="tw:rounded-xl! tw:h-full!">
                <v-card-text>
                  <div
                    class="tw:flex tw:items-center tw:gap-1 tw:text-secondary-dark tw:dark:text-white tw:mb-4!"
                  >
                    <icon-chart class="tw:text-[23px]" />
                    <div class="tw:text-[15px]! tw:font-bold!">
                      میانگین امتیازدهی و دقت شوت‌زنی
                    </div>
                  </div>

                  <v-row density="compact">
                    <v-col
                      v-for="item in scoringSummaryTiles"
                      :key="item.key"
                      cols="6"
                      sm="4"
                    >
                      <div
                        class="tw:h-full! tw:p-3.5! tw:bg-gray-50 tw:dark:bg-gray-800 tw:border tw:border-gray-200 tw:dark:border-gray-600 tw:rounded-md tw:flex tw:justify-center tw:items-center! tw:gap-2"
                      >
                        <div class="tw:flex tw:items-center tw:gap-1.5">
                          <div
                            class="tw:text-gray-600 tw:dark:text-gray-300 tw:text-[11px]!"
                          >
                            {{ item.label }}:
                          </div>
                          <div
                            class="tw:text-gray-800 tw:dark:text-gray-100 tw:text-[15px]! tw:font-bold! tw:tabular-nums"
                          >
                            {{ item.value }}
                          </div>
                        </div>
                      </div>
                    </v-col>
                  </v-row>
                </v-card-text>
              </v-card>
            </v-col>
          </v-row>

          <!-- Minimal segmented view switch inside white card -->
          <v-row>
            <v-col cols="12">
              <v-card
                class="tw:rounded-xl! tw:bg-white! tw:dark:bg-primary-dark! tw:mb-3!"
              >
                <v-card-text class="tw:p-3! tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-2">
                  <div
                    class="tw:inline-flex tw:h-10! tw:items-stretch tw:overflow-hidden tw:rounded-lg tw:border tw:border-gray-300 tw:dark:border-gray-600"
                  >
                    <v-btn
                      variant="text"
                      rounded="0"
                      class="tw:h-full! tw:px-4!"
                      :class="
                        activeSection === 'editions'
                          ? 'tw:bg-secondary-dark! tw:text-white!'
                          : ''
                      "
                      @click="activeSection = 'editions'"
                    >
                      <icon-layer class="tw:text-[16px]" />
                      <span class="tw:text-[12px] tw:ms-1!">
                        دوره‌های لیگ ({{ competitionsReport.editions.length }})
                      </span>
                    </v-btn>
                    <v-btn
                      variant="text"
                      rounded="0"
                      class="tw:h-full! tw:px-4! tw:border-s! tw:border-gray-300! tw:dark:border-gray-600!"
                      :class="
                        activeSection === 'player-records'
                          ? 'tw:bg-secondary-dark! tw:text-white!'
                          : ''
                      "
                      @click="activeSection = 'player-records'"
                    >
                      <icon-user class="tw:text-[16px]" />
                      <span class="tw:text-[12px] tw:ms-1!">
                        رکوردهای فردی ({{ playerRecords.length }})
                      </span>
                    </v-btn>
                    <v-btn
                      variant="text"
                      rounded="0"
                      class="tw:h-full! tw:px-4! tw:border-s! tw:border-gray-300! tw:dark:border-gray-600!"
                      :class="
                        activeSection === 'game-records'
                          ? 'tw:bg-secondary-dark! tw:text-white!'
                          : ''
                      "
                      @click="activeSection = 'game-records'"
                    >
                      <icon-cup class="tw:text-[16px]" />
                      <span class="tw:text-[12px] tw:ms-1!">
                        رکوردهای مسابقاتی ({{ gameRecords.length }})
                      </span>
                    </v-btn>
                  </div>
                </v-card-text>
              </v-card>

              <!-- 1. Editions table -->
              <GeneralDataTable
                v-if="activeSection === 'editions'"
                v-model:page="editionsPage"
                v-model:items-per-page="editionsPageSize"
                :items="pagedEditions"
                :headers="editionsHeaders"
                :items-length="competitionsReport.editions.length"
                :loading="competitionsLoading"
              >
                <template #item="{ item, index }">
                  <tr>
                    <td>
                      <div class="tw:flex tw:justify-center tw:tabular-nums">
                        {{ (editionsPage - 1) * editionsPageSize + index + 1 }}
                      </div>
                    </td>
                    <td>
                      <div class="tw:flex tw:justify-center tw:text-nowrap!">
                        {{ item.series.name }}
                      </div>
                    </td>
                    <td>
                      <div class="tw:flex tw:justify-center tw:text-nowrap! tw:text-[12px]">
                        {{ item.season.name }}
                      </div>
                    </td>
                    <td>
                      <div class="tw:flex tw:justify-center tw:text-nowrap!">
                        <v-chip size="x-small" variant="tonal">
                          {{ item.ageCategory.name }}
                        </v-chip>
                      </div>
                    </td>
                    <td>
                      <div class="tw:flex tw:justify-center">
                        <v-chip
                          size="x-small"
                          variant="tonal"
                          :color="leagueStatusColor(item.status)"
                        >
                          {{ leagueStatusLabel(item.status) }}
                        </v-chip>
                      </div>
                    </td>
                    <td>
                      <div class="tw:flex tw:justify-center tw:tabular-nums">
                        {{ item.teamsCount }}
                      </div>
                    </td>
                    <td>
                      <div class="tw:flex tw:justify-center tw:font-bold tw:tabular-nums">
                        {{ item.totalGames }}
                      </div>
                    </td>
                    <td>
                      <div class="tw:flex tw:justify-center tw:tabular-nums">
                        {{ item.scheduledGames }}
                      </div>
                    </td>
                    <td>
                      <div class="tw:flex tw:justify-center tw:tabular-nums">
                        {{ item.liveGames }}
                      </div>
                    </td>
                    <td>
                      <div class="tw:flex tw:justify-center tw:tabular-nums">
                        {{ item.finishedGames }}
                      </div>
                    </td>
                    <td>
                      <div class="tw:flex tw:justify-center tw:tabular-nums">
                        {{ item.forfeitGames }}
                      </div>
                    </td>
                    <td>
                      <div class="tw:flex tw:justify-center tw:tabular-nums">
                        {{ item.canceledGames }}
                      </div>
                    </td>
                  </tr>
                </template>
              </GeneralDataTable>

              <!-- 2. Player single-game records table -->
              <GeneralDataTable
                v-else-if="activeSection === 'player-records'"
                v-model:page="playerRecPage"
                v-model:items-per-page="playerRecPageSize"
                :items="pagedPlayerRecords"
                :headers="playerRecordsHeaders"
                :items-length="playerRecords.length"
                :loading="competitionsLoading"
              >
                <template #item="{ item, index }">
                  <tr>
                    <td>
                      <div class="tw:flex tw:justify-center tw:tabular-nums">
                        {{ (playerRecPage - 1) * playerRecPageSize + index + 1 }}
                      </div>
                    </td>
                    <td>
                      <div class="tw:flex tw:justify-center tw:text-nowrap! tw:text-[12px]">
                        {{ item.title }}
                      </div>
                    </td>
                    <td>
                      <div class="tw:flex tw:justify-center tw:text-nowrap!">
                        {{ item.item.fullName }}
                      </div>
                    </td>
                    <td>
                      <div class="tw:flex tw:justify-center tw:text-nowrap! tw:text-[12px]">
                        {{ item.item.team.name }}
                      </div>
                    </td>
                    <td>
                      <div class="tw:flex tw:justify-center tw:font-bold tw:tabular-nums">
                        {{ item.item.value }}
                      </div>
                    </td>
                    <td>
                      <div class="tw:flex tw:justify-center tw:text-nowrap! tw:text-[12px]">
                        مقابل {{ item.item.opponent.name }}
                      </div>
                    </td>
                    <td>
                      <div class="tw:flex tw:justify-center tw:text-nowrap! tw:text-[12px]">
                        {{ item.item.league.seriesName }} · {{ item.item.league.season.name }}
                      </div>
                    </td>
                    <td v-if="hasPermission('games.view')">
                      <div class="tw:flex tw:justify-center tw:items-center">
                        <v-tooltip location="top">
                          <template #activator="{ props }">
                            <v-btn
                              v-bind="props"
                              size="x-small"
                              variant="plain"
                              rounded="pill"
                              @click="goToGame(item.item.gameId, item.item.leagueEditionId)"
                            >
                              <icon-view
                                class="tw:text-color-lighter tw:text-[21px]"
                              />
                            </v-btn>
                          </template>
                          <span class="tw:text-xs tw:p-2">مشاهده اسکورشیت</span>
                        </v-tooltip>
                      </div>
                    </td>
                  </tr>
                </template>
              </GeneralDataTable>

              <!-- 3. Match records table -->
              <GeneralDataTable
                v-else
                v-model:page="gameRecPage"
                v-model:items-per-page="gameRecPageSize"
                :items="pagedGameRecords"
                :headers="gameRecordsHeaders"
                :items-length="gameRecords.length"
                :loading="competitionsLoading"
              >
                <template #item="{ item, index }">
                  <tr>
                    <td>
                      <div class="tw:flex tw:justify-center tw:tabular-nums">
                        {{ (gameRecPage - 1) * gameRecPageSize + index + 1 }}
                      </div>
                    </td>
                    <td>
                      <div class="tw:flex tw:justify-center tw:text-nowrap! tw:text-[12px]">
                        {{ item.title }}
                      </div>
                    </td>
                    <td>
                      <div class="tw:flex tw:justify-center tw:text-nowrap!">
                        {{ item.teamsLabel }}
                      </div>
                    </td>
                    <td>
                      <div
                        dir="ltr"
                        class="tw:flex tw:justify-center tw:font-bold tw:tabular-nums tw:text-nowrap!"
                      >
                        {{ item.scoreLabel }}
                      </div>
                    </td>
                    <td>
                      <div class="tw:flex tw:justify-center">
                        <v-chip size="x-small" variant="tonal">
                          {{ item.badge }}
                        </v-chip>
                      </div>
                    </td>
                    <td>
                      <div class="tw:flex tw:justify-center tw:text-nowrap! tw:text-[12px]">
                        {{ item.league.seriesName }} · {{ item.scheduledDate ?? "—" }}
                      </div>
                    </td>
                    <td v-if="hasPermission('games.view')">
                      <div class="tw:flex tw:justify-center tw:items-center">
                        <v-tooltip location="top">
                          <template #activator="{ props }">
                            <v-btn
                              v-bind="props"
                              size="x-small"
                              variant="plain"
                              rounded="pill"
                              @click="goToGame(item.gameId, item.leagueEditionId)"
                            >
                              <icon-view
                                class="tw:text-color-lighter tw:text-[21px]"
                              />
                            </v-btn>
                          </template>
                          <span class="tw:text-xs tw:p-2">مشاهده اسکورشیت</span>
                        </v-tooltip>
                      </div>
                    </td>
                  </tr>
                </template>
              </GeneralDataTable>
            </v-col>
          </v-row>
        </template>
      </v-col>
    </v-row>
  </div>
</template>

<script setup lang="ts">
import { useReportsStore } from "~/store/reports";
import type {
  AdminScopeFilter,
  SingleGamePlayerRecord,
} from "~/store/reports/state";
import { leagueStatusColor, leagueStatusLabel } from "~/utils/league/status";
import iconCup from "~/components/icon/cup.vue";
import iconDate from "~/components/icon/date.vue";
import iconChart from "~/components/icon/chart.vue";
import iconCheckCircle from "~/components/icon/checkCircle.vue";
import iconDanger from "~/components/icon/danger.vue";
import iconCloseCircle from "~/components/icon/closeCircle.vue";

const router = useRouter();
const reportsStore = useReportsStore();
const { competitionsReport, competitionsLoading } = storeToRefs(reportsStore);
const { hasPermission } = usePermission();
const { setPageTitle } = usePageTitle();

watchEffect(() => {
  setPageTitle("گزارش مسابقات و لیگ‌ها");
});

const scope = ref<AdminScopeFilter>({
  seasonId: null,
  ageCategoryId: null,
  seriesId: null,
  editionId: null,
  dateFrom: null,
  dateTo: null,
});

const activeSection = ref<"editions" | "player-records" | "game-records">(
  "editions",
);
const editionsPage = ref(1);
const editionsPageSize = ref(10);
const playerRecPage = ref(1);
const playerRecPageSize = ref(10);
const gameRecPage = ref(1);
const gameRecPageSize = ref(10);

const formatPct = (val: number | null) => (val === null ? "—" : `${val}%`);

const gameSummaryTiles = computed(() => {
  const g = competitionsReport.value?.gamesSummary;
  if (!g) return [];
  return [
    { key: "total", label: "کل بازی‌ها", value: g.total, icon: iconCup },
    { key: "scheduled", label: "پیش‌رو", value: g.scheduled, icon: iconDate },
    { key: "live", label: "زنده", value: g.live, icon: iconChart },
    { key: "normal", label: "تمام‌شده عادی", value: g.finishedNormal, icon: iconCheckCircle },
    { key: "forfeit", label: "فورفیت", value: g.finishedForfeit, icon: iconDanger },
    { key: "canceled", label: "کنسل‌شده", value: g.canceled, icon: iconCloseCircle },
  ];
});

const scoringSummaryTiles = computed(() => {
  const s = competitionsReport.value?.scoringSummary;
  if (!s) return [];
  return [
    { key: "totalPts", label: "کل امتیازات", value: s.totalPointsScored },
    { key: "avgPts", label: "میانگین امتیاز بازی", value: s.avgTotalPointsPerGame },
    { key: "margin", label: "میانگین اختلاف", value: s.avgWinningMargin },
    { key: "fg", label: "میانگین FG%", value: formatPct(s.avgFgPct) },
    { key: "fg3", label: "میانگین 3P%", value: formatPct(s.avgFg3Pct) },
    { key: "ft", label: "میانگین FT%", value: formatPct(s.avgFtPct) },
  ];
});

const playerRecords = computed(() => {
  const h = competitionsReport.value?.records.playerHighs;
  if (!h) return [];
  const entries: Array<{
    key: string;
    title: string;
    item: SingleGamePlayerRecord | null;
  }> = [
    { key: "pts", title: "بیشترین امتیاز", item: h.mostPoints },
    { key: "eff", title: "بیشترین کارایی", item: h.highestEfficiency },
    { key: "reb", title: "بیشترین ریباند", item: h.mostRebounds },
    { key: "ast", title: "بیشترین پاس گل", item: h.mostAssists },
    { key: "stl", title: "بیشترین توپ‌ربایی", item: h.mostSteals },
    { key: "blk", title: "بیشترین بلاک", item: h.mostBlocks },
    { key: "3pm", title: "بیشترین ۳ امتیازی", item: h.mostThreePointers },
  ];
  return entries.filter(
    (e): e is { key: string; title: string; item: SingleGamePlayerRecord } =>
      e.item !== null,
  );
});

const gameRecords = computed(() => {
  const h = competitionsReport.value?.records.gameHighs;
  if (!h) return [];
  const entries: Array<{
    key: string;
    title: string;
    badge: string;
    teamsLabel: string;
    scoreLabel: string;
    gameId: number;
    leagueEditionId: number;
    scheduledDate: string | null;
    league: {
      seriesId: number;
      seriesName: string;
      ageCategory: { id: number; name: string };
      season: { id: number; name: string };
    };
  }> = [];

  if (h.highestScoringGame) {
    const g = h.highestScoringGame;
    entries.push({
      key: "high",
      title: "پرگل‌ترین بازی",
      badge: `مجموع ${g.totalPoints} امتیاز`,
      teamsLabel: `${g.homeTeam.name} - ${g.awayTeam.name}`,
      scoreLabel: `${g.homeScore} - ${g.awayScore}`,
      gameId: g.gameId,
      leagueEditionId: g.leagueEditionId,
      scheduledDate: g.scheduledDate,
      league: g.league,
    });
  }
  if (h.closestGame) {
    const g = h.closestGame;
    entries.push({
      key: "close",
      title: "نزدیک‌ترین بازی",
      badge: `اختلاف ${g.margin}`,
      teamsLabel: `${g.homeTeam.name} - ${g.awayTeam.name}`,
      scoreLabel: `${g.homeScore} - ${g.awayScore}`,
      gameId: g.gameId,
      leagueEditionId: g.leagueEditionId,
      scheduledDate: g.scheduledDate,
      league: g.league,
    });
  }
  if (h.largestMarginGame) {
    const g = h.largestMarginGame;
    entries.push({
      key: "margin",
      title: "بیشترین اختلاف امتیاز",
      badge: `اختلاف ${g.margin}`,
      teamsLabel: `${g.homeTeam.name} - ${g.awayTeam.name}`,
      scoreLabel: `${g.homeScore} - ${g.awayScore}`,
      gameId: g.gameId,
      leagueEditionId: g.leagueEditionId,
      scheduledDate: g.scheduledDate,
      league: g.league,
    });
  }
  if (h.mostTeamRebounds) {
    const t = h.mostTeamRebounds;
    entries.push({
      key: "teamReb",
      title: "بیشترین ریباند تیمی",
      badge: `مجموع ${t.value} ریباند`,
      teamsLabel: `${t.team.name} مقابل ${t.opponent.name}`,
      scoreLabel: `${t.teamScore ?? "—"} - ${t.opponentScore ?? "—"}`,
      gameId: t.gameId,
      leagueEditionId: t.leagueEditionId,
      scheduledDate: t.scheduledDate,
      league: t.league,
    });
  }

  return entries;
});

const pagedEditions = computed(() => {
  const list = competitionsReport.value?.editions ?? [];
  const start = (editionsPage.value - 1) * editionsPageSize.value;
  return list.slice(start, start + editionsPageSize.value);
});

const pagedPlayerRecords = computed(() => {
  const start = (playerRecPage.value - 1) * playerRecPageSize.value;
  return playerRecords.value.slice(start, start + playerRecPageSize.value);
});

const pagedGameRecords = computed(() => {
  const start = (gameRecPage.value - 1) * gameRecPageSize.value;
  return gameRecords.value.slice(start, start + gameRecPageSize.value);
});

const editionsHeaders = [
  { title: "ردیف", key: "row", align: "center", sortable: false },
  { title: "لیگ", key: "series", align: "center", sortable: false },
  { title: "فصل", key: "season", align: "center", sortable: false },
  { title: "رده سنی", key: "age", align: "center", sortable: false },
  { title: "وضعیت", key: "status", align: "center", sortable: false },
  { title: "تیم‌ها", key: "teams", align: "center", sortable: false },
  { title: "کل بازی", key: "total", align: "center", sortable: false },
  { title: "پیش‌رو", key: "scheduled", align: "center", sortable: false },
  { title: "زنده", key: "live", align: "center", sortable: false },
  { title: "تمام‌شده", key: "finished", align: "center", sortable: false },
  { title: "فورفیت", key: "forfeit", align: "center", sortable: false },
  { title: "کنسل", key: "canceled", align: "center", sortable: false },
];

const playerRecordsHeaders = computed(() => {
  const cols = [
    { title: "ردیف", key: "row", align: "center", sortable: false },
    { title: "عنوان", key: "title", align: "center", sortable: false },
    { title: "بازیکن", key: "player", align: "center", sortable: false },
    { title: "تیم", key: "team", align: "center", sortable: false },
    { title: "مقدار", key: "value", align: "center", sortable: false },
    { title: "حریف", key: "opponent", align: "center", sortable: false },
    { title: "مسابقه", key: "league", align: "center", sortable: false },
  ];
  if (hasPermission("games.view")) {
    cols.push({ title: "عملیات", key: "actions", align: "center", sortable: false });
  }
  return cols;
});

const gameRecordsHeaders = computed(() => {
  const cols = [
    { title: "ردیف", key: "row", align: "center", sortable: false },
    { title: "عنوان", key: "title", align: "center", sortable: false },
    { title: "تیم‌ها", key: "teams", align: "center", sortable: false },
    { title: "نتیجه", key: "score", align: "center", sortable: false },
    { title: "شاخص", key: "badge", align: "center", sortable: false },
    { title: "لیگ / تاریخ", key: "league", align: "center", sortable: false },
  ];
  if (hasPermission("games.view")) {
    cols.push({ title: "عملیات", key: "actions", align: "center", sortable: false });
  }
  return cols;
});

const fetchReport = () => {
  if (!hasPermission("reports.view")) return;
  editionsPage.value = 1;
  playerRecPage.value = 1;
  gameRecPage.value = 1;
  reportsStore.getCompetitionsReport(scope.value);
};

const goToGame = (gameId: number, editionId: number) => {
  router.push({
    path: `/competition/games/${gameId}`,
    query: { editionId: String(editionId) },
  });
};

onMounted(() => {
  fetchReport();
});
</script>
