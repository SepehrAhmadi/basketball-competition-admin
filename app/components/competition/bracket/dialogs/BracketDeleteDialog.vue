<template>
  <v-dialog
    :model-value="modelValue"
    max-width="420"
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
          <div class="tw:text-[14px]! tw:text-white">حذف براکت</div>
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

      <v-card-text class="tw:text-[14px]! tw:text-center!">
        آیا از حذف کامل براکت مطمئن هستید؟
        <div class="tw:text-gray-600 tw:dark:text-gray-300 tw:text-[12px]! tw:mt-2!">
          تمام سری‌ها و بازی‌های شروع‌نشده‌ی براکت حذف می‌شوند و امکان ویرایش
          مرحله‌ی گروهی دوباره باز خواهد شد.
        </div>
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
          :disabled="loading"
          @click="emit('confirm')"
        >
          <icon-trash class="tw:text-[18px]" />
          <span class="tw:mr-1! tw:text-[12px]! tw:px-2!">حذف براکت</span>
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
defineProps<{
  modelValue: boolean;
  loading: boolean;
}>();

const emit = defineEmits<{
  (e: "update:modelValue", value: boolean): void;
  (e: "confirm"): void;
}>();
</script>
