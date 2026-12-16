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
        <ReportsFilterBar
          v-model="scope"
          show-organization
          show-dates
          @change="onFilterResetPage"
        >
          <template #search>
            <v-col cols="12" md="6" lg="5" xl="4">
              <v-text-field
                v-model="search"
                variant="outlined"
                density="compact"
                hide-details
                clearable
                dir="rtl"
                @update:model-value="onSearchChange"
              >
                <template #label>
                  <span class="tw:text-[12px]">جستجو</span>
                </template>
                <template #prepend-inner>
                  <icon-magnify class="tw:text-[18px] tw:text-color-lighter" />
                </template>
              </v-text-field>
            </v-col>
          </template>

          <template #page-size>
            <v-col cols="6" sm="3" md="1">
              <TablePageSize v-model="pageSize" />
            </v-col>
          </template>

          <template #inline>
            <v-col cols="6" sm="4" md="2">
              <v-autocomplete
                v-model="sortBy"
                :items="sortOptions"
                item-title="label"
                item-value="value"
                variant="outlined"
                density="compact"
                hide-details
                dir="rtl"
                no-data-text="موردی یافت نشد"
                @update:model-value="onFilterResetPage"
              >
                <template #label>
                  <span class="tw:text-[12px]">مرتب‌سازی</span>
                </template>
              </v-autocomplete>
            </v-col>

            <v-col cols="auto" class="tw:flex tw:items-center tw:gap-2">
              <div
                class="tw:inline-flex tw:h-10! tw:items-stretch tw:overflow-hidden tw:rounded-lg tw:border tw:border-gray-300 tw:dark:border-gray-600"
              >
                <v-btn
                  variant="text"
                  rounded="0"
                  class="tw:h-full! tw:px-3.5!"
                  :class="
                    mode === 'perGame'
                      ? 'tw:bg-secondary-dark! tw:text-white!'
                      : ''
                  "
                  @click="setMode('perGame')"
                >
                  <span class="tw:text-[12px]">میانگین</span>
                </v-btn>
                <v-btn
                  variant="text"
                  rounded="0"
                  class="tw:h-full! tw:px-3.5! tw:border-s! tw:border-gray-300! tw:dark:border-gray-600!"
                  :class="
                    mode === 'total'
                      ? 'tw:bg-secondary-dark! tw:text-white!'
                      : ''
                  "
                  @click="setMode('total')"
                >
                  <span class="tw:text-[12px]">مجموع</span>
                </v-btn>
              </div>

              <div
                class="tw:inline-flex tw:h-10! tw:items-stretch tw:overflow-hidden tw:rounded-lg tw:border tw:border-gray-300 tw:dark:border-gray-600"
              >
                <v-btn
                  variant="text"
                  rounded="0"
                  class="tw:h-full! tw:px-3.5!"
                  @click="toggleSortDir"
                >
                  <icon-arrow-down
                    class="tw:text-[16px] tw:transition"
                    :class="{ 'tw:rotate-180': sortDir === 'asc' }"
                  />
                  <span class="tw:text-[12px] tw:ms-1!">
                    {{ sortDir === "desc" ? "نزولی" : "صعودی" }}
                  </span>
                </v-btn>
              </div>
            </v-col>
          </template>

          <template #extra>
            <v-col cols="6" sm="4" md="2">
              <v-text-field
                v-model.number="minGames"
                type="number"
                min="1"
                variant="outlined"
                density="compact"
                hide-details
                dir="ltr"
                @update:model-value="onFilterResetPage"
              >
                <template #label>
                  <span class="tw:text-[12px]">حداقل بازی</span>
                </template>
              </v-text-field>
            </v-col>
          </template>
        </ReportsFilterBar>

        <!-- ── Table ── -->
        <v-row>
          <v-col cols="12">
            <GeneralDataTable
              v-model:page="page"
              v-model:items-per-page="pageSize"
              :items="teamsList"
              :headers="tableHeaders"
              :items-length="teamsTotal"
              :loading="teamsLoading"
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
                    <div class="tw:flex tw:justify-center">
                      <v-avatar
                        size="34"
                        class="tw:bg-gray-100! tw:dark:bg-gray-700! tw:rounded-sm!"
                      >
                        <v-img v-if="item.logoUrl" :src="item.logoUrl" cover />
                        <icon-box
                          v-else
                          class="tw:text-[18px] tw:text-color-lighter"
                        />
                      </v-avatar>
                    </div>
                  </td>
                  <td>
                    <div class="tw:flex tw:justify-center tw:text-nowrap!">
                      {{ item.name }}
                    </div>
                  </td>
                  <td>
                    <div class="tw:flex tw:justify-center tw:text-nowrap! tw:text-[12px]">
                      {{ item.organization.name }}
                    </div>
                  </td>
                  <td>
                    <div class="tw:flex tw:justify-center tw:text-nowrap!">
                      <v-chip
                        v-if="item.ageCategory"
                        size="x-small"
                        variant="tonal"
                      >
                        {{ item.ageCategory.name }}
                      </v-chip>
                      <span v-else>—</span>
                    </div>
                  </td>
                  <td>
                    <div class="tw:flex tw:justify-center tw:tabular-nums">
                      {{ item.summary.gamesPlayed }}
                    </div>
                  </td>
                  <td>
                    <div class="tw:flex tw:justify-center tw:tabular-nums">
                      {{ item.summary.wins }}
                    </div>
                  </td>
                  <td>
                    <div class="tw:flex tw:justify-center tw:tabular-nums">
                      {{ item.summary.losses }}
                    </div>
                  </td>
                  <td>
                    <div class="tw:flex tw:justify-center tw:tabular-nums">
                      {{ item.summary.forfeitLosses }}
                    </div>
                  </td>
                  <td>
                    <div class="tw:flex tw:justify-center tw:font-bold tw:tabular-nums">
                      {{
                        item.summary.winPct !== null
                          ? `${item.summary.winPct}%`
                          : "—"
                      }}
                    </div>
                  </td>
                  <td>
                    <div class="tw:flex tw:justify-center tw:tabular-nums">
                      {{
                        mode === "perGame"
                          ? item.summary.ppgFor
                          : item.summary.pointsFor
                      }}
                    </div>
                  </td>
                  <td>
                    <div class="tw:flex tw:justify-center tw:tabular-nums">
                      {{
                        mode === "perGame"
                          ? item.summary.ppgAgainst
                          : item.summary.pointsAgainst
                      }}
                    </div>
                  </td>
                  <td>
                    <div
                      dir="ltr"
                      class="tw:flex tw:justify-center tw:font-semibold tw:tabular-nums"
                    >
                      {{
                        item.summary.pointDiff > 0
                          ? `+${item.summary.pointDiff}`
                          : item.summary.pointDiff
                      }}
                    </div>
                  </td>
                  <td>
                    <div class="tw:flex tw:justify-center tw:tabular-nums">
                      {{ statVal(item, "trb") }}
                    </div>
                  </td>
                  <td>
                    <div class="tw:flex tw:justify-center tw:tabular-nums">
                      {{ statVal(item, "ast") }}
                    </div>
                  </td>
                  <td>
                    <div class="tw:flex tw:justify-center tw:tabular-nums">
                      {{ statVal(item, "stl") }}
                    </div>
                  </td>
                  <td>
                    <div class="tw:flex tw:justify-center tw:tabular-nums">
                      {{ statVal(item, "blk") }}
                    </div>
                  </td>
                  <td>
                    <div class="tw:flex tw:justify-center tw:tabular-nums">
                      {{
                        item.summary.totals.fgPct !== null
                          ? `${item.summary.totals.fgPct}%`
                          : "—"
                      }}
                    </div>
                  </td>
                  <td>
                    <div class="tw:flex tw:justify-center tw:tabular-nums">
                      {{
                        item.summary.totals.fg3Pct !== null
                          ? `${item.summary.totals.fg3Pct}%`
                          : "—"
                      }}
                    </div>
                  </td>
                  <td>
                    <div class="tw:flex tw:justify-center tw:font-bold tw:tabular-nums">
                      {{ statVal(item, "eff") }}
                    </div>
                  </td>
                  <td>
                    <div class="tw:flex tw:justify-center tw:items-center">
                      <v-tooltip location="top">
                        <template #activator="{ props }">
                          <v-btn
                            v-bind="props"
                            size="x-small"
                            variant="plain"
                            rounded="pill"
                            @click="openDetail(item)"
                          >
                            <icon-view
                              class="tw:text-color-lighter tw:text-[21px]"
                            />
                          </v-btn>
                        </template>
                        <span class="tw:text-xs tw:p-2">مشاهده جزئیات تیم</span>
                      </v-tooltip>
                    </div>
                  </td>
                </tr>
              </template>
            </GeneralDataTable>
          </v-col>
        </v-row>

        <ReportsTeamDetailDialog
          v-model="detailOpen"
          :team-id="selectedTeam?.teamId ?? null"
          :team-name="selectedTeam?.name"
          :scope="scope"
        />
      </v-col>
    </v-row>
  </div>
</template>

<script setup lang="ts">
import { useReportsStore } from "~/store/reports";
import type {
  AdminScopeFilter,
  AdminTeamReportRow,
  PerGameStatAverages,
  ReportDisplayMode,
} from "~/store/reports/state";

const reportsStore = useReportsStore();
const { teamsList, teamsTotal, teamsLoading } = storeToRefs(reportsStore);
const { hasPermission } = usePermission();
const { setPageTitle } = usePageTitle();

watchEffect(() => {
  setPageTitle("گزارش تیم‌ها");
});

const scope = ref<AdminScopeFilter>({
  seasonId: null,
  ageCategoryId: null,
  seriesId: null,
  editionId: null,
  organizationId: null,
  teamId: null,
  dateFrom: null,
  dateTo: null,
});

const page = ref(1);
const pageSize = ref(10);
const search = ref("");
const minGames = ref(1);
const mode = ref<ReportDisplayMode>("perGame");
const sortBy = ref("winPct");
const sortDir = ref<"asc" | "desc">("desc");

const detailOpen = ref(false);
const selectedTeam = ref<AdminTeamReportRow | null>(null);

const sortOptions = [
  { value: "winPct", label: "درصد برد (Win%)" },
  { value: "wins", label: "تعداد برد" },
  { value: "ppgFor", label: "امتیاز زده" },
  { value: "ppgAgainst", label: "امتیاز خورده" },
  { value: "pointDiff", label: "تفاضل امتیاز" },
  { value: "trb", label: "ریباند (REB)" },
  { value: "ast", label: "پاس گل (AST)" },
  { value: "fgPct", label: "شوت کل (FG%)" },
  { value: "fg3Pct", label: "۳ امتیازی (3P%)" },
  { value: "eff", label: "کارایی (EFF)" },
  { value: "gp", label: "تعداد بازی (GP)" },
  { value: "forfeitLosses", label: "باخت فورفیت" },
  { value: "name", label: "نام تیم" },
];

const tableHeaders = [
  { title: "ردیف", key: "row", align: "center", sortable: false },
  { title: "لوگو", key: "logo", align: "center", sortable: false },
  { title: "تیم", key: "name", align: "center", sortable: false },
  { title: "سازمان", key: "org", align: "center", sortable: false },
  { title: "رده سنی", key: "age", align: "center", sortable: false },
  { title: "GP", key: "gp", align: "center", sortable: false },
  { title: "W", key: "wins", align: "center", sortable: false },
  { title: "L", key: "losses", align: "center", sortable: false },
  { title: "FF", key: "forfeitLosses", align: "center", sortable: false },
  { title: "Win%", key: "winPct", align: "center", sortable: false },
  { title: "امتیاز زده", key: "ppgFor", align: "center", sortable: false },
  { title: "امتیاز خورده", key: "ppgAgainst", align: "center", sortable: false },
  { title: "تفاضل", key: "pointDiff", align: "center", sortable: false },
  { title: "REB", key: "trb", align: "center", sortable: false },
  { title: "AST", key: "ast", align: "center", sortable: false },
  { title: "STL", key: "stl", align: "center", sortable: false },
  { title: "BLK", key: "blk", align: "center", sortable: false },
  { title: "FG%", key: "fgPct", align: "center", sortable: false },
  { title: "3P%", key: "fg3Pct", align: "center", sortable: false },
  { title: "EFF", key: "eff", align: "center", sortable: false },
  { title: "عملیات", key: "actions", align: "center", sortable: false },
];

const statVal = (item: AdminTeamReportRow, key: keyof PerGameStatAverages) =>
  mode.value === "perGame"
    ? item.summary.perGame[key]
    : item.summary.totals[key];

const fetchTeams = () => {
  if (!hasPermission("reports.view")) return;
  const safeMinGames = Number(minGames.value) >= 1 ? Number(minGames.value) : 1;
  reportsStore.getTeamsReport({
    ...scope.value,
    minGames: safeMinGames,
    search: search.value?.trim() || undefined,
    mode: mode.value,
    sortBy: sortBy.value,
    sortDir: sortDir.value,
    page: page.value,
    pageSize: pageSize.value,
  });
};

const onFilterResetPage = () => {
  page.value = 1;
  fetchTeams();
};

const setMode = (next: ReportDisplayMode) => {
  if (mode.value === next) return;
  mode.value = next;
  fetchTeams();
};

let searchTimer: ReturnType<typeof setTimeout> | null = null;
const onSearchChange = () => {
  if (searchTimer) clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    page.value = 1;
    fetchTeams();
  }, 350);
};

const toggleSortDir = () => {
  sortDir.value = sortDir.value === "desc" ? "asc" : "desc";
  page.value = 1;
  fetchTeams();
};

const onOptionsChange = (options: { page: number; itemsPerPage: number }) => {
  page.value = options.page;
  pageSize.value = options.itemsPerPage;
  fetchTeams();
};

const openDetail = (team: AdminTeamReportRow) => {
  selectedTeam.value = team;
  detailOpen.value = true;
};

onMounted(() => {
  fetchTeams();
});

onBeforeUnmount(() => {
  if (searchTimer) clearTimeout(searchTimer);
});
</script>
