<template>
  <div class="tw:h-full tw:flex tw:flex-col tw:gap-2.5 tw:min-h-0">
    <!-- Action Pad Card (compact) -->
    <v-card rounded="lg" class="tw:p-1.5! tw:shrink-0">
      <div
        class="tw:flex tw:items-center tw:justify-between tw:gap-1.5 tw:px-2! tw:py-1! tw:mb-1.5! tw:rounded-md tw:bg-gray-50 tw:dark:bg-gray-800 tw:border tw:border-gray-200 tw:dark:border-gray-600"
      >
        <span class="tw:inline-flex tw:items-center tw:gap-1 tw:text-[11px] tw:text-color-lighter">
          <icon-user class="tw:text-[14px]" />
          <span>بازیکن فعال:</span>
        </span>
        <span
          v-if="selectedPlayer"
          class="tw:text-[12px] tw:font-bold tw:truncate"
        >
          {{ selectedPlayer.jerseyNumber ?? "—" }} · {{ selectedPlayer.fullName }}
          <span class="tw:font-normal tw:text-color-lighter">
            ({{ selectedPlayer.teamName }})
          </span>
        </span>
        <span v-else class="tw:text-[12px] tw:text-color-lighter">
          یک بازیکن را انتخاب کنید
        </span>
      </div>

      <div
        v-if="groupedActions.length === 0"
        class="tw:flex tw:flex-col tw:items-center tw:gap-2 tw:py-4! tw:text-center"
      >
        <div class="tw:text-[11px] tw:text-color-lighter">
          لیست رویدادها دریافت نشد.
        </div>
        <v-btn
          size="x-small"
          variant="outlined"
          class="tw:rounded-md! tw:text-[11px]!"
          :loading="reloadingEvents"
          :disabled="reloadingEvents"
          @click="emit('reload-events')"
        >
          <icon-refresh class="tw:text-[14px] tw:ml-1!" />
          <span>دریافت مجدد</span>
        </v-btn>
      </div>

      <div v-else class="tw:space-y-1.5">
        <div
          v-for="section in groupedActions"
          :key="section.key"
          class="tw:py-0.5!"
        >
          <div class="tw:text-[10px] tw:text-color-lighter tw:mb-0.5!">
            {{ section.title }}
          </div>
          <div class="tw:grid tw:gap-1.5" :class="section.colsClass">
            <v-btn
              v-for="item in section.items"
              :key="item.value"
              size="x-small"
              density="compact"
              variant="outlined"
              class="tw:h-6! tw:min-w-0! tw:px-1.5! tw:rounded-md! tw:border-gray-300! tw:dark:border-gray-600! tw:bg-gray-50! tw:dark:bg-gray-800! tw:text-[10.5px]! tw:font-medium! tw:normal-case!"
              :disabled="btnDisabled"
              @click="emit('record', item.value)"
            >
              {{ item.label }}
            </v-btn>
          </div>
        </div>
      </div>
    </v-card>

    <!-- Recent Events Mini-Log (fills remaining height down to bottom of viewport) -->
    <v-card rounded="lg" class="tw:p-2! tw:flex-1 tw:min-h-0 tw:flex tw:flex-col">
      <div
        class="tw:flex tw:items-center tw:justify-between tw:pb-1.5! tw:mb-1.5! tw:border-b tw:border-gray-200 tw:dark:border-gray-700 tw:shrink-0"
      >
        <div class="tw:flex tw:items-center tw:gap-1.5">
          <icon-list class="tw:text-[15px] tw:text-secondary-dark tw:dark:text-white" />
          <span class="tw:text-[12px] tw:font-bold">آخرین رویدادها</span>
        </div>
        <span class="tw:text-[10px] tw:text-color-lighter">
          {{ recentEvents.length }} مورد اخیر
        </span>
      </div>

      <div
        v-if="recentEvents.length === 0"
        class="tw:text-[11px] tw:text-color-lighter tw:text-center tw:py-3!"
      >
        هنوز رویدادی ثبت نشده است.
      </div>
      <div
        v-else
        class="tiny-scroll tw:space-y-1 tw:flex-1 tw:min-h-0 tw:max-h-56 tw:lg:max-h-none! tw:overflow-y-auto tw:pl-1!"
      >
        <div
          v-for="ev in recentEvents"
          :key="ev.id"
          class="tw:flex tw:items-center tw:justify-between tw:gap-1.5 tw:px-2! tw:py-1! tw:my-1! tw:rounded tw:bg-gray-50 tw:dark:bg-gray-800 tw:border tw:border-gray-200 tw:dark:border-gray-700 tw:text-[11px]"
        >
          <div class="tw:truncate">
            <span class="tw:font-bold tw:text-color-lighter tw:ml-1!">
              {{ ev.periodLabel }}
            </span>
            <span class="tw:font-semibold">
              {{ ev.jerseyNumber ?? "—" }} · {{ ev.playerName }}
            </span>
            <span class="tw:text-color-lighter tw:mx-1!">—</span>
            <span>{{ eventLabel(ev.eventType) }}</span>
          </div>
          <v-btn
            v-if="
              editable &&
              ev.eventType !== 'SUB_IN' &&
              ev.eventType !== 'SUB_OUT'
            "
            icon
            size="x-small"
            density="compact"
            variant="text"
            color="error"
            aria-label="حذف رویداد"
            :disabled="mutating"
            @click="emit('delete-event', ev.id)"
          >
            <icon-close class="tw:text-[12px]" />
          </v-btn>
        </div>
      </div>
    </v-card>
  </div>
</template>

<script setup lang="ts">
export interface GameEventTypeOption {
  value: string;
  label: string;
  group: string;
  isAction: boolean;
}

const props = defineProps<{
  selectedPlayer: {
    leagueTeamMemberId: number;
    jerseyNumber: number | null;
    fullName: string;
    teamName: string;
  } | null;
  eventTypes?: GameEventTypeOption[];
  recentEvents: any[];
  editable: boolean;
  mutating: boolean;
  reloadingEvents?: boolean;
}>();

const emit = defineEmits<{
  (e: "record", eventType: string): void;
  (e: "delete-event", eventId: number): void;
  (e: "reload-events"): void;
}>();

const btnDisabled = computed(
  () => !props.editable || !props.selectedPlayer || props.mutating,
);

const GROUP_LAYOUT: { key: string; title: string; colsClass: string }[] = [
  { key: "SCORING", title: "امتیاز و شوت‌ها", colsClass: "tw:grid-cols-3" },
  { key: "REBOUND", title: "ریباند", colsClass: "tw:grid-cols-2" },
  { key: "PLAYMAKING", title: "پاس و دفاع", colsClass: "tw:grid-cols-3" },
  { key: "NEGATIVE", title: "خطا و از دست دادن توپ", colsClass: "tw:grid-cols-2" },
];

const safeEventTypes = computed(() =>
  Array.isArray(props.eventTypes) ? props.eventTypes : [],
);

const groupedActions = computed(() => {
  const actionItems = safeEventTypes.value.filter((e) => e.isAction);
  return GROUP_LAYOUT.map((g) => ({
    ...g,
    items: actionItems.filter((item) => item.group === g.key),
  })).filter((g) => g.items.length > 0);
});

const labelMap = computed(() => {
  const map: Record<string, string> = {};
  for (const item of safeEventTypes.value) {
    map[item.value] = item.label;
  }
  return map;
});

const eventLabel = (t: string) => labelMap.value[t] ?? t;
</script>

<style scoped>
.tiny-scroll {
  scrollbar-width: thin;
  scrollbar-color: rgba(156, 163, 175, 0.45) transparent;
}
.tiny-scroll::-webkit-scrollbar {
  width: 3px;
}
.tiny-scroll::-webkit-scrollbar-track {
  background: transparent;
}
.tiny-scroll::-webkit-scrollbar-thumb {
  background-color: rgba(156, 163, 175, 0.45);
  border-radius: 9999px;
}
.tiny-scroll::-webkit-scrollbar-button {
  display: none;
  width: 0;
  height: 0;
}
</style>
