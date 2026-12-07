<template>
  <v-dialog
    :model-value="modelValue"
    max-width="480"
    dir="rtl"
    class="blur-dialog"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <v-card rounded="lg">
      <v-card-title
        class="tw:bg-secondary-dark tw:dark:bg-primary-dark! tw:mb-3!"
      >
        <div class="tw:flex tw:justify-between tw:items-center">
          <div class="tw:invisible">
            <v-btn icon variant="plain" size="x-small">
              <icon-close class="tw:text-[18px] tw:text-white!" />
            </v-btn>
          </div>
          <div class="tw:text-[14px]! tw:text-white">جابه‌جایی تیم‌ها در براکت</div>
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
        <div class="tw:text-[12px] tw:text-color-lighter tw:mb-4!">
          دو تیم ورودی (شامل تیم‌های دارای استراحت) را برای جابه‌جایی جایگاه
          انتخاب کنید. فقط سری‌هایی که هنوز بازی ثبت‌شده ندارند قابل جابه‌جایی
          هستند.
        </div>

        <v-autocomplete
          v-model="firstKey"
          :items="options"
          item-title="label"
          item-value="key"
          variant="outlined"
          density="compact"
          hide-details
          dir="rtl"
          clearable
          no-data-text="تیمی برای جابه‌جایی یافت نشد"
          class="tw:mb-4!"
        >
          <template #label>
            <span class="tw:text-[12px]">تیم اول</span>
            <span class="tw:text-red-900 tw:dark:text-red-400 tw:text-[10px]">
              (الزامی)
            </span>
          </template>
        </v-autocomplete>

        <v-autocomplete
          v-model="secondKey"
          :items="secondOptions"
          item-title="label"
          item-value="key"
          variant="outlined"
          density="compact"
          hide-details
          dir="rtl"
          clearable
          no-data-text="تیمی برای جابه‌جایی یافت نشد"
        >
          <template #label>
            <span class="tw:text-[12px]">تیم دوم</span>
            <span class="tw:text-red-900 tw:dark:text-red-400 tw:text-[10px]">
              (الزامی)
            </span>
          </template>
        </v-autocomplete>
      </v-card-text>

      <v-card-actions class="tw:justify-end!">
        <v-btn
          variant="text"
          class="tw:text-[12px]!"
          @click="emit('update:modelValue', false)"
        >
          انصراف
        </v-btn>
        <v-btn
          class="tw:bg-secondary-dark! tw:dark:bg-secondary-dark! tw:text-white! tw:rounded-md!"
          :loading="loading"
          :disabled="loading || !firstKey || !secondKey"
          @click="onSubmit"
        >
          <icon-exchange class="tw:text-[18px]" />
          <span class="tw:mr-1! tw:text-[12px]! tw:px-2!">جابه‌جایی</span>
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import type { SwappableOption } from "~/composables/competition/useBracket";

const props = defineProps<{
  modelValue: boolean;
  options: SwappableOption[];
  loading: boolean;
}>();

const emit = defineEmits<{
  (e: "update:modelValue", value: boolean): void;
  (e: "submit", payload: { firstKey: string; secondKey: string }): void;
}>();

const firstKey = ref<string | null>(null);
const secondKey = ref<string | null>(null);

const secondOptions = computed(() =>
  props.options.filter((o) => o.key !== firstKey.value),
);

watch(firstKey, (val) => {
  if (val && val === secondKey.value) secondKey.value = null;
});

watch(
  () => props.modelValue,
  (open) => {
    if (open) {
      firstKey.value = null;
      secondKey.value = null;
    }
  },
);

const onSubmit = () => {
  if (!firstKey.value || !secondKey.value) return;
  emit("submit", { firstKey: firstKey.value, secondKey: secondKey.value });
};
</script>
