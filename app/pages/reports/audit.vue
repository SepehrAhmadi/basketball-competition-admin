<template>
  <div dir="rtl">
    <!-- ── reports.audit.view guard ── -->
    <v-row v-if="!hasPermission('reports.audit.view')">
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
        <ReportsFilterBar v-model="scope" show-dates @change="fetchAudit">
          <template #inline>
            <v-col cols="6" sm="4" md="2">
              <v-select
                v-model="limit"
                :items="[25, 50, 100]"
                variant="outlined"
                density="compact"
                hide-details
                dir="ltr"
                @update:model-value="fetchAudit"
              >
                <template #label>
                  <span class="tw:text-[12px]">حداکثر ردیف</span>
                </template>
              </v-select>
            </v-col>
          </template>
        </ReportsFilterBar>

        <!-- Loading -->
        <div v-if="auditLoading" class="tw:flex tw:justify-center tw:py-16">
          <v-progress-circular indeterminate color="primary" />
        </div>

        <template v-else-if="auditReport">
          <!-- Minimal summary card matching LeagueStatsCard -->
          <v-row>
            <v-col cols="12">
              <v-card class="tw:rounded-xl!">
                <v-card-text>
                  <div
                    class="tw:flex tw:items-center tw:gap-1 tw:text-secondary-dark tw:dark:text-white tw:mb-4!"
                  >
                    <icon-danger class="tw:text-[23px]" />
                    <div class="tw:text-[15px]! tw:font-bold!">
                      خلاصه وضعیت ممیزی
                    </div>
                  </div>

                  <v-row density="compact">
                    <v-col
                      v-for="card in summaryCards"
                      :key="card.tab"
                      cols="6"
                      md="3"
                    >
                      <div
                        class="tw:h-full! tw:p-3.5! tw:bg-gray-50 tw:dark:bg-gray-800 tw:border tw:rounded-md tw:flex tw:justify-between tw:items-center tw:gap-2 tw:cursor-pointer tw:transition"
                        :class="
                          activeTab === card.tab
                            ? 'tw:border-secondary-dark tw:dark:border-gray-300'
                            : 'tw:border-gray-200 tw:dark:border-gray-600'
                        "
                        @click="selectTab(card.tab)"
                      >
                        <span
                          class="tw:text-gray-600 tw:dark:text-gray-300 tw:text-[12px]!"
                        >
                          {{ card.label }}
                        </span>
                        <span
                          class="tw:text-[16px]! tw:font-bold! tw:tabular-nums"
                          :class="
                            card.count > 0
                              ? 'tw:text-orange-600 tw:dark:text-orange-400'
                              : 'tw:text-gray-800 tw:dark:text-gray-100'
                          "
                        >
                          {{ card.count }}
                        </span>
                      </div>
                    </v-col>
                  </v-row>
                </v-card-text>
              </v-card>
            </v-col>
          </v-row>

          <!-- Minimal segmented view switch inside white card + GeneralDataTable -->
          <v-row>
            <v-col cols="12">
              <v-card
                class="tw:rounded-xl! tw:bg-white! tw:dark:bg-primary-dark! tw:mb-3!"
              >
                <v-card-text class="tw:p-3! tw:overflow-x-auto">
                  <div
                    class="tw:inline-flex tw:h-10! tw:items-stretch tw:overflow-hidden tw:rounded-lg tw:border tw:border-gray-300 tw:dark:border-gray-600"
                  >
                    <v-btn
                      v-for="(tab, idx) in tabsMeta"
                      :key="tab.value"
                      variant="text"
                      rounded="0"
                      class="tw:h-full! tw:px-4!"
                      :class="[
                        idx > 0
                          ? 'tw:border-s! tw:border-gray-300! tw:dark:border-gray-600!'
                          : '',
                        activeTab === tab.value
                          ? 'tw:bg-secondary-dark! tw:text-white!'
                          : '',
                      ]"
                      @click="selectTab(tab.value)"
                    >
                      <span class="tw:text-[12px] tw:text-nowrap">
                        {{ tab.label }} ({{ tab.count }})
                      </span>
                    </v-btn>
                  </div>
                </v-card-text>
              </v-card>

              <!-- 1. Finished without stats -->
              <GeneralDataTable
                v-if="activeTab === 'no-stats'"
                v-model:page="tablePage"
                v-model:items-per-page="tablePageSize"
                :items="pagedNoStats"
                :headers="noStatsHeaders"
                :items-length="auditReport.finishedWithoutStats.length"
                :loading="auditLoading"
              >
                <template #item="{ item, index }">
                  <tr>
                    <td>
                      <div class="tw:flex tw:justify-center tw:tabular-nums">
                        {{ (tablePage - 1) * tablePageSize + index + 1 }}
                      </div>
                    </td>
                    <td>
                      <div class="tw:flex tw:justify-center tw:text-[12px] tw:text-nowrap!">
                        {{ item.scheduledDate ?? "—" }}
                      </div>
                    </td>
                    <td>
                      <div class="tw:flex tw:justify-center tw:text-[12px] tw:text-nowrap!">
                        {{ item.league.seriesName }} · {{ item.league.season.name }}
                      </div>
                    </td>
                    <td>
                      <div class="tw:flex tw:justify-center tw:text-nowrap!">
                        {{ item.homeTeam.name }}
                      </div>
                    </td>
                    <td>
                      <div dir="ltr" class="tw:flex tw:justify-center tw:font-bold tw:tabular-nums tw:text-nowrap!">
                        {{ item.homeScore ?? "—" }} - {{ item.awayScore ?? "—" }}
                      </div>
                    </td>
                    <td>
                      <div class="tw:flex tw:justify-center tw:text-nowrap!">
                        {{ item.awayTeam.name }}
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
                              <icon-view class="tw:text-color-lighter tw:text-[21px]" />
                            </v-btn>
                          </template>
                          <span class="tw:text-xs tw:p-2">مشاهده اسکورشیت</span>
                        </v-tooltip>
                      </div>
                    </td>
                  </tr>
                </template>
              </GeneralDataTable>

              <!-- 2. Score mismatches -->
              <GeneralDataTable
                v-else-if="activeTab === 'mismatch'"
                v-model:page="tablePage"
                v-model:items-per-page="tablePageSize"
                :items="pagedMismatch"
                :headers="mismatchHeaders"
                :items-length="auditReport.scoreMismatches.length"
                :loading="auditLoading"
              >
                <template #item="{ item, index }">
                  <tr>
                    <td>
                      <div class="tw:flex tw:justify-center tw:tabular-nums">
                        {{ (tablePage - 1) * tablePageSize + index + 1 }}
                      </div>
                    </td>
                    <td>
                      <div class="tw:flex tw:justify-center tw:text-[12px] tw:text-nowrap!">
                        {{ item.scheduledDate ?? "—" }}
                      </div>
                    </td>
                    <td>
                      <div class="tw:flex tw:justify-center tw:text-[12px] tw:text-nowrap!">
                        {{ item.league.seriesName }}
                      </div>
                    </td>
                    <td>
                      <div class="tw:flex tw:justify-center tw:text-nowrap!">
                        {{ item.homeTeam.name }} - {{ item.awayTeam.name }}
                      </div>
                    </td>
                    <td>
                      <div dir="ltr" class="tw:flex tw:justify-center tw:font-bold tw:tabular-nums tw:text-nowrap!">
                        {{ item.homeScore ?? "—" }} - {{ item.awayScore ?? "—" }}
                      </div>
                    </td>
                    <td>
                      <div dir="ltr" class="tw:flex tw:justify-center tw:font-bold tw:text-red-600 tw:dark:text-red-400 tw:tabular-nums tw:text-nowrap!">
                        {{ item.homeStatsPoints }} - {{ item.awayStatsPoints }}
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
                              <icon-edit-box class="tw:text-color-lighter tw:text-[21px]" />
                            </v-btn>
                          </template>
                          <span class="tw:text-xs tw:p-2">بررسی و اصلاح اسکورشیت</span>
                        </v-tooltip>
                      </div>
                    </td>
                  </tr>
                </template>
              </GeneralDataTable>

              <!-- 3. Overdue scheduled -->
              <GeneralDataTable
                v-else-if="activeTab === 'overdue'"
                v-model:page="tablePage"
                v-model:items-per-page="tablePageSize"
                :items="pagedOverdue"
                :headers="overdueHeaders"
                :items-length="auditReport.overdueScheduled.length"
                :loading="auditLoading"
              >
                <template #item="{ item, index }">
                  <tr>
                    <td>
                      <div class="tw:flex tw:justify-center tw:tabular-nums">
                        {{ (tablePage - 1) * tablePageSize + index + 1 }}
                      </div>
                    </td>
                    <td>
                      <div class="tw:flex tw:justify-center tw:text-[12px] tw:text-nowrap!">
                        {{ item.scheduledDate ?? "—" }}
                      </div>
                    </td>
                    <td>
                      <div class="tw:flex tw:justify-center tw:text-[12px] tw:tabular-nums">
                        {{ item.scheduledTime ?? "—" }}
                      </div>
                    </td>
                    <td>
                      <div class="tw:flex tw:justify-center tw:text-[12px] tw:text-nowrap!">
                        {{ item.league.seriesName }} · {{ item.league.season.name }}
                      </div>
                    </td>
                    <td>
                      <div class="tw:flex tw:justify-center tw:text-nowrap!">
                        {{ item.homeTeam.name }}
                      </div>
                    </td>
                    <td>
                      <div class="tw:flex tw:justify-center tw:text-nowrap!">
                        {{ item.awayTeam.name }}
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
                              <icon-view class="tw:text-color-lighter tw:text-[21px]" />
                            </v-btn>
                          </template>
                          <span class="tw:text-xs tw:p-2">مدیریت بازی</span>
                        </v-tooltip>
                      </div>
                    </td>
                  </tr>
                </template>
              </GeneralDataTable>

              <!-- 4. Forfeits -->
              <GeneralDataTable
                v-else-if="activeTab === 'forfeit'"
                v-model:page="tablePage"
                v-model:items-per-page="tablePageSize"
                :items="pagedForfeit"
                :headers="forfeitHeaders"
                :items-length="auditReport.forfeits.length"
                :loading="auditLoading"
              >
                <template #item="{ item, index }">
                  <tr>
                    <td>
                      <div class="tw:flex tw:justify-center tw:tabular-nums">
                        {{ (tablePage - 1) * tablePageSize + index + 1 }}
                      </div>
                    </td>
                    <td>
                      <div class="tw:flex tw:justify-center tw:text-[12px] tw:text-nowrap!">
                        {{ item.scheduledDate ?? "—" }}
                      </div>
                    </td>
                    <td>
                      <div class="tw:flex tw:justify-center tw:text-[12px] tw:text-nowrap!">
                        {{ item.league.seriesName }}
                      </div>
                    </td>
                    <td>
                      <div class="tw:flex tw:justify-center tw:text-nowrap!">
                        {{ item.homeTeam.name }} - {{ item.awayTeam.name }}
                      </div>
                    </td>
                    <td>
                      <div class="tw:flex tw:justify-center">
                        <v-chip size="x-small" color="error" variant="tonal">
                          {{ item.forfeitTeam?.name ?? "نامشخص" }}
                        </v-chip>
                      </div>
                    </td>
                    <td>
                      <div dir="ltr" class="tw:flex tw:justify-center tw:font-bold tw:tabular-nums tw:text-nowrap!">
                        {{ item.homeScore ?? "—" }} - {{ item.awayScore ?? "—" }}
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
                              <icon-view class="tw:text-color-lighter tw:text-[21px]" />
                            </v-btn>
                          </template>
                          <span class="tw:text-xs tw:p-2">مشاهده اسکورشیت</span>
                        </v-tooltip>
                      </div>
                    </td>
                  </tr>
                </template>
              </GeneralDataTable>

              <!-- 5. High foul players -->
              <GeneralDataTable
                v-else
                v-model:page="tablePage"
                v-model:items-per-page="tablePageSize"
                :items="pagedFouls"
                :headers="foulsHeaders"
                :items-length="auditReport.highFoulPlayers.length"
                :loading="auditLoading"
              >
                <template #item="{ item, index }">
                  <tr>
                    <td>
                      <div class="tw:flex tw:justify-center tw:tabular-nums">
                        {{ (tablePage - 1) * tablePageSize + index + 1 }}
                      </div>
                    </td>
                    <td>
                      <div class="tw:flex tw:justify-center tw:text-nowrap!">
                        {{ item.fullName }}
                      </div>
                    </td>
                    <td>
                      <div class="tw:flex tw:justify-center tw:text-[12px] tw:text-nowrap!">
                        {{ item.team?.name ?? "—" }}
                      </div>
                    </td>
                    <td>
                      <div class="tw:flex tw:justify-center tw:tabular-nums">
                        {{ item.gamesPlayed }}
                      </div>
                    </td>
                    <td>
                      <div class="tw:flex tw:justify-center tw:font-bold tw:tabular-nums">
                        {{ item.totalFouls }}
                      </div>
                    </td>
                    <td>
                      <div class="tw:flex tw:justify-center tw:font-bold tw:text-orange-600 tw:dark:text-orange-400 tw:tabular-nums">
                        {{ item.foulsPerGame }}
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
import type { AdminScopeFilter } from "~/store/reports/state";

type AuditTab = "no-stats" | "mismatch" | "overdue" | "forfeit" | "fouls";

const route = useRoute();
const router = useRouter();
const reportsStore = useReportsStore();
const { auditReport, auditLoading } = storeToRefs(reportsStore);
const { hasPermission } = usePermission();
const { setPageTitle } = usePageTitle();

watchEffect(() => {
  setPageTitle("ممیزی و کنترل کیفیت");
});

const resolveTab = (raw: unknown): AuditTab => {
  if (
    raw === "mismatch" ||
    raw === "overdue" ||
    raw === "forfeit" ||
    raw === "fouls"
  ) {
    return raw;
  }
  return "no-stats";
};

const activeTab = ref<AuditTab>(resolveTab(route.query.tab));
const tablePage = ref(1);
const tablePageSize = ref(10);

const selectTab = (tab: AuditTab) => {
  if (activeTab.value === tab) return;
  activeTab.value = tab;
  tablePage.value = 1;
};

watch(
  () => route.query.tab,
  (next) => {
    activeTab.value = resolveTab(next);
    tablePage.value = 1;
  },
);

watch(activeTab, (tab) => {
  if (route.query.tab !== tab) {
    router.replace({ query: { ...route.query, tab } });
  }
});

const scope = ref<AdminScopeFilter>({
  seasonId: null,
  ageCategoryId: null,
  seriesId: null,
  editionId: null,
  dateFrom: null,
  dateTo: null,
});

const limit = ref(25);

const summaryCards = computed(() => {
  const s = auditReport.value?.summary;
  if (!s) return [];
  return [
    { tab: "no-stats" as AuditTab, label: "تمام‌شده بدون آمار", count: s.finishedWithoutStatsCount },
    { tab: "mismatch" as AuditTab, label: "مغایرت امتیاز باکس‌اسکور", count: s.scoreMismatchesCount },
    { tab: "overdue" as AuditTab, label: "بازی‌های عقب‌افتاده", count: s.overdueScheduledCount },
    { tab: "forfeit" as AuditTab, label: "باخت‌های فورفیت", count: s.forfeitsCount },
  ];
});

const tabsMeta = computed(() => {
  const r = auditReport.value;
  if (!r) return [];
  return [
    { value: "no-stats" as AuditTab, label: "تمام‌شده بدون آمار", count: r.finishedWithoutStats.length },
    { value: "mismatch" as AuditTab, label: "مغایرت امتیاز", count: r.scoreMismatches.length },
    { value: "overdue" as AuditTab, label: "عقب‌افتاده", count: r.overdueScheduled.length },
    { value: "forfeit" as AuditTab, label: "فورفیت", count: r.forfeits.length },
    { value: "fouls" as AuditTab, label: "بازیکنان پرخطا", count: r.highFoulPlayers.length },
  ];
});

const slicePage = <T,>(list: T[]) => {
  const start = (tablePage.value - 1) * tablePageSize.value;
  return list.slice(start, start + tablePageSize.value);
};

const pagedNoStats = computed(() => slicePage(auditReport.value?.finishedWithoutStats ?? []));
const pagedMismatch = computed(() => slicePage(auditReport.value?.scoreMismatches ?? []));
const pagedOverdue = computed(() => slicePage(auditReport.value?.overdueScheduled ?? []));
const pagedForfeit = computed(() => slicePage(auditReport.value?.forfeits ?? []));
const pagedFouls = computed(() => slicePage(auditReport.value?.highFoulPlayers ?? []));

const withActionCol = (cols: { title: string; key: string; align: string; sortable: boolean }[]) =>
  hasPermission("games.view")
    ? [...cols, { title: "عملیات", key: "actions", align: "center", sortable: false }]
    : cols;

const noStatsHeaders = computed(() =>
  withActionCol([
    { title: "ردیف", key: "row", align: "center", sortable: false },
    { title: "تاریخ", key: "date", align: "center", sortable: false },
    { title: "لیگ / فصل", key: "league", align: "center", sortable: false },
    { title: "تیم میزبان", key: "home", align: "center", sortable: false },
    { title: "نتیجه", key: "score", align: "center", sortable: false },
    { title: "تیم میهمان", key: "away", align: "center", sortable: false },
  ]),
);

const mismatchHeaders = computed(() =>
  withActionCol([
    { title: "ردیف", key: "row", align: "center", sortable: false },
    { title: "تاریخ", key: "date", align: "center", sortable: false },
    { title: "لیگ", key: "league", align: "center", sortable: false },
    { title: "تیم‌ها", key: "teams", align: "center", sortable: false },
    { title: "نتیجه اسکوربورد", key: "score", align: "center", sortable: false },
    { title: "جمع باکس‌اسکور", key: "statsScore", align: "center", sortable: false },
  ]),
);

const overdueHeaders = computed(() =>
  withActionCol([
    { title: "ردیف", key: "row", align: "center", sortable: false },
    { title: "تاریخ", key: "date", align: "center", sortable: false },
    { title: "ساعت", key: "time", align: "center", sortable: false },
    { title: "لیگ / فصل", key: "league", align: "center", sortable: false },
    { title: "تیم میزبان", key: "home", align: "center", sortable: false },
    { title: "تیم میهمان", key: "away", align: "center", sortable: false },
  ]),
);

const forfeitHeaders = computed(() =>
  withActionCol([
    { title: "ردیف", key: "row", align: "center", sortable: false },
    { title: "تاریخ", key: "date", align: "center", sortable: false },
    { title: "لیگ", key: "league", align: "center", sortable: false },
    { title: "تیم‌ها", key: "teams", align: "center", sortable: false },
    { title: "تیم مقصر فورفیت", key: "forfeitTeam", align: "center", sortable: false },
    { title: "نتیجه", key: "score", align: "center", sortable: false },
  ]),
);

const foulsHeaders = [
  { title: "ردیف", key: "row", align: "center", sortable: false },
  { title: "بازیکن", key: "fullName", align: "center", sortable: false },
  { title: "تیم", key: "team", align: "center", sortable: false },
  { title: "تعداد بازی", key: "gamesPlayed", align: "center", sortable: false },
  { title: "مجموع خطا", key: "totalFouls", align: "center", sortable: false },
  { title: "میانگین خطا", key: "foulsPerGame", align: "center", sortable: false },
];

const fetchAudit = () => {
  if (!hasPermission("reports.audit.view")) return;
  tablePage.value = 1;
  reportsStore.getAuditReport({ ...scope.value, limit: limit.value });
};

const goToGame = (gameId: number, editionId: number) => {
  router.push({
    path: `/competition/games/${gameId}`,
    query: { editionId: String(editionId) },
  });
};

onMounted(() => {
  fetchAudit();
});
</script>
