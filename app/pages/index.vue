<template>
  <div dir="rtl">
    <!-- Welcome fallback when user lacks reports.view -->
    <v-row v-if="!hasPermission('reports.view')">
      <v-col cols="12">
        <v-card class="tw:rounded-xl!">
          <v-card-text
            class="tw:flex tw:flex-col tw:items-center tw:justify-center tw:gap-2 tw:py-16!"
          >
            <icon-dashboard class="tw:text-[38px] tw:text-color-lighter" />
            <div class="tw:text-[15px] tw:font-bold">پنل مدیریت مسابقات بسکتبال</div>
            <div class="tw:text-color-lighter tw:text-[13px]">
              برای دسترسی به بخش‌های مدیریتی از منوی کناری استفاده کنید.
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <template v-else>
      <!-- Loading -->
      <div
        v-if="dashboardLoading && !dashboard"
        class="tw:flex tw:justify-center tw:py-16"
      >
        <v-progress-circular indeterminate color="primary" />
      </div>

      <template v-else-if="dashboard">
        <!-- Top overview & audit alerts row -->
        <v-row>
          <v-col cols="12" xl="7">
            <v-card class="tw:rounded-xl! tw:h-full!">
              <v-card-text>
                <div
                  class="tw:flex tw:items-center tw:justify-between tw:gap-2 tw:mb-4!"
                >
                  <div
                    class="tw:flex tw:justify-start tw:items-center tw:gap-1 tw:text-secondary-dark tw:dark:text-white"
                  >
                    <icon-chart class="tw:text-[25px]" />
                    <div class="tw:text-[15px]! tw:font-bold!">نمای کلی</div>
                  </div>

                  <div class="tw:flex tw:items-center tw:gap-2">
                    <v-chip
                      v-if="dashboard.activeSeason"
                      size="x-small"
                      variant="tonal"
                    >
                      فصل فعال: {{ dashboard.activeSeason.name }}
                    </v-chip>
                    <v-tooltip location="top">
                      <template #activator="{ props }">
                        <v-btn
                          v-bind="props"
                          size="x-small"
                          variant="plain"
                          rounded="pill"
                          :loading="dashboardLoading"
                          @click="reportsStore.getDashboard()"
                        >
                          <icon-refresh
                            class="tw:text-color-lighter tw:text-[20px]"
                          />
                        </v-btn>
                      </template>
                      <span class="tw:text-xs tw:p-2">بروزرسانی</span>
                    </v-tooltip>
                  </div>
                </div>

                <v-row dense>
                  <v-col
                    v-for="kpi in overviewCards"
                    :key="kpi.key"
                    cols="6"
                    sm="4"
                    md="3"
                  >
                    <div
                      class="tw:h-full! tw:p-3.5! tw:bg-gray-50 tw:dark:bg-gray-800 tw:border tw:border-gray-200 tw:dark:border-gray-600 tw:rounded-md tw:flex tw:justify-center tw:items-center! tw:gap-2"
                    >
                      <component
                        :is="kpi.icon"
                        class="tw:text-[19px] tw:text-gray-500 tw:dark:text-gray-300 tw:shrink-0"
                      />
                      <div class="tw:flex tw:items-center tw:gap-1.5">
                        <div
                          class="tw:text-gray-600 tw:dark:text-gray-300 tw:text-[11px]!"
                        >
                          {{ kpi.label }}:
                        </div>
                        <div
                          class="tw:text-gray-800 tw:dark:text-gray-100 tw:text-[15px]! tw:font-bold! tw:tabular-nums"
                        >
                          {{ kpi.value }}
                        </div>
                      </div>
                    </div>
                  </v-col>
                </v-row>
              </v-card-text>
            </v-card>
          </v-col>

          <v-col cols="12" xl="5">
            <v-card class="tw:rounded-xl! tw:h-full!">
              <v-card-text>
                <div
                  class="tw:flex tw:items-center tw:justify-between tw:gap-2 tw:mb-4!"
                >
                  <div
                    class="tw:flex tw:justify-start tw:items-center tw:gap-1 tw:text-secondary-dark tw:dark:text-white"
                  >
                    <icon-danger class="tw:text-[23px]" />
                    <div class="tw:text-[15px]! tw:font-bold!">
                      هشدارهای ممیزی
                    </div>
                  </div>

                  <v-btn
                    v-if="hasPermission('reports.audit.view')"
                    size="small"
                    variant="outlined"
                    rounded="lg"
                    class="tw:dark:border-gray-300! tw:dark:text-gray-300! tw:px-3!"
                    @click="router.push('/reports/audit')"
                  >
                    <span class="tw:text-[11px]">مشاهده ممیزی</span>
                    <icon-arrow-left class="tw:ms-1! tw:text-[16px]" />
                  </v-btn>
                </div>

                <v-row dense>
                  <v-col
                    v-for="alert in alertCards"
                    :key="alert.key"
                    cols="6"
                  >
                    <div
                      class="tw:h-full! tw:p-3.5! tw:bg-gray-50 tw:dark:bg-gray-800 tw:border tw:border-gray-200 tw:dark:border-gray-600 tw:rounded-md tw:flex tw:justify-between tw:items-center tw:gap-2 tw:transition"
                      :class="
                        hasPermission('reports.audit.view')
                          ? 'tw:cursor-pointer tw:hover:border-gray-400 tw:dark:hover:border-gray-400'
                          : ''
                      "
                      @click="
                        hasPermission('reports.audit.view') &&
                        router.push({
                          path: '/reports/audit',
                          query: { tab: alert.tab },
                        })
                      "
                    >
                      <span
                        class="tw:text-gray-600 tw:dark:text-gray-300 tw:text-[11px]!"
                      >
                        {{ alert.label }}
                      </span>
                      <span
                        class="tw:text-[15px]! tw:font-bold! tw:tabular-nums"
                        :class="
                          alert.count > 0
                            ? 'tw:text-orange-600 tw:dark:text-orange-400'
                            : 'tw:text-gray-800 tw:dark:text-gray-100'
                        "
                      >
                        {{ alert.count }}
                      </span>
                    </div>
                  </v-col>
                </v-row>
              </v-card-text>
            </v-card>
          </v-col>
        </v-row>

        <!-- Today's games table using GeneralDataTable -->
        <v-row>
          <v-col cols="12">
            <v-card
              class="tw:rounded-xl! tw:bg-white! tw:dark:bg-primary-dark! tw:mb-3!"
            >
              <v-card-text
                class="tw:p-3.5! tw:flex tw:items-center tw:justify-between tw:gap-2"
              >
                <div
                  class="tw:flex tw:items-center tw:gap-1.5 tw:text-secondary-dark tw:dark:text-white"
                >
                  <icon-cup class="tw:text-[21px]" />
                  <span class="tw:text-[14px] tw:font-bold">بازی‌های امروز</span>
                  <v-chip size="x-small" variant="tonal">
                    {{ dashboard.todayGames.length }}
                  </v-chip>
                </div>
              </v-card-text>
            </v-card>

            <GeneralDataTable
              v-model:page="todayPage"
              v-model:items-per-page="todayPageSize"
              :items="pagedTodayGames"
              :headers="todayHeaders"
              :items-length="dashboard.todayGames.length"
              :loading="dashboardLoading"
              height="360"
            >
              <template #item="{ item, index }">
                <tr>
                  <td>
                    <div class="tw:flex tw:justify-center tw:text-nowrap! tw:tabular-nums">
                      {{ (todayPage - 1) * todayPageSize + index + 1 }}
                    </div>
                  </td>
                  <td>
                    <div class="tw:flex tw:justify-center tw:text-nowrap! tw:text-[12px]">
                      {{ item.league.seriesName }} · {{ item.league.ageCategory.name }}
                    </div>
                  </td>
                  <td>
                    <div class="tw:flex tw:justify-center tw:text-nowrap!">
                      {{ item.homeTeam.name }}
                    </div>
                  </td>
                  <td>
                    <div
                      dir="ltr"
                      class="tw:flex tw:justify-center tw:text-nowrap! tw:font-bold tw:tabular-nums"
                    >
                      {{
                        item.homeScore !== null && item.awayScore !== null
                          ? `${item.homeScore} - ${item.awayScore}`
                          : "VS"
                      }}
                    </div>
                  </td>
                  <td>
                    <div class="tw:flex tw:justify-center tw:text-nowrap!">
                      {{ item.awayTeam.name }}
                    </div>
                  </td>
                  <td>
                    <div class="tw:flex tw:justify-center tw:text-nowrap! tw:text-[12px] tw:tabular-nums">
                      {{ item.scheduledTime ?? "—" }}
                    </div>
                  </td>
                  <td>
                    <div class="tw:flex tw:justify-center tw:text-nowrap!">
                      <v-chip
                        size="x-small"
                        variant="tonal"
                        :color="gameStatusColor(item.status)"
                      >
                        {{ gameStatusLabel(item.status) }}
                      </v-chip>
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
    </template>
  </div>
</template>

<script setup lang="ts">
import { useReportsStore } from "~/store/reports";
import iconBuilding from "~/components/icon/building.vue";
import iconCheckShield from "~/components/icon/checkShield.vue";
import iconUsers from "~/components/icon/users.vue";
import iconCup from "~/components/icon/cup.vue";
import iconDate from "~/components/icon/date.vue";
import iconChart from "~/components/icon/chart.vue";
import iconCheckDouble from "~/components/icon/checkDouble.vue";

const router = useRouter();
const reportsStore = useReportsStore();
const { dashboard, dashboardLoading } = storeToRefs(reportsStore);
const { hasPermission } = usePermission();
const { setPageTitle } = usePageTitle();

watchEffect(() => {
  setPageTitle("داشبورد");
});

const todayPage = ref(1);
const todayPageSize = ref(10);

const pagedTodayGames = computed(() => {
  const list = dashboard.value?.todayGames ?? [];
  const start = (todayPage.value - 1) * todayPageSize.value;
  return list.slice(start, start + todayPageSize.value);
});

const todayHeaders = computed(() => {
  const cols = [
    { title: "ردیف", key: "row", align: "center", sortable: false },
    { title: "لیگ و رده", key: "league", align: "center", sortable: false },
    { title: "تیم میزبان", key: "home", align: "center", sortable: false },
    { title: "نتیجه", key: "score", align: "center", sortable: false },
    { title: "تیم میهمان", key: "away", align: "center", sortable: false },
    { title: "ساعت", key: "time", align: "center", sortable: false },
    { title: "وضعیت", key: "status", align: "center", sortable: false },
  ];
  if (hasPermission("games.view")) {
    cols.push({ title: "عملیات", key: "actions", align: "center", sortable: false });
  }
  return cols;
});

const overviewCards = computed(() => {
  const o = dashboard.value?.overview;
  if (!o) return [];
  return [
    { key: "orgs", label: "سازمان‌های فعال", value: o.activeOrganizationsCount, icon: iconBuilding },
    { key: "teams", label: "تیم‌های فعال", value: o.activeTeamsCount, icon: iconCheckShield },
    { key: "players", label: "بازیکنان فعال", value: o.activePlayersCount, icon: iconUsers },
    { key: "openEditions", label: "دوره‌های در جریان", value: o.openEditionsCount, icon: iconCup },
    { key: "regEditions", label: "در حال ثبت‌نام", value: o.registrationEditionsCount, icon: iconDate },
    { key: "liveGames", label: "بازی‌های زنده", value: o.liveGamesCount, icon: iconChart },
    { key: "finishedGames", label: "بازی‌های تمام‌شده فصل", value: o.finishedGamesInActiveSeason, icon: iconCheckDouble },
  ];
});

const alertCards = computed(() => {
  const a = dashboard.value?.auditAlerts;
  if (!a) return [];
  return [
    { key: "noStats", tab: "no-stats", label: "تمام‌شده بدون آمار", count: a.finishedWithoutStatsCount },
    { key: "mismatch", tab: "mismatch", label: "مغایرت امتیاز باکس‌اسکور", count: a.scoreMismatchesCount },
    { key: "overdue", tab: "overdue", label: "بازی‌های عقب‌افتاده", count: a.overdueScheduledCount },
    { key: "forfeit", tab: "forfeit", label: "باخت‌های فورفیت", count: a.forfeitsCount },
  ];
});

const gameStatusLabel = (status: string) => {
  switch (status) {
    case "LIVE":
      return "در حال برگزاری";
    case "FINISHED":
      return "تمام‌شده";
    case "CANCELED":
      return "کنسل‌شده";
    default:
      return "برنامه‌ریزی‌شده";
  }
};

const gameStatusColor = (status: string) => {
  switch (status) {
    case "LIVE":
      return "warning";
    case "FINISHED":
      return "success";
    case "CANCELED":
      return "error";
    default:
      return "default";
  }
};

const goToGame = (gameId: number, editionId: number) => {
  router.push({
    path: `/competition/games/${gameId}`,
    query: { editionId: String(editionId) },
  });
};

onMounted(() => {
  if (hasPermission("reports.view")) {
    reportsStore.getDashboard();
  }
});
</script>
