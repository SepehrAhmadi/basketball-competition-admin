<template>
  <v-card class="tw:rounded-xl! tw:mb-4!">
    <v-card-text class="tw:py-3!">
      <div
        class="tw:flex tw:flex-wrap tw:lg:flex-nowrap tw:items-center tw:gap-3"
      >
        <div class="tw:shrink-0">
          <BackBtn />
        </div>

        <div class="tw:flex-1 tw:min-w-[200px]">
          <v-autocomplete
            :model-value="modelValue"
            :items="items"
            item-title="label"
            item-value="value"
            variant="outlined"
            density="compact"
            hide-details
            dir="rtl"
            clearable
            no-filter
            :disabled="selectDisabled"
            no-data-text="موردی یافت نشد"
            @update:search="(t: string) => emit('search', t)"
            @update:model-value="(id: number | null) => emit('select', id)"
          >
            <template #label>
              <span class="tw:text-[12px]">انتخاب لیگ</span>
            </template>
            <template #item="{ props: itemProps, item }">
              <v-list-item v-bind="itemProps">
                <template #append>
                  <v-chip
                    v-if="item.status"
                    size="x-small"
                    variant="tonal"
                    :color="leagueStatusColor(item.status)"
                  >
                    {{ leagueStatusLabel(item.status) }}
                  </v-chip>
                </template>
              </v-list-item>
            </template>
          </v-autocomplete>
        </div>

        <ViewSwitch
          v-if="showViewSwitch"
          :model-value="activeView"
          :can-groups="canGroups"
          :can-games="canGames"
          :can-brackets="canBrackets"
          @update:model-value="emit('update:activeView', $event)"
        />

        <div class="tw:shrink-0">
          <v-tooltip text="بروزرسانی" location="bottom">
            <template #activator="{ props: tooltipProps }">
              <span v-bind="tooltipProps" class="tw:inline-flex">
                <v-btn
                  icon
                  variant="flat"
                  class="tw:bg-secondary-dark! tw:text-white! tw:rounded-md! tw:w-[40px]! tw:h-[40px]!"
                  aria-label="بروزرسانی"
                  :loading="refreshLoading"
                  :disabled="refreshDisabled || refreshLoading"
                  @click="emit('refresh')"
                >
                  <icon-refresh class="tw:text-[18px]" />
                </v-btn>
              </span>
            </template>
          </v-tooltip>
        </div>
      </div>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import BackBtn from "~/components/BackBtn.vue";
import ViewSwitch from "~/components/competition/league/ViewSwitch.vue";
import type { CompetitionView } from "~/composables/competition/types";
import { leagueStatusColor, leagueStatusLabel } from "~/utils/league/status";

withDefaults(
  defineProps<{
    modelValue: number | null;
    items: any[];
    selectDisabled: boolean;
    refreshDisabled: boolean;
    refreshLoading?: boolean;
    activeView?: CompetitionView;
    showViewSwitch?: boolean;
    canGroups?: boolean;
    canGames?: boolean;
    canBrackets?: boolean;
  }>(),
  {
    refreshLoading: false,
    activeView: "groups",
    showViewSwitch: false,
    canGroups: true,
    canGames: true,
    canBrackets: false,
  },
);

const emit = defineEmits<{
  (e: "select", id: number | null): void;
  (e: "search", text: string): void;
  (e: "refresh"): void;
  (e: "update:activeView", value: CompetitionView): void;
}>();
</script>
