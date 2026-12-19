<template>
  <div>
    <div class="tw:flex tw:justify-end tw:mb-3!">
      <BackBtn />
    </div>

    <v-card
      class="tw:rounded-xl! tw:bg-white! tw:dark:bg-primary-dark! tw:mb-4!"
    >
      <v-card-text class="tw:p-4!">
        <v-row
          v-if="$slots.search || $slots['page-size']"
          density="comfortable"
          class="align-center justify-space-between"
        >
          <slot name="search" />
          <slot name="page-size" />
        </v-row>

        <!-- Primary single-row toolbar -->
        <v-row density="comfortable" class="align-center">
          <v-col cols="12">
            <v-row density="comfortable" class="align-center">
              <slot name="prepend" />

            <v-col cols="6" sm="4" md="2">
              <v-autocomplete
                v-model="local.seasonId"
                :items="dropdownStore.seasonsResult"
                item-title="label"
                item-value="value"
                variant="outlined"
                density="compact"
                hide-details
                clearable
                dir="rtl"
                no-data-text="موردی یافت نشد"
                @update:model-value="onUpstreamScopeChange"
              >
                <template #label>
                  <span class="tw:text-[12px]">فصل</span>
                </template>
              </v-autocomplete>
            </v-col>

            <v-col cols="6" sm="4" md="2">
              <v-autocomplete
                v-model="local.ageCategoryId"
                :items="dropdownStore.ageCategoriesResult"
                item-title="label"
                item-value="value"
                variant="outlined"
                density="compact"
                hide-details
                clearable
                dir="rtl"
                no-data-text="موردی یافت نشد"
                @update:model-value="onAgeCategoryChange"
              >
                <template #label>
                  <span class="tw:text-[12px]">رده سنی</span>
                </template>
              </v-autocomplete>
            </v-col>

            <slot name="inline" />

            <v-col cols="auto" class="tw:flex tw:items-center tw:gap-2">
              <div
                class="tw:inline-flex tw:h-10! tw:items-stretch tw:overflow-hidden tw:rounded-lg tw:border tw:border-gray-300 tw:dark:border-gray-600"
              >
                <v-btn
                  variant="text"
                  rounded="0"
                  class="tw:h-full! tw:px-3.5!"
                  :class="
                    expanded || advancedActiveCount > 0
                      ? 'tw:bg-secondary-dark! tw:text-white!'
                      : ''
                  "
                  @click="expanded = !expanded"
                >
                  <icon-filter class="tw:text-[16px]" />
                  <span class="tw:text-[12px] tw:ms-1!">فیلترها</span>
                  <span
                    v-if="advancedActiveCount > 0"
                    class="tw:text-[11px] tw:ms-1! tw:opacity-80 tw:tabular-nums"
                  >
                    ({{ advancedActiveCount }})
                  </span>
                  <icon-arrow-down
                    class="tw:text-[15px] tw:ms-1! tw:transition"
                    :class="{ 'tw:rotate-180': expanded }"
                  />
                </v-btn>
              </div>

              <v-tooltip v-if="hasActiveFilter" location="top">
                <template #activator="{ props }">
                  <div
                    v-bind="props"
                    class="tw:inline-flex tw:h-10! tw:items-stretch tw:overflow-hidden tw:rounded-lg tw:border tw:border-gray-300 tw:dark:border-gray-600"
                  >
                    <v-btn
                      variant="text"
                      rounded="0"
                      class="tw:h-full! tw:min-w-10! tw:px-2.5!"
                      @click="resetAll"
                    >
                      <icon-close-circle class="tw:text-[18px]" />
                    </v-btn>
                  </div>
                </template>
                <span class="tw:text-xs tw:p-2">پاک‌سازی فیلترها</span>
              </v-tooltip>
            </v-col>
          </v-row>
        </v-col>
      </v-row>

      <!-- Collapsible advanced filters inside the same white card -->
      <v-expand-transition>
        <div v-show="expanded">
          <v-divider class="tw:my-4!" />
          <v-row density="comfortable" class="align-center">
            <v-col cols="12" sm="6" md="3" lg="2">
              <v-autocomplete
                v-model="local.seriesId"
                :items="filteredSeries"
                item-title="label"
                item-value="value"
                variant="outlined"
                density="compact"
                hide-details
                clearable
                dir="rtl"
                @update:model-value="onSeriesChange"
              >
                <template #label>
                  <span class="tw:text-[12px]">لیگ</span>
                </template>
              </v-autocomplete>
            </v-col>

            <v-col cols="12" sm="6" md="3" lg="2">
              <v-autocomplete
                v-model="local.editionId"
                :items="filteredEditions"
                item-title="label"
                item-value="value"
                variant="outlined"
                density="compact"
                hide-details
                clearable
                dir="rtl"
                @update:model-value="emitChange"
              >
                <template #label>
                  <span class="tw:text-[12px]">دوره لیگ</span>
                </template>
              </v-autocomplete>
            </v-col>

            <v-col v-if="showOrganization" cols="12" sm="6" md="3" lg="2">
              <v-autocomplete
                v-model="local.organizationId"
                :items="dropdownStore.organizationsResult"
                item-title="label"
                item-value="value"
                variant="outlined"
                density="compact"
                hide-details
                clearable
                dir="rtl"
                @update:model-value="onOrganizationChange"
              >
                <template #label>
                  <span class="tw:text-[12px]">باشگاه / سازمان</span>
                </template>
              </v-autocomplete>
            </v-col>

            <v-col v-if="showTeam" cols="12" sm="6" md="3" lg="2">
              <v-autocomplete
                v-model="local.teamId"
                :items="filteredTeams"
                item-title="label"
                item-value="value"
                variant="outlined"
                density="compact"
                hide-details
                clearable
                dir="rtl"
                @update:model-value="emitChange"
              >
                <template #label>
                  <span class="tw:text-[12px]">تیم</span>
                </template>
              </v-autocomplete>
            </v-col>

            <v-col v-if="showDates" cols="6" sm="6" md="3" lg="2">
              <div class="tw:relative!">
                <label
                  v-if="local.dateFrom"
                  class="tw:text-[11px] tw:absolute! tw:bg-white! tw:dark:bg-primary-dark! tw:start-3 tw:-top-2 tw:z-10! tw-text-color-reverse"
                >
                  از تاریخ
                </label>
                <date-picker
                  v-model="local.dateFrom"
                  simple
                  clearable
                  placeholder="از تاریخ"
                  format="jYYYY/jMM/jDD"
                  display-format="jYYYY/jMM/jDD"
                  class="default-scroll tw:text-gray-300! tw:text-[13px]! tw:text-center!"
                  color="#1d202e"
                  @change="emitChange"
                />
              </div>
            </v-col>

            <v-col v-if="showDates" cols="6" sm="6" md="3" lg="2">
              <div class="tw:relative!">
                <label
                  v-if="local.dateTo"
                  class="tw:text-[11px] tw:absolute! tw:bg-white! tw:dark:bg-primary-dark! tw:start-3 tw:-top-2 tw:z-10! tw-text-color-reverse"
                >
                  تا تاریخ
                </label>
                <date-picker
                  v-model="local.dateTo"
                  simple
                  clearable
                  placeholder="تا تاریخ"
                  format="jYYYY/jMM/jDD"
                  display-format="jYYYY/jMM/jDD"
                  class="default-scroll tw:text-gray-300! tw:text-[13px]! tw:text-center!"
                  color="#1d202e"
                  @change="emitChange"
                />
              </div>
            </v-col>

            <slot name="extra" />
          </v-row>
        </div>
      </v-expand-transition>
    </v-card-text>
  </v-card>
  </div>
</template>

<script setup lang="ts">
import { useApi } from "~/composables/useApi";
import { useDropdownStore } from "~/store/dropdown";
import type { AdminScopeFilter } from "~/store/reports/state";

const props = withDefaults(
  defineProps<{
    modelValue: AdminScopeFilter;
    showOrganization?: boolean;
    showTeam?: boolean;
    showDates?: boolean;
  }>(),
  {
    showOrganization: false,
    showTeam: false,
    showDates: true,
  },
);

const emit = defineEmits<{
  (e: "update:modelValue", value: AdminScopeFilter): void;
  (e: "change", value: AdminScopeFilter): void;
}>();

const dropdownStore = useDropdownStore();
const { hasPermission } = usePermission();

const expanded = ref(false);
const local = ref<AdminScopeFilter>({ ...props.modelValue });

watch(
  () => props.modelValue,
  (next) => {
    local.value = { ...next };
  },
  { deep: true },
);

const publicSeriesFallback = ref<
  { value: number; label: string; ageCategoryId?: number }[]
>([]);
const publicEditionsFallback = ref<
  {
    value: number;
    label: string;
    seasonId?: number;
    ageCategoryId?: number;
    seriesId?: number;
  }[]
>([]);

const seriesItems = computed(() =>
  dropdownStore.leagueSeriesResult.length > 0
    ? dropdownStore.leagueSeriesResult
    : publicSeriesFallback.value,
);

const editionItems = computed(() =>
  dropdownStore.leaguesResult.length > 0
    ? dropdownStore.leaguesResult
    : publicEditionsFallback.value,
);

const filteredSeries = computed(() => {
  if (!local.value.ageCategoryId) return seriesItems.value;
  return seriesItems.value.filter(
    (s) =>
      s.ageCategoryId === undefined ||
      s.ageCategoryId === local.value.ageCategoryId,
  );
});

const filteredEditions = computed(() =>
  editionItems.value.filter((ed) => {
    if (local.value.seasonId && ed.seasonId && ed.seasonId !== local.value.seasonId) {
      return false;
    }
    if (
      local.value.ageCategoryId &&
      ed.ageCategoryId &&
      ed.ageCategoryId !== local.value.ageCategoryId
    ) {
      return false;
    }
    if (local.value.seriesId && ed.seriesId && ed.seriesId !== local.value.seriesId) {
      return false;
    }
    return true;
  }),
);

const filteredTeams = computed(() =>
  dropdownStore.teamsResult.filter((t) => {
    if (
      local.value.organizationId &&
      t.organizationId !== undefined &&
      t.organizationId !== local.value.organizationId
    ) {
      return false;
    }
    if (
      local.value.ageCategoryId &&
      t.ageCategoryId !== undefined &&
      t.ageCategoryId !== local.value.ageCategoryId
    ) {
      return false;
    }
    return true;
  }),
);

const advancedActiveCount = computed(() => {
  let count = 0;
  if (local.value.seriesId) count += 1;
  if (local.value.editionId) count += 1;
  if (local.value.organizationId) count += 1;
  if (local.value.teamId) count += 1;
  if (local.value.dateFrom) count += 1;
  if (local.value.dateTo) count += 1;
  return count;
});

const hasActiveFilter = computed(() =>
  Boolean(
    local.value.seasonId ||
      local.value.ageCategoryId ||
      advancedActiveCount.value > 0,
  ),
);

const emitChange = () => {
  const payload = { ...local.value };
  emit("update:modelValue", payload);
  emit("change", payload);
};

const clearInvalidEdition = () => {
  if (
    local.value.editionId &&
    !filteredEditions.value.some((ed) => ed.value === local.value.editionId)
  ) {
    local.value.editionId = null;
  }
};

const onUpstreamScopeChange = () => {
  clearInvalidEdition();
  emitChange();
};

const onAgeCategoryChange = () => {
  if (
    local.value.seriesId &&
    !filteredSeries.value.some((s) => s.value === local.value.seriesId)
  ) {
    local.value.seriesId = null;
  }
  if (
    local.value.teamId &&
    !filteredTeams.value.some((t) => t.value === local.value.teamId)
  ) {
    local.value.teamId = null;
  }
  clearInvalidEdition();
  emitChange();
};

const onSeriesChange = () => {
  clearInvalidEdition();
  emitChange();
};

const onOrganizationChange = () => {
  if (
    local.value.teamId &&
    !filteredTeams.value.some((t) => t.value === local.value.teamId)
  ) {
    local.value.teamId = null;
  }
  emitChange();
};

const resetAll = () => {
  local.value = {
    seasonId: null,
    ageCategoryId: null,
    seriesId: null,
    editionId: null,
    organizationId: null,
    teamId: null,
    dateFrom: null,
    dateTo: null,
  };
  emitChange();
};

onMounted(() => {
  const axios = useApi();
  dropdownStore.getSeasons({ pageSize: 100 });
  dropdownStore.getAgeCategoriesDropdown({ pageSize: 100 });
  if (props.showOrganization) {
    dropdownStore.getOrganizationDropdown({ pageSize: 100 });
  }
  if (props.showTeam) {
    dropdownStore.getTeamsDropdown({ pageSize: 100 });
  }

  if (hasPermission("league-series.view") || hasPermission("leagues.view")) {
    dropdownStore.getLeagueSeriesDropdown({ pageSize: 100 });
  } else {
    axios
      .get("/league-series", { params: { pageSize: 100 } })
      .then((res) => {
        const items = res.data?.data?.items ?? [];
        publicSeriesFallback.value = items.map((item: any) => ({
          value: Number(item.id),
          label: String(item.name ?? ""),
          ageCategoryId: item.ageCategory?.id
            ? Number(item.ageCategory.id)
            : undefined,
        }));
      })
      .catch(() => {});
  }

  if (
    hasPermission("leagues.view") ||
    hasPermission("competition.view") ||
    hasPermission("groups.view") ||
    hasPermission("games.view")
  ) {
    dropdownStore.getLeagueDropdown({ pageSize: 100 });
  } else {
    axios
      .get("/league-editions", { params: { pageSize: 100 } })
      .then((res) => {
        const items = res.data?.data?.items ?? [];
        publicEditionsFallback.value = items.map((item: any) => ({
          value: Number(item.id),
          label: [item.series?.name, item.season?.name, item.ageCategory?.name]
            .filter(Boolean)
            .join(" — "),
          seriesId: item.series?.id ? Number(item.series.id) : undefined,
          seasonId: item.season?.id ? Number(item.season.id) : undefined,
          ageCategoryId: item.ageCategory?.id
            ? Number(item.ageCategory.id)
            : undefined,
        }));
      })
      .catch(() => {});
  }
});
</script>
