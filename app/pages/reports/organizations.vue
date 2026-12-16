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

            <v-col cols="auto" class="tw:flex tw:items-center">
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
        </ReportsFilterBar>

        <!-- ── Table ── -->
        <v-row>
          <v-col cols="12">
            <GeneralDataTable
              v-model:page="page"
              v-model:items-per-page="pageSize"
              :items="organizationsList"
              :headers="tableHeaders"
              :items-length="organizationsTotal"
              :loading="organizationsLoading"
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
                        <icon-building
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
                      {{ item.city ?? "—" }}
                    </div>
                  </td>
                  <td>
                    <div class="tw:flex tw:justify-center tw:tabular-nums">
                      {{ item.activeTeamsCount }}
                    </div>
                  </td>
                  <td>
                    <div class="tw:flex tw:justify-center tw:tabular-nums">
                      {{ item.editionsCount }}
                    </div>
                  </td>
                  <td>
                    <div class="tw:flex tw:justify-center tw:tabular-nums">
                      {{ item.playersCount }}
                    </div>
                  </td>
                  <td>
                    <div class="tw:flex tw:justify-center tw:tabular-nums">
                      {{ item.coachesCount }}
                    </div>
                  </td>
                  <td>
                    <div class="tw:flex tw:justify-center tw:tabular-nums">
                      {{ item.gamesPlayed }}
                    </div>
                  </td>
                  <td>
                    <div class="tw:flex tw:justify-center tw:tabular-nums">
                      {{ item.wins }}
                    </div>
                  </td>
                  <td>
                    <div class="tw:flex tw:justify-center tw:tabular-nums">
                      {{ item.losses }}
                    </div>
                  </td>
                  <td>
                    <div class="tw:flex tw:justify-center tw:tabular-nums">
                      {{ item.forfeitLosses }}
                    </div>
                  </td>
                  <td>
                    <div class="tw:flex tw:justify-center tw:font-bold tw:tabular-nums">
                      {{ item.winPct !== null ? `${item.winPct}%` : "—" }}
                    </div>
                  </td>
                </tr>
              </template>
            </GeneralDataTable>
          </v-col>
        </v-row>
      </v-col>
    </v-row>
  </div>
</template>

<script setup lang="ts">
import { useReportsStore } from "~/store/reports";
import type { AdminScopeFilter } from "~/store/reports/state";

const reportsStore = useReportsStore();
const { organizationsList, organizationsTotal, organizationsLoading } =
  storeToRefs(reportsStore);
const { hasPermission } = usePermission();
const { setPageTitle } = usePageTitle();

watchEffect(() => {
  setPageTitle("گزارش سازمان‌ها");
});

const scope = ref<AdminScopeFilter>({
  seasonId: null,
  ageCategoryId: null,
  seriesId: null,
  editionId: null,
  dateFrom: null,
  dateTo: null,
});

const page = ref(1);
const pageSize = ref(10);
const search = ref("");
const sortBy = ref("winPct");
const sortDir = ref<"asc" | "desc">("desc");

const sortOptions = [
  { value: "winPct", label: "درصد برد (Win%)" },
  { value: "wins", label: "تعداد برد" },
  { value: "gamesPlayed", label: "تعداد بازی" },
  { value: "activeTeamsCount", label: "تعداد تیم فعال" },
  { value: "editionsCount", label: "تعداد دوره لیگ" },
  { value: "playersCount", label: "تعداد بازیکن" },
  { value: "coachesCount", label: "تعداد مربی" },
  { value: "name", label: "نام سازمان" },
];

const tableHeaders = [
  { title: "ردیف", key: "row", align: "center", sortable: false },
  { title: "لوگو", key: "logo", align: "center", sortable: false },
  { title: "سازمان", key: "name", align: "center", sortable: false },
  { title: "شهر", key: "city", align: "center", sortable: false },
  { title: "تیم فعال", key: "activeTeamsCount", align: "center", sortable: false },
  { title: "دوره لیگ", key: "editionsCount", align: "center", sortable: false },
  { title: "بازیکنان", key: "playersCount", align: "center", sortable: false },
  { title: "مربیان", key: "coachesCount", align: "center", sortable: false },
  { title: "بازی", key: "gamesPlayed", align: "center", sortable: false },
  { title: "برد", key: "wins", align: "center", sortable: false },
  { title: "باخت", key: "losses", align: "center", sortable: false },
  { title: "فورفیت", key: "forfeitLosses", align: "center", sortable: false },
  { title: "درصد برد", key: "winPct", align: "center", sortable: false },
];

const fetchOrganizations = () => {
  if (!hasPermission("reports.view")) return;
  reportsStore.getOrganizationsReport({
    ...scope.value,
    search: search.value?.trim() || undefined,
    sortBy: sortBy.value,
    sortDir: sortDir.value,
    page: page.value,
    pageSize: pageSize.value,
  });
};

const onFilterResetPage = () => {
  page.value = 1;
  fetchOrganizations();
};

let searchTimer: ReturnType<typeof setTimeout> | null = null;
const onSearchChange = () => {
  if (searchTimer) clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    page.value = 1;
    fetchOrganizations();
  }, 350);
};

const toggleSortDir = () => {
  sortDir.value = sortDir.value === "desc" ? "asc" : "desc";
  page.value = 1;
  fetchOrganizations();
};

const onOptionsChange = (options: { page: number; itemsPerPage: number }) => {
  page.value = options.page;
  pageSize.value = options.itemsPerPage;
  fetchOrganizations();
};

onMounted(() => {
  fetchOrganizations();
});

onBeforeUnmount(() => {
  if (searchTimer) clearTimeout(searchTimer);
});
</script>
