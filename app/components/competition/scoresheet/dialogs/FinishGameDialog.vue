<template>
  <v-dialog
    :model-value="modelValue"
    max-width="440"
    dir="rtl"
    class="blur-dialog"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <v-card v-if="game" rounded="lg">
      <v-card-title
        class="tw:bg-secondary-dark tw:dark:bg-primary-dark! tw:mb-3!"
      >
        <div class="tw:flex tw:justify-between tw:items-center">
          <div class="tw:invisible">
            <v-btn icon variant="plain" size="x-small">
              <icon-close class="tw:text-[18px] tw:text-white!" />
            </v-btn>
          </div>
          <div class="tw:text-[14px]! tw:text-white">پایان مسابقه و ثبت نتیجه</div>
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

      <v-card-text>
        <div
          class="tw:flex tw:items-center tw:justify-center tw:gap-3 tw:text-[14px] tw:font-bold tw:mb-4!"
        >
          <span>{{ game.homeTeam.team.name }}</span>
          <span
            class="tw:px-3! tw:py-1! tw:rounded-md tw:bg-gray-100 tw:dark:bg-gray-700 tw:tabular-nums"
          >
            {{ game.homeScore ?? 0 }} : {{ game.awayScore ?? 0 }}
          </span>
          <span>{{ game.awayTeam.team.name }}</span>
        </div>

        <v-alert
          v-if="hasLineupWarning"
          type="warning"
          variant="tonal"
          density="compact"
          class="tw:text-[12px]! tw:mb-3!"
        >
          ترکیب ۵ نفره‌ی یکی از تیم‌ها کامل نیست (پایان بازی همچنان مجاز است).
        </v-alert>

        <v-textarea
          v-model="note"
          variant="outlined"
          density="compact"
          rows="2"
          hide-details
          dir="rtl"
          placeholder="یادداشت اختیاری نتیجه..."
        >
          <template #label>
            <span class="tw:text-[12px]">یادداشت نتیجه (اختیاری)</span>
          </template>
        </v-textarea>
      </v-card-text>

      <v-card-actions class="tw:justify-end! tw:gap-2">
        <v-btn
          variant="text"
          class="tw:text-[12px]!"
          @click="emit('update:modelValue', false)"
        >
          انصراف
        </v-btn>
        <v-btn
          color="success"
          variant="flat"
          class="tw:text-white! tw:rounded-md!"
          :loading="loading"
          :disabled="loading"
          @click="emit('confirm', note.trim() || null)"
        >
          <icon-check-circle class="tw:text-[18px]" />
          <span class="tw:mr-1! tw:text-[12px]!">تایید و پایان بازی</span>
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
const props = defineProps<{
  modelValue: boolean;
  game: any | null;
  hasLineupWarning: boolean;
  loading: boolean;
}>();

const emit = defineEmits<{
  (e: "update:modelValue", value: boolean): void;
  (e: "confirm", resultNote: string | null): void;
}>();

const note = ref("");

watch(
  () => props.modelValue,
  (open) => {
    if (open) note.value = props.game?.resultNote ?? "";
  },
);
</script>
