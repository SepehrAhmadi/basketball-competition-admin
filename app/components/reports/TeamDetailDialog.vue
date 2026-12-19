<template>
  <v-dialog v-model="open" max-width="1100" dir="rtl" class="blur-dialog">
    <v-card rounded="lg">
      <v-card-title
        class="tw:bg-secondary-dark tw:dark:bg-primary-dark! tw:mb-3!"
      >
        <div class="tw:flex tw:justify-between tw:items-center">
          <div class="tw:invisible">
            <v-btn icon variant="plain" size="x-small" @click="open = false">
              <icon-close class="tw:text-[18px] tw:text-white!" />
            </v-btn>
          </div>
          <div class="tw:text-[14px]! tw:text-white tw:truncate">
            گزارش تفکیکی {{ teamDetail?.team.name ?? teamName ?? "" }}
            <template v-if="teamDetail">
              — {{ teamDetail.team.organization.name }}
            </template>
          </div>
          <div>
            <v-btn icon variant="plain" size="x-small" @click="open = false">
              <icon-close class="tw:text-[18px] tw:text-white!" />
            </v-btn>
          </div>
        </div>
      </v-card-title>

      <v-card-text class="tw:px-4! tw:pb-4! tw:pt-0!">
        <div
          v-if="teamDetailLoading"
          class="tw:flex tw:justify-center tw:py-16"
        >
          <v-progress-circular indeterminate color="primary" />
        </div>

        <template v-else-if="teamDetail">
          <!-- Minimal stat tiles matching LeagueStatsCard -->
          <v-row density="compact" class="tw:mb-4!">
            <v-col
              v-for="stat in summaryTiles"
              :key="stat.key"
              cols="6"
              sm="4"
              md="2"
            >
              <div
                class="tw:h-full! tw:p-3! tw:bg-gray-50 tw:dark:bg-gray-800 tw:border tw:border-gray-200 tw:dark:border-gray-600 tw:rounded-md tw:flex tw:flex-col tw:justify-center tw:items-center tw:gap-1"
              >
                <div
                  class="tw:text-gray-600 tw:dark:text-gray-300 tw:text-[11px]!"
                >
                  {{ stat.label }}
                </div>
                <div
                  :dir="stat.ltr ? 'ltr' : undefined"
                  class="tw:text-gray-800 tw:dark:text-gray-100 tw:text-[15px]! tw:font-bold! tw:tabular-nums"
                >
                  {{ stat.value }}
                </div>
              </div>
            </v-col>
          </v-row>

          <!-- Minimal segmented view switch -->
          <div class="tw:flex tw:justify-start tw:mb-3!">
            <div
              class="tw:inline-flex tw:items-stretch tw:overflow-hidden tw:rounded-lg tw:border tw:border-gray-300 tw:dark:border-gray-600"
            >
              <v-btn
                variant="text"
                rounded="0"
                size="small"
                class="tw:px-4!"
                :class="
                  activeTab === 'players'
                    ? 'tw:bg-secondary-dark! tw:text-white!'
                    : ''
                "
                @click="activeTab = 'players'"
              >
                <icon-users class="tw:text-[16px]" />
                <span class="tw:text-[12px] tw:ms-1!">
                  بازیکنان تیم ({{ teamDetail.players.length }})
                </span>
              </v-btn>
              <v-btn
                variant="text"
                rounded="0"
                size="small"
                class="tw:px-4! tw:border-s! tw:border-gray-300! tw:dark:border-gray-600!"
                :class="
                  activeTab === 'games'
                    ? 'tw:bg-secondary-dark! tw:text-white!'
                    : ''
                "
                @click="activeTab = 'games'"
              >
                <icon-cup class="tw:text-[16px]" />
                <span class="tw:text-[12px] tw:ms-1!">
                  بازی‌های تیم ({{ teamDetail.games.length }})
                </span>
              </v-btn>
            </div>
          </div>

          <GeneralDataTable
            v-if="activeTab === 'players'"
            v-model:page="playersPage"
            v-model:items-per-page="playersPageSize"
            :items="pagedPlayers"
            :headers="playerHeaders"
            :items-length="teamDetail.players.length"
            height="330"
          >
            <template #item="{ item, index }">
              <tr>
                <td>
                  <div class="tw:flex tw:justify-center tw:tabular-nums">
                    {{ (playersPage - 1) * playersPageSize + index + 1 }}
                  </div>
                </td>
                <td>
                  <div class="tw:flex tw:justify-center tw:text-nowrap!">
                    {{ item.fullName }}
                  </div>
                </td>
                <td>
                  <div class="tw:flex tw:justify-center tw:tabular-nums">
                    {{ item.gamesPlayed }}
                  </div>
                </td>
                <td>
                  <div class="tw:flex tw:justify-center tw:font-bold tw:tabular-nums">
                    {{ item.perGame.points }}
                  </div>
                </td>
                <td>
                  <div class="tw:flex tw:justify-center tw:tabular-nums">
                    {{ item.perGame.trb }}
                  </div>
                </td>
                <td>
                  <div class="tw:flex tw:justify-center tw:tabular-nums">
                    {{ item.perGame.ast }}
                  </div>
                </td>
                <td>
                  <div class="tw:flex tw:justify-center tw:tabular-nums">
                    {{ item.perGame.stl }}
                  </div>
                </td>
                <td>
                  <div class="tw:flex tw:justify-center tw:tabular-nums">
                    {{ item.perGame.blk }}
                  </div>
                </td>
                <td>
                  <div class="tw:flex tw:justify-center tw:tabular-nums">
                    {{ item.totals.fgPct !== null ? `${item.totals.fgPct}%` : "—" }}
                  </div>
                </td>
                <td>
                  <div class="tw:flex tw:justify-center tw:tabular-nums">
                    {{ item.totals.fg3Pct !== null ? `${item.totals.fg3Pct}%` : "—" }}
                  </div>
                </td>
                <td>
                  <div class="tw:flex tw:justify-center tw:tabular-nums">
                    {{ item.totals.ftPct !== null ? `${item.totals.ftPct}%` : "—" }}
                  </div>
                </td>
                <td>
                  <div class="tw:flex tw:justify-center tw:font-bold tw:tabular-nums">
                    {{ item.perGame.eff }}
                  </div>
                </td>
              </tr>
            </template>
          </GeneralDataTable>

          <GeneralDataTable
            v-else
            v-model:page="gamesPage"
            v-model:items-per-page="gamesPageSize"
            :items="pagedGames"
            :headers="gameHeaders"
            :items-length="teamDetail.games.length"
            height="330"
          >
            <template #item="{ item, index }">
              <tr>
                <td>
                  <div class="tw:flex tw:justify-center tw:tabular-nums">
                    {{ (gamesPage - 1) * gamesPageSize + index + 1 }}
                  </div>
                </td>
                <td>
                  <div class="tw:flex tw:justify-center tw:text-nowrap! tw:text-[12px]">
                    {{ item.scheduledDate ?? "—" }}
                  </div>
                </td>
                <td>
                  <div class="tw:flex tw:justify-center tw:text-nowrap! tw:text-[12px]">
                    {{ item.league.seriesName }} · {{ item.league.season.name }}
                  </div>
                </td>
                <td>
                  <div class="tw:flex tw:justify-center tw:text-nowrap!">
                    {{ item.opponent.name }}
                  </div>
                </td>
                <td>
                  <div class="tw:flex tw:justify-center tw:text-nowrap!">
                    <v-chip
                      size="x-small"
                      variant="tonal"
                      :color="
                        item.result === 'W'
                          ? 'success'
                          : item.result === 'L'
                            ? 'error'
                            : 'default'
                      "
                    >
                      <span dir="ltr" class="tw:tabular-nums">
                        {{ item.teamScore ?? "—" }} - {{ item.opponentScore ?? "—" }}
                      </span>
                    </v-chip>
                  </div>
                </td>
                <td>
                  <div class="tw:flex tw:justify-center tw:text-[12px]">
                    <v-chip size="x-small" variant="tonal">
                      {{ item.resultType === "FORFEIT" ? "فورفیت" : gameStatusLabel(item.status) }}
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
                          <icon-view class="tw:text-color-lighter tw:text-[20px]" />
                        </v-btn>
                      </template>
                      <span class="tw:text-xs tw:p-2">مشاهده اسکورشیت</span>
                    </v-tooltip>
                  </div>
                </td>
              </tr>
            </template>
          </GeneralDataTable>
        </template>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { useReportsStore } from "~/store/reports";
import type { AdminScopeFilter } from "~/store/reports/state";

const open = defineModel<boolean>({ default: false });

const props = defineProps<{
  teamId: number | null;
  teamName?: string;
  scope: AdminScopeFilter;
}>();

const router = useRouter();
const reportsStore = useReportsStore();
const { teamDetail, teamDetailLoading } = storeToRefs(reportsStore);
const { hasPermission } = usePermission();

const activeTab = ref<"players" | "games">("players");
const playersPage = ref(1);
const playersPageSize = ref(10);
const gamesPage = ref(1);
const gamesPageSize = ref(10);

const summaryTiles = computed(() => {
  const s = teamDetail.value?.summary;
  if (!s) return [];
  return [
    { key: "gp", label: "تعداد بازی", value: s.gamesPlayed, ltr: false },
    { key: "wl", label: "برد / باخت", value: `${s.wins} - ${s.losses}`, ltr: true },
    { key: "winPct", label: "درصد برد", value: s.winPct !== null ? `${s.winPct}%` : "—", ltr: false },
    { key: "ppgFor", label: "میانگین زده", value: s.ppgFor, ltr: false },
    { key: "ppgAgainst", label: "میانگین خورده", value: s.ppgAgainst, ltr: false },
    { key: "diff", label: "تفاضل میانگین", value: s.pointDiff > 0 ? `+${s.pointDiff}` : s.pointDiff, ltr: true },
  ];
});

const pagedPlayers = computed(() => {
  const list = teamDetail.value?.players ?? [];
  const start = (playersPage.value - 1) * playersPageSize.value;
  return list.slice(start, start + playersPageSize.value);
});

const pagedGames = computed(() => {
  const list = teamDetail.value?.games ?? [];
  const start = (gamesPage.value - 1) * gamesPageSize.value;
  return list.slice(start, start + gamesPageSize.value);
});

const playerHeaders = [
  { title: "ردیف", key: "row", align: "center", sortable: false },
  { title: "بازیکن", key: "name", align: "center", sortable: false },
  { title: "GP", key: "gp", align: "center", sortable: false },
  { title: "PPG", key: "ppg", align: "center", sortable: false },
  { title: "RPG", key: "rpg", align: "center", sortable: false },
  { title: "APG", key: "apg", align: "center", sortable: false },
  { title: "SPG", key: "spg", align: "center", sortable: false },
  { title: "BPG", key: "bpg", align: "center", sortable: false },
  { title: "FG%", key: "fg", align: "center", sortable: false },
  { title: "3P%", key: "fg3", align: "center", sortable: false },
  { title: "FT%", key: "ft", align: "center", sortable: false },
  { title: "EFF", key: "eff", align: "center", sortable: false },
];

const gameHeaders = computed(() => {
  const cols = [
    { title: "ردیف", key: "row", align: "center", sortable: false },
    { title: "تاریخ", key: "date", align: "center", sortable: false },
    { title: "لیگ / فصل", key: "league", align: "center", sortable: false },
    { title: "حریف", key: "opponent", align: "center", sortable: false },
    { title: "نتیجه", key: "result", align: "center", sortable: false },
    { title: "وضعیت", key: "status", align: "center", sortable: false },
  ];
  if (hasPermission("games.view")) {
    cols.push({ title: "عملیات", key: "actions", align: "center", sortable: false });
  }
  return cols;
});

const gameStatusLabel = (status: string) => {
  switch (status) {
    case "LIVE": return "در حال برگزاری";
    case "FINISHED": return "تمام‌شده";
    case "CANCELED": return "کنسل‌شده";
    default: return "برنامه‌ریزی‌شده";
  }
};

watch(
  () => [open.value, props.teamId],
  ([isOpen]) => {
    if (!isOpen || !props.teamId) return;
    activeTab.value = "players";
    playersPage.value = 1;
    gamesPage.value = 1;
    reportsStore.getTeamDetail(props.teamId, props.scope);
  },
);

const goToGame = (gameId: number, editionId: number) => {
  open.value = false;
  router.push({
    path: `/competition/games/${gameId}`,
    query: { editionId: String(editionId) },
  });
};
</script>
