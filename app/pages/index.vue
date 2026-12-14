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
        <!-- Overview Header -->
        <div
          class="tw:flex tw:items-center tw:justify-between tw:gap-2 tw:mb-3!"
        >
          <div
            class="tw:flex tw:items-center tw:gap-2 tw:text-secondary-dark tw:dark:text-white"
          >
            <icon-chart class="tw:text-[23px]" />
            <div class="tw:text-[15px]! tw:font-bold!">نمای کلی</div>
            <v-chip
              v-if="dashboard.activeSeason"
              size="x-small"
              variant="tonal"
            >
              فصل فعال: {{ dashboard.activeSeason.name }}
            </v-chip>
          </div>

          <v-tooltip location="top">
            <template #activator="{ props }">
              <v-btn
                v-bind="props"
                size="x-small"
                variant="plain"
                rounded="pill"
                :loading="dashboardLoading"
                @click="refreshDashboard"
              >
                <icon-refresh class="tw:text-color-lighter tw:text-[20px]" />
              </v-btn>
            </template>
            <span class="tw:text-xs tw:p-2">بروزرسانی</span>
          </v-tooltip>
        </div>

        <!-- Top 8 KPI Cards (2 rows x 4 cards on desktop) -->
        <div class="tw:grid tw:grid-cols-2 tw:md:grid-cols-4 tw:gap-4">
          <v-card
            v-for="kpi in overviewCards"
            :key="kpi.key"
            class="tw:rounded-xl! tw:h-full!"
          >
            <v-card-text
              class="tw:p-5! tw:h-full! tw:flex tw:items-center tw:justify-start tw:gap-4"
            >
              <div
                class="tw:w-12 tw:h-12 tw:rounded-xl tw:bg-gray-50 tw:dark:bg-gray-800 tw:border tw:border-gray-200 tw:dark:border-gray-600 tw:flex tw:items-center tw:justify-center tw:shrink-0"
              >
                <component
                  :is="kpi.icon"
                  class="tw:text-[24px] tw:text-gray-500 tw:dark:text-gray-300"
                  :class="
                    kpi.highlight
                      ? 'tw:text-orange-600! tw:dark:text-orange-400!'
                      : ''
                  "
                />
              </div>

              <div class="tw:min-w-0 tw:flex tw:flex-col tw:gap-1">
                <div
                  class="tw:text-gray-500 tw:dark:text-gray-300 tw:text-[13px]! tw:leading-5 tw:truncate"
                >
                  {{ kpi.label }}
                </div>
                <div
                  class="tw:text-secondary-dark tw:dark:text-white tw:text-[24px]! tw:font-bold! tw:leading-tight tw:tabular-nums"
                  :class="
                    kpi.highlight
                      ? 'tw:text-orange-600! tw:dark:text-orange-400!'
                      : ''
                  "
                >
                  {{ kpi.value }}
                </div>
              </div>
            </v-card-text>
          </v-card>
        </div>

        <!-- Bottom Row: Games (9 cols on right in RTL) + Audit Alerts (3 cols on left in RTL) -->
        <div class="tw:grid tw:grid-cols-1 tw:lg:grid-cols-12 tw:gap-4 tw:mt-4!">
          <!-- Right: Filtered Games Grid -->
          <div class="tw:lg:col-span-9 tw:flex tw:flex-col tw:gap-4">
            <v-card
              class="tw:rounded-xl! tw:bg-white! tw:dark:bg-primary-dark!"
            >
              <v-card-text
                class="tw:p-3! tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-3"
              >
                <div
                  class="tw:flex tw:flex-wrap tw:items-center tw:gap-3"
                >
                  <div
                    class="tw:flex tw:items-center tw:gap-1.5 tw:text-secondary-dark tw:dark:text-white"
                  >
                    <icon-cup class="tw:text-[21px]" />
                    <span class="tw:text-[14px] tw:font-bold">مسابقات</span>
                  </div>

                  <!-- Segmented filter pills -->
                  <div
                    class="tw:inline-flex tw:h-9! tw:items-stretch tw:overflow-hidden tw:rounded-lg tw:border tw:border-gray-300 tw:dark:border-gray-600"
                  >
                    <v-btn
                      v-for="(tab, idx) in gameFilterTabs"
                      :key="tab.value"
                      variant="text"
                      rounded="0"
                      class="tw:h-full! tw:px-3!"
                      :class="[
                        idx > 0
                          ? 'tw:border-s! tw:border-gray-300! tw:dark:border-gray-600!'
                          : '',
                        activeGameTab === tab.value
                          ? 'tw:bg-secondary-dark! tw:text-white!'
                          : '',
                      ]"
                      @click="selectGameTab(tab.value)"
                    >
                      <span class="tw:text-[12px] tw:text-nowrap tw:tabular-nums">
                        {{ tab.label }} ({{ tab.count }})
                      </span>
                    </v-btn>
                  </div>
                </div>

                <v-btn
                  v-if="hasPermission('competition.view')"
                  size="small"
                  variant="outlined"
                  rounded="lg"
                  class="tw:dark:border-gray-300! tw:dark:text-gray-300! tw:px-3!"
                  @click="router.push('/competition')"
                >
                  <span class="tw:text-[11px]">همه مسابقات</span>
                  <icon-arrow-left class="tw:ms-1! tw:text-[16px]" />
                </v-btn>
              </v-card-text>
            </v-card>

            <!-- Empty state -->
            <v-card
              v-if="filteredGames.length === 0"
              class="tw:rounded-xl!"
            >
              <v-card-text
                class="tw:flex tw:flex-col tw:items-center tw:justify-center tw:gap-2 tw:py-12!"
              >
                <icon-cup class="tw:text-[32px] tw:text-color-lighter" />
                <div class="tw:text-[13px] tw:text-color-lighter">
                  {{ emptyGamesMessage }}
                </div>
              </v-card-text>
            </v-card>

            <!-- Games Cards Grid: 2 per row on md+, 1 per row on small screens -->
            <div v-else class="tw:grid tw:grid-cols-1 tw:md:grid-cols-2 tw:gap-4">
              <v-card
                v-for="item in filteredGames"
                :key="item.gameId"
                class="tw:rounded-xl! tw:h-full! tw:flex! tw:flex-col!"
              >
                  <v-card-text
                    class="tw:p-4! tw:h-full! tw:flex! tw:flex-col! tw:justify-between!"
                  >
                    <!-- Card Header: League & Status -->
                    <div
                      class="tw:flex tw:items-start tw:justify-between tw:gap-2"
                    >
                      <div class="tw:min-w-0">
                        <div
                          class="tw:text-[12px] tw:font-bold tw:text-secondary-dark tw:dark:text-white tw:truncate"
                        >
                          {{ item.league.seriesName }} ·
                          {{ item.league.ageCategory.name }}
                        </div>
                        <div
                          class="tw:flex tw:items-center tw:gap-1 tw:text-[11px] tw:text-gray-500 tw:dark:text-gray-400 tw:mt-1! tw:tabular-nums"
                        >
                          <icon-date class="tw:text-[14px] tw:shrink-0" />
                          <span>{{ item.scheduledDate ?? "تاریخ نامشخص" }}</span>
                          <span v-if="item.scheduledTime">
                            · {{ item.scheduledTime }}
                          </span>
                        </div>
                      </div>

                      <div class="tw:flex tw:items-center tw:gap-1 tw:shrink-0">
                        <v-chip
                          v-if="item.resultType === 'FORFEIT'"
                          size="x-small"
                          color="warning"
                          variant="tonal"
                        >
                          فورفیت
                        </v-chip>
                        <v-chip
                          size="x-small"
                          variant="tonal"
                          :color="gameStatusColor(item.status)"
                        >
                          {{ gameStatusLabel(item.status) }}
                        </v-chip>
                      </div>
                    </div>

                    <!-- Teams & Score Box -->
                    <div
                      class="tw:bg-gray-50 tw:dark:bg-gray-800 tw:border tw:border-gray-200 tw:dark:border-gray-600 tw:rounded-lg tw:p-3! tw:my-3! tw:flex tw:items-center tw:justify-between tw:gap-2"
                    >
                      <!-- Home Team -->
                      <div
                        class="tw:flex tw:flex-col tw:items-center tw:gap-1.5 tw:flex-1 tw:min-w-0 tw:text-center"
                      >
                        <v-avatar size="34" class="tw:bg-secondary-dark! tw:p-0.5!">
                          <v-img
                            :src="item.homeTeam.logoUrl || defaultTeamLogo"
                            cover
                          />
                        </v-avatar>
                        <div
                          class="tw:text-[12px] tw:truncate tw:w-full"
                          :class="
                            isHomeWinner(item)
                              ? 'tw:font-bold tw:text-secondary-dark tw:dark:text-white'
                              : 'tw:text-gray-700 tw:dark:text-gray-200'
                          "
                        >
                          {{ item.homeTeam.name }}
                        </div>
                      </div>

                      <!-- Score / VS -->
                      <div
                        dir="ltr"
                        class="tw:flex tw:items-center tw:gap-1 tw:shrink-0 tw:tabular-nums"
                      >
                        <template
                          v-if="item.homeScore !== null && item.awayScore !== null"
                        >
                          <div
                            class="tw:px-2.5! tw:py-1! tw:rounded-md tw:text-[14px]"
                            :class="
                              isHomeWinner(item)
                                ? 'tw:bg-green-100 tw:dark:bg-green-900/30 tw:font-bold'
                                : 'tw:bg-white tw:dark:bg-gray-700'
                            "
                          >
                            {{ item.homeScore }}
                          </div>
                          <span class="tw:text-gray-400">:</span>
                          <div
                            class="tw:px-2.5! tw:py-1! tw:rounded-md tw:text-[14px]"
                            :class="
                              isAwayWinner(item)
                                ? 'tw:bg-green-100 tw:dark:bg-green-900/30 tw:font-bold'
                                : 'tw:bg-white tw:dark:bg-gray-700'
                            "
                          >
                            {{ item.awayScore }}
                          </div>
                        </template>
                        <div
                          v-else
                          class="tw:text-[12px] tw:font-bold tw:text-color-lighter tw:px-2!"
                        >
                          VS
                        </div>
                      </div>

                      <!-- Away Team -->
                      <div
                        class="tw:flex tw:flex-col tw:items-center tw:gap-1.5 tw:flex-1 tw:min-w-0 tw:text-center"
                      >
                        <v-avatar size="34" class="tw:bg-secondary-dark! tw:p-0.5!">
                          <v-img
                            :src="item.awayTeam.logoUrl || defaultTeamLogo"
                            cover
                          />
                        </v-avatar>
                        <div
                          class="tw:text-[12px] tw:truncate tw:w-full"
                          :class="
                            isAwayWinner(item)
                              ? 'tw:font-bold tw:text-secondary-dark tw:dark:text-white'
                              : 'tw:text-gray-700 tw:dark:text-gray-200'
                          "
                        >
                          {{ item.awayTeam.name }}
                        </div>
                      </div>
                    </div>

                    <!-- Footer Actions -->
                    <div
                      class="tw:flex tw:items-center tw:justify-between tw:gap-2 tw:mt-auto!"
                    >
                      <span
                        class="tw:text-[11px] tw:text-color-lighter tw:tabular-nums"
                      >
                        شماره بازی : {{ item.gameId }}
                      </span>

                      <div
                        class="tw:inline-flex tw:items-stretch tw:overflow-hidden tw:rounded-lg tw:border tw:border-gray-300 tw:dark:border-gray-600"
                      >
                        <v-tooltip location="top">
                          <template #activator="{ props: tooltipProps }">
                            <span v-bind="tooltipProps">
                              <v-menu
                                :open-on-hover="!isMobile"
                                location="bottom end"
                              >
                                <template #activator="{ props: menuProps }">
                                  <v-btn
                                    v-bind="menuProps"
                                    size="small"
                                    variant="text"
                                    rounded="0"
                                    class="tw:min-w-2!"
                                    aria-label="اطلاعات بازی"
                                  >
                                    <icon-info-circle class="tw:text-[16px]" />
                                  </v-btn>
                                </template>
                                <v-list density="compact" class="tw:min-w-55!">
                                  <v-list-item class="tw:m-h-10!">
                                    <div
                                      class="tw:flex tw:items-center tw:gap-2 tw:text-[12px]"
                                    >
                                      <icon-circle
                                        class="tw:text-[10px] tw:text-gray-400"
                                      />
                                      <span>
                                        {{ item.homeTeam.name }} -
                                        {{ item.awayTeam.name }}
                                      </span>
                                    </div>
                                  </v-list-item>
                                  <v-list-item class="tw:m-h-10!">
                                    <div
                                      class="tw:flex tw:items-center tw:gap-2 tw:text-[12px]"
                                    >
                                      <icon-circle
                                        class="tw:text-[10px] tw:text-gray-400"
                                      />
                                      <span>
                                        {{ item.league.seriesName }} ·
                                        {{ item.league.ageCategory.name }}
                                        ({{ item.league.season.name }})
                                      </span>
                                    </div>
                                  </v-list-item>
                                  <v-list-item class="tw:m-h-10!">
                                    <div
                                      class="tw:flex tw:items-center tw:gap-2 tw:text-[12px]"
                                    >
                                      <icon-circle
                                        class="tw:text-[10px] tw:text-gray-400"
                                      />
                                      <span>
                                        {{ item.scheduledDate ?? "تاریخ نامشخص" }}
                                        <template v-if="item.scheduledTime">
                                          - {{ item.scheduledTime }}
                                        </template>
                                      </span>
                                    </div>
                                  </v-list-item>
                                  <v-list-item class="tw:m-h-10!">
                                    <div
                                      class="tw:flex tw:items-center tw:gap-2 tw:text-[12px]"
                                    >
                                      <icon-circle
                                        class="tw:text-[10px] tw:text-gray-400"
                                      />
                                      <span>
                                        وضعیت: {{ gameStatusLabel(item.status) }}
                                        <template
                                          v-if="item.resultType === 'FORFEIT'"
                                        >
                                          (فورفیت)
                                        </template>
                                      </span>
                                    </div>
                                  </v-list-item>
                                </v-list>
                              </v-menu>
                            </span>
                          </template>
                          <span class="tw:text-xs tw:p-2">اطلاعات بازی</span>
                        </v-tooltip>

                        <v-tooltip
                          v-if="hasPermission('competition.view')"
                          location="top"
                        >
                          <template #activator="{ props: tipProps }">
                            <span v-bind="tipProps">
                              <v-btn
                                size="small"
                                variant="text"
                                rounded="0"
                                class="tw:min-w-2! tw:border-s! tw:border-gray-300! tw:dark:border-gray-600!"
                                aria-label="صفحه لیگ"
                                @click="goToLeagueGames(item.leagueEditionId)"
                              >
                                <icon-layer class="tw:text-[16px]" />
                              </v-btn>
                            </span>
                          </template>
                          <span class="tw:text-xs tw:p-2">مشاهده صفحه لیگ</span>
                        </v-tooltip>

                        <v-tooltip
                          v-if="hasPermission('games.view')"
                          location="top"
                        >
                          <template #activator="{ props: tipProps }">
                            <span v-bind="tipProps">
                              <v-btn
                                size="small"
                                variant="text"
                                rounded="0"
                                class="tw:min-w-2! tw:border-s! tw:border-gray-300! tw:dark:border-gray-600!"
                                aria-label="صفحه مسابقه"
                                @click="
                                  goToGame(item.gameId, item.leagueEditionId)
                                "
                              >
                                <icon-clipboard
                                  v-if="
                                    item.status === 'LIVE' ||
                                    (item.status === 'FINISHED' &&
                                      item.resultType !== 'FORFEIT')
                                  "
                                  class="tw:text-[16px]"
                                />
                                <icon-view v-else class="tw:text-[16px]" />
                              </v-btn>
                            </span>
                          </template>
                          <span class="tw:text-xs tw:p-2">
                            {{
                              item.status === "LIVE"
                                ? "اسکورشیت زنده"
                                : item.status === "FINISHED" &&
                                    item.resultType !== "FORFEIT"
                                  ? "آمار و صفحه مسابقه"
                                  : "مشاهده صفحه مسابقه"
                            }}
                          </span>
                        </v-tooltip>
                      </div>
                    </div>
                  </v-card-text>
                </v-card>
            </div>
          </div>

          <!-- Left: Audit Alerts Card (3 spaces on lg+) -->
          <div class="tw:lg:col-span-3">
            <v-card class="tw:rounded-xl! tw:h-full!">
              <v-card-text class="tw:h-full! tw:flex! tw:flex-col!">
                <div
                  class="tw:flex tw:items-center tw:justify-between tw:gap-2 tw:mb-4!"
                >
                  <div
                    class="tw:flex tw:justify-start tw:items-center tw:gap-1.5 tw:text-secondary-dark tw:dark:text-white"
                  >
                    <icon-danger class="tw:text-[22px]" />
                    <div class="tw:text-[15px]! tw:font-bold!">
                      هشدارهای ممیزی
                    </div>
                  </div>
                </div>

                <div class="tw:flex tw:flex-col tw:gap-2.5">
                  <div
                    v-for="alert in alertCards"
                    :key="alert.key"
                    class="tw:p-3.5! tw:bg-gray-50 tw:dark:bg-gray-800 tw:border tw:border-gray-200 tw:dark:border-gray-600 tw:rounded-md tw:flex tw:justify-between tw:items-center tw:gap-2 tw:transition"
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
                      class="tw:text-gray-600 tw:dark:text-gray-300 tw:text-[12px]! tw:leading-5"
                    >
                      {{ alert.label }}
                    </span>
                    <span
                      class="tw:text-[15px]! tw:font-bold! tw:tabular-nums tw:shrink-0"
                      :class="
                        alert.count > 0
                          ? 'tw:text-orange-600 tw:dark:text-orange-400'
                          : 'tw:text-gray-800 tw:dark:text-gray-100'
                      "
                    >
                      {{ alert.count }}
                    </span>
                  </div>
                </div>

                <div
                  v-if="hasPermission('reports.audit.view')"
                  class="tw:mt-auto! tw:pt-4!"
                >
                  <v-btn
                    block
                    size="small"
                    variant="flat"
                    rounded="lg"
                    class="tw:bg-secondary-dark! tw:dark:bg-secondary-dark! tw:text-white!"
                    @click="router.push('/reports/audit')"
                  >
                    <span class="tw:text-[11px]">مشاهده گزارش ممیزی</span>
                    <icon-arrow-left class="tw:ms-1! tw:text-[16px]" />
                  </v-btn>
                </div>
              </v-card-text>
            </v-card>
          </div>
        </div>
      </template>
    </template>
  </div>
</template>

<script setup lang="ts">
import { useDisplay } from "vuetify";
import { useReportsStore } from "~/store/reports";
import type { AuditGameItem } from "~/store/reports/state";
import defaultTeamLogo from "~/assets/image/icon/team.png";
import iconBuilding from "~/components/icon/building.vue";
import iconCheckShield from "~/components/icon/checkShield.vue";
import iconUsers from "~/components/icon/users.vue";
import iconUserCircle from "~/components/icon/userCircle.vue";
import iconCup from "~/components/icon/cup.vue";
import iconDate from "~/components/icon/date.vue";
import iconChart from "~/components/icon/chart.vue";
import iconCheckDouble from "~/components/icon/checkDouble.vue";

type GameFilterTab = "live" | "upcoming" | "finished";

const router = useRouter();
const display = useDisplay();
const isMobile = computed(() => display.smAndDown.value);
const reportsStore = useReportsStore();
const { dashboard, dashboardLoading } = storeToRefs(reportsStore);
const { hasPermission } = usePermission();
const { setPageTitle } = usePageTitle();

watchEffect(() => {
  setPageTitle("داشبورد");
});

const activeGameTab = ref<GameFilterTab>("upcoming");
const userSelectedTab = ref(false);

const selectGameTab = (tab: GameFilterTab) => {
  userSelectedTab.value = true;
  activeGameTab.value = tab;
};

const pickDefaultTab = () => {
  if (userSelectedTab.value || !dashboard.value?.games) return;
  const { live, upcoming, finished } = dashboard.value.games;
  if (live.length > 0) {
    activeGameTab.value = "live";
  } else if (upcoming.length > 0) {
    activeGameTab.value = "upcoming";
  } else if (finished.length > 0) {
    activeGameTab.value = "finished";
  } else {
    activeGameTab.value = "upcoming";
  }
};

const refreshDashboard = async () => {
  await reportsStore.getDashboard();
  pickDefaultTab();
};

const overviewCards = computed(() => {
  const o = dashboard.value?.overview;
  if (!o) return [];
  return [
    {
      key: "orgs",
      label: "سازمان‌های فعال",
      value: o.activeOrganizationsCount,
      icon: iconBuilding,
      highlight: false,
    },
    {
      key: "teams",
      label: "تیم‌های فعال",
      value: o.activeTeamsCount,
      icon: iconCheckShield,
      highlight: false,
    },
    {
      key: "players",
      label: "بازیکنان فعال",
      value: o.activePlayersCount,
      icon: iconUsers,
      highlight: false,
    },
    {
      key: "coaches",
      label: "مربیان فعال",
      value: o.activeCoachesCount,
      icon: iconUserCircle,
      highlight: false,
    },
    {
      key: "openEditions",
      label: "دوره‌های در جریان",
      value: o.openEditionsCount,
      icon: iconCup,
      highlight: false,
    },
    {
      key: "regEditions",
      label: "در حال ثبت‌نام",
      value: o.registrationEditionsCount,
      icon: iconDate,
      highlight: false,
    },
    {
      key: "liveGames",
      label: "بازی‌های زنده",
      value: o.liveGamesCount,
      icon: iconChart,
      highlight: o.liveGamesCount > 0,
    },
    {
      key: "finishedGames",
      label: "بازی‌های تمام‌شده فصل",
      value: o.finishedGamesInActiveSeason,
      icon: iconCheckDouble,
      highlight: false,
    },
  ];
});

const alertCards = computed(() => {
  const a = dashboard.value?.auditAlerts;
  if (!a) return [];
  return [
    {
      key: "noStats",
      tab: "no-stats",
      label: "تمام‌شده بدون آمار",
      count: a.finishedWithoutStatsCount,
    },
    {
      key: "mismatch",
      tab: "mismatch",
      label: "مغایرت امتیاز باکس‌اسکور",
      count: a.scoreMismatchesCount,
    },
    {
      key: "overdue",
      tab: "overdue",
      label: "بازی‌های عقب‌افتاده",
      count: a.overdueScheduledCount,
    },
    {
      key: "forfeit",
      tab: "forfeit",
      label: "باخت‌های فورفیت",
      count: a.forfeitsCount,
    },
  ];
});

const gameFilterTabs = computed(() => {
  const g = dashboard.value?.games;
  return [
    {
      value: "live" as GameFilterTab,
      label: "در حال برگزاری",
      count: g?.live.length ?? 0,
    },
    {
      value: "upcoming" as GameFilterTab,
      label: "پیش‌رو",
      count: g?.upcoming.length ?? 0,
    },
    {
      value: "finished" as GameFilterTab,
      label: "برگزار شده",
      count: g?.finished.length ?? 0,
    },
  ];
});

const filteredGames = computed<AuditGameItem[]>(() => {
  const g = dashboard.value?.games;
  if (!g) return [];
  return (g[activeGameTab.value] ?? []).slice(0, 6);
});

const emptyGamesMessage = computed(() => {
  switch (activeGameTab.value) {
    case "live":
      return "در حال حاضر مسابقه‌ای در حال برگزاری نیست.";
    case "upcoming":
      return "مسابقه پیش‌رویی برنامه‌ریزی نشده است.";
    case "finished":
      return "هنوز مسابقه‌ای برگزار نشده است.";
  }
});

const isHomeWinner = (item: AuditGameItem) =>
  item.status === "FINISHED" &&
  item.homeScore !== null &&
  item.awayScore !== null &&
  item.homeScore > item.awayScore;

const isAwayWinner = (item: AuditGameItem) =>
  item.status === "FINISHED" &&
  item.homeScore !== null &&
  item.awayScore !== null &&
  item.awayScore > item.homeScore;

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
      return "info";
  }
};

const goToGame = (gameId: number, editionId: number) => {
  router.push({
    path: `/competition/games/${gameId}`,
    query: { editionId: String(editionId) },
  });
};

const goToLeagueGames = (editionId: number) => {
  router.push({
    path: "/competition",
    query: { leagueId: String(editionId), view: "games" },
  });
};

onMounted(async () => {
  if (hasPermission("reports.view")) {
    await reportsStore.getDashboard();
    pickDefaultTab();
  }
});
</script>
