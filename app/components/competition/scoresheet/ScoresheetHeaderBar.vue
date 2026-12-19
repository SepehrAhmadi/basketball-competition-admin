<template>
  <div class="tw:space-y-1.5 tw:mb-2!">
    <!-- Header Row 1: Right = Action buttons | Left = BackBtn (all compact small) -->
    <v-card rounded="lg" class="tw:px-3! tw:py-3! tw:mb-2!">
      <div class="tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-1.5">
        <!-- Right: Action buttons -->
        <div class="tw:flex tw:flex-wrap tw:items-center tw:gap-1.5">
          <v-btn
            size="small"
            variant="outlined"
            rounded="lg"
            class="tw:px-3! tw:text-[11px]! tw:border-gray-300! tw:dark:border-gray-600!"
            @click="emit('update:mode', mode === 'live' ? 'manual' : 'live')"
          >
            <icon-clipboard class="tw:text-[15px] tw:ml-1!" />
            <span>{{ modeToggleLabel }}</span>
          </v-btn>

          <v-btn
            v-if="mode === 'live' && canLiveEdit"
            size="small"
            variant="outlined"
            rounded="lg"
            class="tw:px-3! tw:text-[11px]! tw:border-gray-300! tw:dark:border-gray-600!"
            :disabled="!canUndo || mutating"
            @click="emit('undo')"
          >
            <icon-refresh class="tw:text-[15px] tw:ml-1!" />
            <span>واگرد</span>
          </v-btn>

          <v-tooltip
            v-if="game.status === 'LIVE' && canEdit"
            location="top"
            :disabled="!finishTooltip"
          >
            <template #activator="{ props: tipProps }">
              <span v-bind="tipProps">
                <v-btn
                  size="small"
                  rounded="lg"
                  class="tw:px-3! tw:bg-secondary-dark! tw:text-white! tw:text-[11px]!"
                  :disabled="finishDisabled || mutating"
                  @click="emit('open-finish')"
                >
                  <icon-check-circle class="tw:text-[15px] tw:ml-1!" />
                  <span>پایان مسابقه</span>
                </v-btn>
              </span>
            </template>
            <span class="tw:text-xs tw:p-2">{{ finishTooltip }}</span>
          </v-tooltip>

          <v-btn
            v-if="canSaveManual"
            size="small"
            rounded="lg"
            class="tw:px-3! tw:bg-secondary-dark! tw:text-white! tw:text-[11px]!"
            :loading="mutating"
            :disabled="mutating"
            @click="emit('save-manual')"
          >
            <icon-check class="tw:text-[15px] tw:ml-1!" />
            <span>ذخیره آمار بازیکنان</span>
          </v-btn>

          <v-btn
            size="small"
            variant="outlined"
            rounded="lg"
            class="tw:px-3! tw:text-[11px]! tw:border-gray-300! tw:dark:border-gray-600!"
            aria-label="بروزرسانی"
            :loading="refreshing"
            :disabled="mutating || refreshing"
            @click="emit('refresh')"
          >
            <icon-refresh class="tw:text-[15px] tw:ml-1!" />
            <span>بروزرسانی</span>
          </v-btn>
        </div>

        <!-- Left: Small Back button -->
        <BackBtn size="small" />
      </div>
    </v-card>

    <!-- Header Row 2: Right = Quarters | Center = Teams + Scoreboard | Left = Team Fouls -->
    <v-card rounded="lg" class="tw:px-3! tw:py-2!">
      <v-row density="compact" class="align-center">
        <!-- Right (RTL first col): Quarter Selector -->
        <v-col cols="12" md="4">
          <div class="tw:flex tw:flex-wrap tw:items-center tw:gap-1.5">
            <span class="tw:text-[11px] tw:text-color-lighter">کوارتر:</span>
            <div
              class="tw:inline-flex tw:flex-wrap tw:items-center tw:gap-0.5 tw:bg-gray-50 tw:dark:bg-gray-800 tw:border tw:border-gray-200 tw:dark:border-gray-600 tw:p-0.5! tw:rounded-md"
            >
              <v-btn
                v-for="p in periodOptions"
                :key="p"
                size="x-small"
                :variant="currentPeriod === p ? 'flat' : 'text'"
                :class="
                  currentPeriod === p
                    ? 'tw:bg-secondary-dark! tw:text-white! tw:rounded!'
                    : 'tw:text-color-lighter!'
                "
                :disabled="mode !== 'live' || !canLiveEdit || mutating"
                @click="emit('change-period', p)"
              >
                {{ periodLabel(p) }}
              </v-btn>
              <v-btn
                size="x-small"
                variant="text"
                :disabled="
                  mode !== 'live' || !canLiveEdit || mutating || nextOtPeriod > 20
                "
                @click="emit('change-period', nextOtPeriod)"
              >
                +OT
              </v-btn>
            </div>
          </div>
        </v-col>

        <!-- Center: Both Teams + Compact Score Boxes -->
        <v-col cols="12" md="4">
          <div class="tw:flex tw:items-center tw:justify-center tw:gap-2.5">
            <div class="tw:flex tw:items-center tw:gap-1.5 tw:min-w-0">
              <v-avatar size="32" class="tw:bg-secondary-dark! tw:p-1! tw:shrink-0">
                <v-img :src="homeLogo" cover />
              </v-avatar>
              <span class="tw:text-[13px] tw:font-bold tw:truncate tw:max-w-24">
                {{ game.homeTeam.team.name }}
              </span>
            </div>

            <div class="tw:flex tw:items-center tw:gap-1.5 tw:shrink-0">
              <div
                class="tw:min-w-9 tw:text-center tw:px-2! tw:py-0.5! tw:rounded-md tw:bg-gray-100 tw:dark:bg-gray-700 tw:border tw:border-gray-200 tw:dark:border-gray-600 tw:text-[18px] tw:font-bold tw:tabular-nums"
              >
                {{ game.homeScore ?? 0 }}
              </div>
              <span class="tw:text-[15px] tw:font-bold tw:text-color-lighter">:</span>
              <div
                class="tw:min-w-9 tw:text-center tw:px-2! tw:py-0.5! tw:rounded-md tw:bg-gray-100 tw:dark:bg-gray-700 tw:border tw:border-gray-200 tw:dark:border-gray-600 tw:text-[18px] tw:font-bold tw:tabular-nums"
              >
                {{ game.awayScore ?? 0 }}
              </div>
            </div>

            <div class="tw:flex tw:items-center tw:gap-1.5 tw:min-w-0">
              <span class="tw:text-[13px] tw:font-bold tw:truncate tw:max-w-24">
                {{ game.awayTeam.team.name }}
              </span>
              <v-avatar size="32" class="tw:bg-secondary-dark! tw:p-1! tw:shrink-0">
                <v-img :src="awayLogo" cover />
              </v-avatar>
            </div>
          </div>
        </v-col>

        <!-- Left (RTL last col): Team Fouls -->
        <v-col cols="12" md="4">
          <div class="tw:flex tw:flex-wrap tw:items-center tw:justify-end tw:gap-1.5">
            <span class="tw:text-[11px] tw:text-color-lighter">خطای تیمی:</span>
            <v-chip
              size="x-small"
              variant="tonal"
              :color="(homeFouls ?? 0) >= 5 ? 'warning' : 'default'"
            >
              {{ game.homeTeam.team.name }}: {{ homeFouls ?? 0
              }}{{ (homeFouls ?? 0) >= 5 ? " (جریمه)" : "" }}
            </v-chip>
            <v-chip
              size="x-small"
              variant="tonal"
              :color="(awayFouls ?? 0) >= 5 ? 'warning' : 'default'"
            >
              {{ game.awayTeam.team.name }}: {{ awayFouls ?? 0
              }}{{ (awayFouls ?? 0) >= 5 ? " (جریمه)" : "" }}
            </v-chip>
          </div>
        </v-col>
      </v-row>
    </v-card>
  </div>
</template>

<script setup lang="ts">
import defaultTeamLogo from "~/assets/image/icon/team.png";

const props = defineProps<{
  scoresheet: any;
  mode: "live" | "manual";
  canEdit: boolean;
  canLiveEdit: boolean;
  canSaveManual: boolean;
  mutating: boolean;
  refreshing?: boolean;
  canUndo: boolean;
  finishDisabled: boolean;
  finishTooltip: string;
}>();

const emit = defineEmits<{
  (e: "update:mode", value: "live" | "manual"): void;
  (e: "change-period", period: number): void;
  (e: "undo"): void;
  (e: "open-finish"): void;
  (e: "save-manual"): void;
  (e: "refresh"): void;
}>();

const game = computed(() => props.scoresheet.game);
const modeToggleLabel = computed(() => {
  if (props.mode === "live") {
    return game.value?.status === "LIVE" ? "جدول آمار بازی" : "جدول آمار دستی";
  }
  return game.value?.status === "LIVE"
    ? "بازگشت به اسکورشیت زنده"
    : "نمای رویدادها";
});
const homeLogo = computed(
  () => game.value?.homeTeam?.team?.logoUrl || defaultTeamLogo,
);
const awayLogo = computed(
  () => game.value?.awayTeam?.team?.logoUrl || defaultTeamLogo,
);

const currentPeriod = computed<number>(() => game.value.currentPeriod ?? 1);

const periodLabel = (p: number) => (p <= 4 ? `Q${p}` : `OT${p - 4}`);

const periodOptions = computed(() => {
  const maxQ = Math.max(
    4,
    currentPeriod.value,
    ...(props.scoresheet.quarterScores ?? []).map((q: any) => q.period),
  );
  const list: number[] = [];
  for (let i = 1; i <= maxQ; i++) list.push(i);
  return list;
});

const nextOtPeriod = computed(() => {
  const last = periodOptions.value[periodOptions.value.length - 1] ?? 4;
  return last >= 4 ? last + 1 : 5;
});

const homeFouls = computed<number | null>(
  () => props.scoresheet.teamStats?.home?.currentPeriodFouls ?? null,
);
const awayFouls = computed<number | null>(
  () => props.scoresheet.teamStats?.away?.currentPeriodFouls ?? null,
);
</script>
