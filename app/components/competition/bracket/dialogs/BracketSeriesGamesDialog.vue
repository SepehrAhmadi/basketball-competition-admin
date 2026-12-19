<template>
  <v-dialog
    :model-value="modelValue"
    max-width="760"
    dir="rtl"
    class="blur-dialog"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <v-card v-if="series" rounded="lg">
      <v-card-title
        class="tw:bg-secondary-dark tw:dark:bg-primary-dark! tw:mb-3!"
      >
        <div class="tw:flex tw:justify-between tw:items-center">
          <div class="tw:invisible">
            <v-btn icon variant="plain" size="x-small">
              <icon-close class="tw:text-[18px] tw:text-white!" />
            </v-btn>
          </div>
          <div class="tw:text-[14px]! tw:text-white">
            مدیریت بازی‌های سری — {{ roundTitle }} (بازی {{ series.slot }})
          </div>
          <div>
            <v-btn
              icon
              variant="plain"
              size="x-small"
              aria-label="بستن"
              @click="emit('update:modelValue', false)"
            >
              <icon-close class="tw:text-[18px] tw:text-white!" />
            </v-btn>
          </div>
        </div>
      </v-card-title>

      <v-card-text class="tw:max-h-[75vh] tw:overflow-y-auto">
        <!-- Series scoreboard summary -->
        <div
          class="tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-3 tw:p-3! tw:mb-4! tw:rounded-lg tw:bg-gray-50 tw:dark:bg-gray-800 tw:border tw:border-gray-200 tw:dark:border-gray-600"
        >
          <div class="tw:flex tw:items-center tw:gap-2 tw:text-[13px] tw:font-bold">
            <span>{{ series.teamA?.team?.name ?? "نامشخص" }}</span>
            <span
              class="tw:px-2! tw:py-0.5! tw:rounded tw:bg-gray-200 tw:dark:bg-gray-700"
            >
              {{ series.winsA }} - {{ series.winsB }}
            </span>
            <span>{{ series.teamB?.team?.name ?? "نامشخص" }}</span>
          </div>

          <div class="tw:flex tw:items-center tw:gap-1.5">
            <v-chip size="small" variant="tonal" class="tw:h-6! tw:text-[11px]!">
              {{ bestOfShort(series.bestOf) }}
            </v-chip>
            <v-chip
              size="small"
              variant="tonal"
              class="tw:h-6! tw:text-[11px]!"
              :color="seriesStatusColor(series.status)"
            >
              {{ seriesStatusLabel(series.status) }}
            </v-chip>
            <v-tooltip
              v-if="canCreate"
              location="top"
              :disabled="!series.addGameLock"
            >
              <template #activator="{ props: tipProps }">
                <span v-bind="tipProps" class="tw:inline-flex">
                  <v-btn
                    size="small"
                    class="tw:h-6! tw:px-2.5! tw:bg-secondary-dark! tw:dark:bg-secondary-dark! tw:text-white! tw:rounded-md!"
                    :disabled="!!series.addGameLock"
                    @click="openCreateForm()"
                  >
                    <icon-plus class="tw:text-[15px]" />
                    <span class="tw:mr-1! tw:text-[11px]!">افزودن بازی</span>
                  </v-btn>
                </span>
              </template>
              <span class="tw:text-xs tw:p-2">{{
                series.addGameLock?.message
              }}</span>
            </v-tooltip>
          </div>
        </div>

        <!-- Inline create / edit schedule / reschedule form -->
        <v-card
          v-if="formMode !== null"
          variant="outlined"
          rounded="lg"
          class="tw:p-3! tw:mb-4! tw:border-gray-300! tw:dark:border-gray-600!"
        >
          <div
            class="tw:flex tw:items-center tw:justify-between tw:gap-2 tw:mb-3!"
          >
            <div class="tw:text-[13px] tw:font-bold">
              {{
                formMode === "edit"
                  ? "ویرایش زمان‌بندی بازی"
                  : formMode === "reschedule"
                    ? `برگزاری مجدد بازی شماره ${rescheduleSource?.id}`
                    : "ثبت بازی جدید در سری"
              }}
            </div>
            <v-btn
              v-if="formMode !== 'edit'"
              size="x-small"
              variant="outlined"
              class="tw:text-[11px]!"
              @click="swapHomeAway()"
            >
              <icon-exchange class="tw:text-[14px]" />
              <span class="tw:mr-1!">جابه‌جایی میزبان/میهمان</span>
            </v-btn>
          </div>

          <div
            v-if="formMode !== 'edit'"
            class="tw:flex tw:items-center tw:justify-center tw:gap-3 tw:text-[12px] tw:mb-4!"
          >
            <v-chip size="small" variant="tonal">
              میزبان: {{ homeTeamName }}
            </v-chip>
            <span class="tw:text-color-lighter">VS</span>
            <v-chip size="small" variant="tonal">
              میهمان: {{ awayTeamName }}
            </v-chip>
          </div>

          <v-row density="compact">
            <v-col cols="12" sm="6">
              <div class="tw:relative!">
                <label
                  v-if="formDate"
                  for="seriesGameDate"
                  class="tw:text-[11px] tw:absolute! tw:bg-white! tw:dark:bg-primary-dark! tw:start-3 tw:-top-1.75 tw:z-10! tw:text-color-reverse"
                >
                  <span class="tw:text-[12px]">تاریخ بازی</span>
                </label>
                <date-picker
                  v-model="formDate"
                  id="seriesGameDate"
                  simple
                  clearable
                  placeholder="تاریخ بازی"
                  format="jYYYY/jMM/jDD"
                  display-format="jYYYY/jMM/jDD"
                  class="default-scroll tw:text-gray-300! tw:text-[14px]! tw:text-center!"
                  color="#1d202e"
                />
              </div>
            </v-col>
            <v-col cols="12" sm="6">
              <div class="tw:relative!">
                <label
                  v-if="formTime"
                  for="seriesGameTime"
                  class="tw:text-[11px] tw:absolute! tw:bg-white! tw:dark:bg-primary-dark! tw:start-3 tw:-top-1.75 tw:z-10! tw:text-color-reverse"
                >
                  <span class="tw:text-[12px]">ساعت بازی</span>
                </label>
                <date-picker
                  v-model="formTime"
                  id="seriesGameTime"
                  type="time"
                  clearable
                  placeholder="ساعت بازی"
                  format="HH:mm"
                  display-format="HH:mm"
                  class="default-scroll tw:text-gray-300! tw:text-[14px]! tw:text-center!"
                  color="#1d202e"
                />
              </div>
            </v-col>
          </v-row>

          <div class="tw:flex tw:justify-end tw:gap-2 tw:mt-3!">
            <v-btn
              size="small"
              variant="text"
              class="tw:text-[12px]!"
              @click="closeForm()"
            >
              انصراف
            </v-btn>
            <v-btn
              size="small"
              class="tw:bg-secondary-dark! tw:dark:bg-secondary-dark! tw:text-white! tw:rounded-md!"
              :loading="loadingBtn"
              :disabled="loadingBtn"
              @click="submitInlineForm()"
            >
              <icon-check class="tw:text-[16px]" />
              <span class="tw:mr-1! tw:text-[12px]!">
                {{ formMode === "edit" ? "ذخیره" : "ثبت بازی" }}
              </span>
            </v-btn>
          </div>
        </v-card>

        <!-- Series games list -->
        <div
          v-if="gamesLoading && games.length === 0"
          class="tw:flex tw:justify-center tw:py-10"
        >
          <v-progress-circular indeterminate color="primary" />
        </div>

        <div
          v-else-if="games.length === 0"
          class="tw:flex tw:justify-center tw:items-center tw:gap-2 tw:py-10 tw:text-color-lighter tw:text-[13px]"
        >
          <icon-row-chart class="tw:text-[28px]" />
          <span>هنوز بازی‌ای برای این سری ثبت نشده است.</span>
        </div>

        <v-row v-else density="compact">
          <v-col v-for="game in games" :key="game.id" cols="12">
            <GameCard
              bordered
              :game="game"
              :statuses="statuses"
              :can="can"
              :create-lock="series.addGameLock"
              :is-mobile="isMobile"
              @action="onGameCardAction($event.key, $event.game)"
            />
          </v-col>
        </v-row>
      </v-card-text>

      <v-card-actions class="tw:justify-end!">
        <v-btn
          variant="text"
          class="tw:text-[12px]!"
          @click="emit('update:modelValue', false)"
        >
          بستن
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import GameCard from "~/components/competition/games/GameCard.vue";
import type { GameActionKey } from "~/composables/competition/types";
import {
  bestOfShort,
  roundLabel,
  seriesStatusColor,
  seriesStatusLabel,
} from "~/utils/bracket/bracket";

const props = defineProps<{
  modelValue: boolean;
  series: any | null;
  totalRounds: number;
  games: any[];
  gamesLoading: boolean;
  statuses: any[];
  can: {
    create: boolean;
    update: boolean;
    result: boolean;
    delete: boolean;
  };
  loadingBtn: boolean;
  isMobile: boolean;
}>();

const emit = defineEmits<{
  (e: "update:modelValue", value: boolean): void;
  (
    e: "create-game",
    payload: {
      homeLeagueTeamId: number;
      awayLeagueTeamId: number;
      scheduledDate: string | null;
      scheduledTime: string | null;
      rescheduledFromGameId?: number | null;
    },
  ): void;
  (
    e: "update-schedule",
    payload: {
      gameId: number;
      scheduledDate: string | null;
      scheduledTime: string | null;
    },
  ): void;
  (e: "game-action", payload: { key: GameActionKey; game: any }): void;
  (e: "invalid", message: string): void;
}>();

const formMode = ref<"create" | "edit" | "reschedule" | null>(null);
const editingGame = ref<any>(null);
const rescheduleSource = ref<any>(null);
const swapped = ref<boolean>(false);
const formDate = ref<string>("");
const formTime = ref<string>("");

const canCreate = computed(() => props.can.create);

const roundTitle = computed(() =>
  props.series ? roundLabel(props.series.roundNumber, props.totalRounds) : "",
);

const homeTeam = computed(() => {
  if (!props.series) return null;
  return swapped.value ? props.series.teamB : props.series.teamA;
});

const awayTeam = computed(() => {
  if (!props.series) return null;
  return swapped.value ? props.series.teamA : props.series.teamB;
});

const homeTeamName = computed(() => homeTeam.value?.team?.name ?? "—");
const awayTeamName = computed(() => awayTeam.value?.team?.name ?? "—");

const closeForm = () => {
  formMode.value = null;
  editingGame.value = null;
  rescheduleSource.value = null;
  formDate.value = "";
  formTime.value = "";
  swapped.value = false;
};

const openCreateForm = () => {
  closeForm();
  formMode.value = "create";
};

const swapHomeAway = () => {
  swapped.value = !swapped.value;
};

const onGameCardAction = (key: GameActionKey, game: any) => {
  if (key === "schedule") {
    closeForm();
    formMode.value = "edit";
    editingGame.value = game;
    formDate.value = game.scheduledDate ?? "";
    formTime.value = game.scheduledTime ?? "";
    return;
  }
  if (key === "reschedule") {
    closeForm();
    formMode.value = "reschedule";
    rescheduleSource.value = game;
    swapped.value =
      game.homeTeam?.leagueTeamId === props.series?.teamB?.leagueTeamId;
    return;
  }
  emit("game-action", { key, game });
};

const submitInlineForm = () => {
  const date = formDate.value || null;
  const time = formTime.value || null;
  if ((date === null) !== (time === null)) {
    emit("invalid", "تاریخ و ساعت باید همزمان وارد شوند.");
    return;
  }

  if (formMode.value === "edit" && editingGame.value) {
    emit("update-schedule", {
      gameId: editingGame.value.id,
      scheduledDate: date,
      scheduledTime: time,
    });
    closeForm();
    return;
  }

  if (!homeTeam.value?.leagueTeamId || !awayTeam.value?.leagueTeamId) return;
  emit("create-game", {
    homeLeagueTeamId: homeTeam.value.leagueTeamId,
    awayLeagueTeamId: awayTeam.value.leagueTeamId,
    scheduledDate: date,
    scheduledTime: time,
    ...(formMode.value === "reschedule" && rescheduleSource.value
      ? { rescheduledFromGameId: rescheduleSource.value.id }
      : {}),
  });
  closeForm();
};

watch(
  () => props.modelValue,
  (open) => {
    if (!open) closeForm();
  },
);
</script>
