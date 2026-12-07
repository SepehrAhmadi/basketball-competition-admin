<template>
  <v-card rounded="lg" class="tw:p-4! tw:h-full!">
    <!-- Top bar: title + round jump buttons -->
    <div
      class="tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-2 tw:mb-4!"
    >
      <div class="tw:flex tw:items-center tw:gap-2">
        <icon-cup class="tw:text-[20px] tw:text-secondary-dark tw:dark:text-white" />
        <div class="tw:text-[15px]! tw:font-bold!">
          {{ title }}
        </div>
        <v-chip v-if="previewMode" size="x-small" color="info" variant="tonal">
          پیش‌نمایش
        </v-chip>
      </div>

      <div class="tw:flex tw:flex-wrap tw:items-center tw:gap-1.5">
        <slot name="actions" />
      </div>
    </div>

    <!-- Round quick-jump buttons (horizontal scroll stays active too) -->
    <div
      v-if="rounds.length > 0"
      class="tw:flex tw:items-center tw:gap-1.5 tw:overflow-x-auto tw:pb-2! tw:mb-3!"
    >
      <v-btn
        v-for="round in rounds"
        :key="`jump-${round.roundNumber}`"
        size="x-small"
        variant="outlined"
        class="tw:text-[11px]! tw:shrink-0!"
        :class="
          activeRound === round.roundNumber
            ? 'tw:bg-secondary-dark! tw:text-white! tw:border-secondary-dark!'
            : ''
        "
        @click="scrollToRound(round.roundNumber)"
      >
        {{ roundLabel(round.roundNumber, totalRounds) }}
      </v-btn>
    </div>

    <v-divider class="tw:mb-4!" />

    <!-- Horizontally scrollable bracket canvas -->
    <div
      ref="scrollContainer"
      class="tw:overflow-x-auto tw:pb-4! bracket-scroll"
    >
      <div class="tw:inline-flex tw:items-stretch tw:gap-6 tw:min-w-full">
        <div
          v-for="round in rounds"
          :key="round.roundNumber"
          :ref="(el) => setRoundRef(round.roundNumber, el)"
          class="tw:w-[250px] tw:min-w-[250px] tw:shrink-0 tw:flex tw:flex-col"
        >
          <!-- Round column header -->
          <div
            class="tw:flex tw:items-center tw:justify-between tw:gap-2 tw:px-3! tw:py-2! tw:mb-3! tw:rounded-lg tw:bg-gray-50 tw:dark:bg-gray-800 tw:border tw:border-gray-200 tw:dark:border-gray-600"
          >
            <div class="tw:text-[13px] tw:font-bold tw:truncate">
              {{ roundLabel(round.roundNumber, totalRounds) }}
            </div>

            <!-- bestOf selector (live mode) or chip (preview mode) -->
            <template v-if="!previewMode && canUpdateBestOf">
              <v-tooltip
                v-if="round.bestOfLock"
                location="top"
              >
                <template #activator="{ props: tipProps }">
                  <span v-bind="tipProps">
                    <v-btn
                      size="x-small"
                      variant="tonal"
                      disabled
                      class="tw:text-[11px]!"
                    >
                      <icon-lock class="tw:text-[12px] tw:me-1!" />
                      <span>{{ bestOfShort(round.bestOf) }}</span>
                    </v-btn>
                  </span>
                </template>
                <span class="tw:text-xs tw:p-2">{{
                  round.bestOfLock.message
                }}</span>
              </v-tooltip>

              <v-menu v-else location="bottom end">
                <template #activator="{ props: menuProps }">
                  <v-btn
                    v-bind="menuProps"
                    size="x-small"
                    variant="tonal"
                    color="primary"
                    :disabled="loading"
                    class="tw:text-[11px]!"
                  >
                    <span>{{ bestOfShort(round.bestOf) }}</span>
                    <icon-arrow-down class="tw:text-[12px] tw:ms-1!" />
                  </v-btn>
                </template>
                <v-list density="compact" class="tw:min-w-36!">
                  <v-list-item
                    v-for="opt in BEST_OF_OPTIONS"
                    :key="opt.value"
                    :active="round.bestOf === opt.value"
                    @click="
                      emit('change-best-of', {
                        roundNumber: round.roundNumber,
                        bestOf: opt.value,
                      })
                    "
                  >
                    <v-list-item-title class="tw:text-[12px]!">
                      {{ opt.label }}
                    </v-list-item-title>
                  </v-list-item>
                </v-list>
              </v-menu>
            </template>

            <v-chip v-else size="x-small" variant="tonal" class="tw:text-[11px]!">
              {{ bestOfShort(round.bestOf) }}
            </v-chip>
          </div>

          <!-- Series slots aligned vertically to mirror the bracket tree -->
          <div class="tw:flex-1 tw:flex tw:flex-col tw:justify-around">
            <div
              v-for="cell in roundCells(round)"
              :key="`${round.roundNumber}-${cell.slot}`"
              class="tw:flex-1 tw:flex tw:items-center tw:py-2! tw:relative"
            >
              <BracketSeriesCard
                v-if="cell.series"
                :series="cell.series"
                :preview-mode="previewMode"
                :can-open-games="canOpenGames"
                :is-mobile="isMobile"
                @open-games="emit('open-games', $event)"
              />
              <!-- Empty Bye spacer in Round 1 so real R1 series align with their R2 target -->
              <div
                v-else
                class="tw:w-[250px] tw:min-w-[250px] tw:h-[120px] tw:shrink-0 tw:flex tw:items-center tw:justify-center tw:rounded-lg tw:border tw:border-dashed tw:border-gray-200 tw:dark:border-gray-700 tw:text-[11px] tw:text-color-lighter"
              >
                استراحت (Bye)
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </v-card>
</template>

<script setup lang="ts">
import BracketSeriesCard from "./BracketSeriesCard.vue";
import {
  BEST_OF_OPTIONS,
  bestOfShort,
  roundLabel,
  type BestOfValue,
} from "~/utils/bracket/bracket";

const props = defineProps<{
  title: string;
  size: number;
  totalRounds: number;
  rounds: any[];
  previewMode?: boolean;
  canUpdateBestOf?: boolean;
  canOpenGames?: boolean;
  isMobile?: boolean;
  loading?: boolean;
}>();

const emit = defineEmits<{
  (e: "change-best-of", payload: { roundNumber: number; bestOf: BestOfValue }): void;
  (e: "open-games", series: any): void;
}>();

const activeRound = ref<number>(1);
const scrollContainer = ref<HTMLElement | null>(null);
const roundElements = new Map<number, HTMLElement>();

const setRoundRef = (roundNumber: number, el: any) => {
  if (el instanceof HTMLElement) {
    roundElements.set(roundNumber, el);
  }
};

const scrollToRound = (roundNumber: number) => {
  activeRound.value = roundNumber;
  const container = scrollContainer.value;
  const target = roundElements.get(roundNumber);
  if (!container || !target) return;

  // Scroll ONLY the bracket container (never window/v-layout, which in RTL
  // would shift the viewport and reveal the off-screen left EditProfile drawer).
  const containerRect = container.getBoundingClientRect();
  const targetRect = target.getBoundingClientRect();
  const delta = targetRect.right - containerRect.right;
  container.scrollTo({
    left: container.scrollLeft + delta,
    behavior: "smooth",
  });
};

const roundCells = (round: any) => {
  const slotsCount =
    props.size > 0
      ? Math.max(1, props.size / 2 ** round.roundNumber)
      : (round.series?.length ?? 0);
  const bySlot = new Map<number, any>();
  for (const s of round.series ?? []) {
    bySlot.set(s.slot, s);
  }
  const cells: { slot: number; series: any | null }[] = [];
  for (let slot = 1; slot <= slotsCount; slot += 1) {
    cells.push({ slot, series: bySlot.get(slot) ?? null });
  }
  return cells;
};
</script>

<style scoped>
.bracket-scroll {
  scrollbar-width: thin;
  scrollbar-color: rgba(100, 116, 139, 0.45) transparent;
}

.bracket-scroll::-webkit-scrollbar {
  width: 4px;
  height: 4px;
}

.bracket-scroll::-webkit-scrollbar-track {
  background: transparent;
}

.bracket-scroll::-webkit-scrollbar-thumb {
  background-color: rgba(100, 116, 139, 0.45);
  border-radius: 9999px;
}

.bracket-scroll::-webkit-scrollbar-thumb:hover {
  background-color: rgba(100, 116, 139, 0.75);
}

.bracket-scroll::-webkit-scrollbar-corner {
  background: transparent;
}
</style>
