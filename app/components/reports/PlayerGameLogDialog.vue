<template>
  <v-dialog v-model="open" width="90vw" max-width="90vw" dir="rtl" class="blur-dialog">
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
            ریز بازی‌های {{ player?.fullName ?? "" }}
            <template v-if="player?.team">
              — {{ player.team.name }}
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
        <GeneralDataTable
          v-model:page="page"
          v-model:items-per-page="pageSize"
          :items="playerGameLog"
          :headers="tableHeaders"
          :items-length="playerGameLogTotal"
          :loading="playerGameLogLoading"
          height="62vh"
          @update-options="onOptionsChange"
        >
          <template #item="{ item, index }">
            <tr>
              <td>
                <div class="tw:flex tw:justify-center tw:text-nowrap! tw:tabular-nums">
                  {{ (page - 1) * pageSize + index + 1 }}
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
                <div class="tw:flex tw:justify-center tw:text-nowrap! tw:text-[12px]">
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
                <div class="tw:flex tw:justify-center">
                  <icon-check-circle
                    v-if="item.isStarter"
                    class="tw:text-[16px] tw:text-green-600"
                  />
                  <span v-else class="tw:text-color-lighter">—</span>
                </div>
              </td>
              <td>
                <div class="tw:flex tw:justify-center tw:font-bold tw:tabular-nums">
                  {{ item.stats.points }}
                </div>
              </td>
              <td>
                <div class="tw:flex tw:justify-center tw:tabular-nums">
                  {{ item.stats.trb }}
                </div>
              </td>
              <td>
                <div class="tw:flex tw:justify-center tw:tabular-nums">
                  {{ item.stats.ast }}
                </div>
              </td>
              <td>
                <div class="tw:flex tw:justify-center tw:tabular-nums">
                  {{ item.stats.stl }}
                </div>
              </td>
              <td>
                <div class="tw:flex tw:justify-center tw:tabular-nums">
                  {{ item.stats.blk }}
                </div>
              </td>
              <td>
                <div class="tw:flex tw:justify-center tw:tabular-nums">
                  {{ item.stats.tov }}
                </div>
              </td>
              <td>
                <div class="tw:flex tw:justify-center tw:tabular-nums">
                  {{ item.stats.pf }}
                </div>
              </td>
              <td>
                <div class="tw:flex tw:justify-center tw:text-nowrap! tw:tabular-nums">
                  {{ item.stats.fgm }}/{{ item.stats.fga }}
                </div>
              </td>
              <td>
                <div class="tw:flex tw:justify-center tw:text-nowrap! tw:tabular-nums">
                  {{ item.stats.fg3m }}/{{ item.stats.fg3a }}
                </div>
              </td>
              <td>
                <div class="tw:flex tw:justify-center tw:text-nowrap! tw:tabular-nums">
                  {{ item.stats.ftm }}/{{ item.stats.fta }}
                </div>
              </td>
              <td>
                <div class="tw:flex tw:justify-center tw:font-bold tw:tabular-nums">
                  {{ item.stats.eff }}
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
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { useReportsStore } from "~/store/reports";
import type { AdminPlayerReportRow, AdminScopeFilter } from "~/store/reports/state";

const open = defineModel<boolean>({ default: false });

const props = defineProps<{
  player: AdminPlayerReportRow | null;
  scope: AdminScopeFilter;
}>();

const router = useRouter();
const reportsStore = useReportsStore();
const { playerGameLog, playerGameLogTotal, playerGameLogLoading } =
  storeToRefs(reportsStore);
const { hasPermission } = usePermission();

const page = ref(1);
const pageSize = ref(10);

const tableHeaders = computed(() => {
  const cols = [
    { title: "ردیف", key: "row", align: "center", sortable: false },
    { title: "تاریخ", key: "date", align: "center", sortable: false },
    { title: "لیگ / فصل", key: "league", align: "center", sortable: false },
    { title: "مقابل", key: "opponent", align: "center", sortable: false },
    { title: "نتیجه", key: "result", align: "center", sortable: false },
    { title: "فیکس", key: "starter", align: "center", sortable: false },
    { title: "PTS", key: "pts", align: "center", sortable: false },
    { title: "REB", key: "reb", align: "center", sortable: false },
    { title: "AST", key: "ast", align: "center", sortable: false },
    { title: "STL", key: "stl", align: "center", sortable: false },
    { title: "BLK", key: "blk", align: "center", sortable: false },
    { title: "TO", key: "tov", align: "center", sortable: false },
    { title: "PF", key: "pf", align: "center", sortable: false },
    { title: "FG", key: "fg", align: "center", sortable: false },
    { title: "3P", key: "fg3", align: "center", sortable: false },
    { title: "FT", key: "ft", align: "center", sortable: false },
    { title: "EFF", key: "eff", align: "center", sortable: false },
  ];
  if (hasPermission("games.view")) {
    cols.push({ title: "عملیات", key: "actions", align: "center", sortable: false });
  }
  return cols;
});

const fetchLog = () => {
  if (!props.player?.userId) return;
  reportsStore.getPlayerGameLog(props.player.userId, {
    ...props.scope,
    page: page.value,
    pageSize: pageSize.value,
  });
};

const onOptionsChange = (options: { page: number; itemsPerPage: number }) => {
  page.value = options.page;
  pageSize.value = options.itemsPerPage;
  fetchLog();
};

watch(
  () => [open.value, props.player?.userId],
  ([isOpen]) => {
    if (!isOpen || !props.player?.userId) return;
    page.value = 1;
    fetchLog();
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
