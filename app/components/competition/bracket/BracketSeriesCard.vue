<template>
  <v-card
    rounded="lg"
    variant="outlined"
    class="tw:w-[250px]! tw:min-w-[250px]! tw:shrink-0! tw:p-3! tw:bg-white! tw:dark:bg-primary-dark! tw:border-gray-300! tw:dark:border-gray-600!"
    :class="
      series.status === 'FINISHED'
        ? 'tw:border-green-500/60! tw:dark:border-green-500/50!'
        : ''
    "
  >
    <!-- Header -->
    <div class="tw:flex tw:items-center tw:justify-between tw:gap-1 tw:mb-2!">
      <div class="tw:flex tw:items-center tw:gap-1 tw:min-w-0">
        <span class="tw:text-[11px] tw:font-bold tw:text-color-lighter">
          بازی {{ series.slot }}
        </span>
        <v-chip size="x-small" variant="tonal" class="tw:text-[10px]!">
          {{ bestOfShort(series.bestOf) }}
        </v-chip>
        <v-chip
          size="x-small"
          variant="tonal"
          :color="seriesStatusColor(series.status)"
          class="tw:text-[10px]!"
        >
          {{ seriesStatusLabel(series.status) }}
        </v-chip>
      </div>

      <!-- Segmented action bar (same pattern as GroupCard) -->
      <div
        v-if="!previewMode"
        class="tw:inline-flex tw:items-stretch tw:overflow-hidden tw:rounded-lg tw:border tw:border-gray-300 tw:dark:border-gray-600 tw:shrink-0"
      >
        <v-menu :open-on-hover="!isMobile" location="bottom end">
          <template #activator="{ props: menuProps }">
            <v-btn
              v-bind="menuProps"
              size="x-small"
              variant="text"
              rounded="0"
              class="tw:min-w-2! tw:px-1.5!"
              aria-label="اطلاعات سری"
              title="اطلاعات سری"
            >
              <icon-info-circle class="tw:text-[15px]" />
            </v-btn>
          </template>
          <v-list density="compact" class="tw:min-w-55!">
            <v-list-item class="tw:min-h-8!">
              <div class="tw:flex tw:items-center tw:gap-2 tw:text-[12px]">
                <icon-circle class="tw:text-[10px] tw:text-gray-400" />
                <span>تعداد بازی ثبت‌شده: {{ series.gamesCount }} از {{ series.bestOf }}</span>
              </div>
            </v-list-item>
            <v-list-item v-if="series.addGameLock" class="tw:min-h-8!">
              <div class="tw:flex tw:items-center tw:gap-2 tw:text-[12px]">
                <icon-circle class="tw:text-[10px] tw:text-amber-500" />
                <span>{{ series.addGameLock.message }}</span>
              </div>
            </v-list-item>
            <v-list-item
              v-if="series.teamA?.swapLock && series.teamA?.leagueTeamId"
              class="tw:min-h-8!"
            >
              <div class="tw:flex tw:items-center tw:gap-2 tw:text-[12px]">
                <icon-circle class="tw:text-[10px] tw:text-red-500" />
                <span>
                  جابه‌جایی {{ series.teamA.team?.name }}:
                  {{ series.teamA.swapLock.message }}
                </span>
              </div>
            </v-list-item>
            <v-list-item
              v-if="series.teamB?.swapLock && series.teamB?.leagueTeamId"
              class="tw:min-h-8!"
            >
              <div class="tw:flex tw:items-center tw:gap-2 tw:text-[12px]">
                <icon-circle class="tw:text-[10px] tw:text-red-500" />
                <span>
                  جابه‌جایی {{ series.teamB.team?.name }}:
                  {{ series.teamB.swapLock.message }}
                </span>
              </div>
            </v-list-item>
          </v-list>
        </v-menu>

        <v-tooltip v-if="canOpenGames" location="top">
          <template #activator="{ props: tipProps }">
            <span v-bind="tipProps">
              <v-btn
                size="x-small"
                variant="text"
                rounded="0"
                class="tw:min-w-2! tw:px-1.5! tw:border-s! tw:border-gray-300! tw:dark:border-gray-600!"
                :disabled="!canManageSeriesGames"
                aria-label="مدیریت بازی‌های این سری"
                @click="emit('open-games', series)"
              >
                <icon-list class="tw:text-[15px]" />
              </v-btn>
            </span>
          </template>
          <span class="tw:text-xs tw:p-2">
            {{
              canManageSeriesGames
                ? "مدیریت بازی‌های این سری"
                : "ابتدا هر دو تیم این سری باید مشخص شوند"
            }}
          </span>
        </v-tooltip>
      </div>
    </div>

    <!-- Team A -->
    <div
      class="tw:flex tw:items-center tw:justify-between tw:gap-2 tw:px-2! tw:py-1.5! tw:rounded-md"
      :class="
        isWinner(series.teamA)
          ? 'tw:bg-green-100 tw:dark:bg-green-900/30 tw:font-bold'
          : 'tw:bg-gray-50 tw:dark:bg-gray-800'
      "
    >
      <div class="tw:flex tw:items-center tw:gap-1.5 tw:min-w-0 tw:flex-1">
        <span
          v-if="series.teamA?.seed != null"
          class="tw:text-[10px] tw:px-1! tw:rounded tw:bg-gray-200 tw:dark:bg-gray-700 tw:text-gray-700 tw:dark:text-gray-200 tw:shrink-0"
        >
          #{{ series.teamA.seed }}
        </span>
        <span
          class="tw:text-[12px] tw:truncate"
          :class="
            series.teamA?.team
              ? ''
              : 'tw:text-color-lighter tw:italic'
          "
        >
          {{ series.teamA?.team?.name ?? "برنده‌ی سری قبل" }}
        </span>
        <v-chip
          v-if="series.teamA?.isBye"
          size="x-small"
          color="info"
          variant="tonal"
          class="tw:text-[9px]! tw:px-1! tw:shrink-0"
        >
          Bye
        </v-chip>
      </div>
      <div
        class="tw:min-w-6 tw:text-center tw:text-[13px] tw:px-1.5! tw:py-0.5! tw:rounded tw:shrink-0"
        :class="
          isWinner(series.teamA)
            ? 'tw:bg-green-600 tw:text-white tw:font-bold'
            : 'tw:bg-gray-200 tw:dark:bg-gray-700'
        "
      >
        {{ series.winsA }}
      </div>
    </div>

    <div class="tw:h-1.5" />

    <!-- Team B -->
    <div
      class="tw:flex tw:items-center tw:justify-between tw:gap-2 tw:px-2! tw:py-1.5! tw:rounded-md"
      :class="
        isWinner(series.teamB)
          ? 'tw:bg-green-100 tw:dark:bg-green-900/30 tw:font-bold'
          : 'tw:bg-gray-50 tw:dark:bg-gray-800'
      "
    >
      <div class="tw:flex tw:items-center tw:gap-1.5 tw:min-w-0 tw:flex-1">
        <span
          v-if="series.teamB?.seed != null"
          class="tw:text-[10px] tw:px-1! tw:rounded tw:bg-gray-200 tw:dark:bg-gray-700 tw:text-gray-700 tw:dark:text-gray-200 tw:shrink-0"
        >
          #{{ series.teamB.seed }}
        </span>
        <span
          class="tw:text-[12px] tw:truncate"
          :class="
            series.teamB?.team
              ? ''
              : 'tw:text-color-lighter tw:italic'
          "
        >
          {{ series.teamB?.team?.name ?? "برنده‌ی سری قبل" }}
        </span>
        <v-chip
          v-if="series.teamB?.isBye"
          size="x-small"
          color="info"
          variant="tonal"
          class="tw:text-[9px]! tw:px-1! tw:shrink-0"
        >
          Bye
        </v-chip>
      </div>
      <div
        class="tw:min-w-6 tw:text-center tw:text-[13px] tw:px-1.5! tw:py-0.5! tw:rounded tw:shrink-0"
        :class="
          isWinner(series.teamB)
            ? 'tw:bg-green-600 tw:text-white tw:font-bold'
            : 'tw:bg-gray-200 tw:dark:bg-gray-700'
        "
      >
        {{ series.winsB }}
      </div>
    </div>
  </v-card>
</template>

<script setup lang="ts">
import {
  bestOfShort,
  seriesStatusColor,
  seriesStatusLabel,
} from "~/utils/bracket/bracket";

const props = defineProps<{
  series: any;
  previewMode?: boolean;
  canOpenGames?: boolean;
  isMobile?: boolean;
}>();

const emit = defineEmits<{
  (e: "open-games", series: any): void;
}>();

const isWinner = (slot: any) =>
  slot?.leagueTeamId != null &&
  props.series.winnerLeagueTeamId === slot.leagueTeamId;

const canManageSeriesGames = computed(
  () =>
    (props.series.teamA?.leagueTeamId != null &&
      props.series.teamB?.leagueTeamId != null) ||
    (props.series.gamesCount ?? 0) > 0,
);
</script>
