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
          <div class="tw:text-[14px]! tw:text-white">
            انتخاب ۵ نفر داخل زمین — {{ teamName }}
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

      <v-card-text class="tw:max-h-[65vh] tw:overflow-y-auto">
        <div class="tw:flex tw:items-center tw:justify-between tw:mb-3!">
          <span class="tw:text-[12px] tw:text-color-lighter">
            ۱ تا ۵ بازیکن را انتخاب کنید
          </span>
          <v-chip
            size="small"
            variant="tonal"
            :color="selectedIds.length === 5 ? 'success' : 'primary'"
          >
            {{ selectedIds.length }} / 5 انتخاب‌شده
          </v-chip>
        </div>

        <div class="tw:flex tw:flex-col tw:gap-2.5">
          <div
            v-for="p in roster"
            :key="p.leagueTeamMemberId"
            class="tw:flex tw:items-center tw:justify-between tw:gap-3 tw:rounded-lg tw:border-2 tw:p-2! tw:cursor-pointer tw:transition"
            :class="
              isSelected(p.leagueTeamMemberId)
                ? 'tw:border-green-500 tw:bg-green-100 tw:dark:bg-green-900/20'
                : 'tw:border-transparent tw:bg-black/5 tw:dark:bg-white/5'
            "
            @click="toggle(p.leagueTeamMemberId)"
          >
            <div class="tw:flex tw:items-center tw:gap-2">
              <span
                class="tw:w-9 tw:h-8 tw:shrink-0 tw:rounded-md tw:bg-gray-200/80 tw:dark:bg-gray-700 tw:flex tw:items-center tw:justify-center tw:text-[15px] tw:font-extrabold tw:tabular-nums"
              >
                {{ p.jerseyNumber ?? "—" }}
              </span>
              <span class="tw:text-[13px] tw:font-medium">{{ p.fullName }}</span>
            </div>
            <v-btn
              icon
              size="small"
              variant="text"
              :color="isSelected(p.leagueTeamMemberId) ? 'success' : 'default'"
              :aria-label="
                isSelected(p.leagueTeamMemberId)
                  ? 'حذف از ترکیب'
                  : 'افزودن به ترکیب'
              "
              @click.stop="toggle(p.leagueTeamMemberId)"
            >
              <icon-check
                v-if="isSelected(p.leagueTeamMemberId)"
                class="tw:text-[20px]"
              />
              <icon-plus v-else class="tw:text-[20px]" />
            </v-btn>
          </div>
        </div>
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
          class="tw:bg-secondary-dark! tw:text-white! tw:rounded-md!"
          :loading="loading"
          :disabled="loading || selectedIds.length === 0 || selectedIds.length > 5"
          @click="emit('submit', selectedIds)"
        >
          <icon-check class="tw:text-[18px]" />
          <span class="tw:mr-1! tw:text-[12px]!">ثبت ترکیب</span>
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
const props = defineProps<{
  modelValue: boolean;
  teamName: string;
  roster: any[];
  loading: boolean;
}>();

const emit = defineEmits<{
  (e: "update:modelValue", value: boolean): void;
  (e: "submit", memberIds: number[]): void;
}>();

const selectedIds = ref<number[]>([]);

watch(
  () => props.modelValue,
  (open) => {
    if (!open) return;
    const onCourt = props.roster
      .filter((r) => r.isOnCourt)
      .map((r) => r.leagueTeamMemberId);
    selectedIds.value =
      onCourt.length > 0
        ? onCourt.slice(0, 5)
        : props.roster.slice(0, 5).map((r) => r.leagueTeamMemberId);
  },
);

const isSelected = (id: number) => selectedIds.value.includes(id);

const toggle = (id: number) => {
  if (isSelected(id)) {
    selectedIds.value = selectedIds.value.filter((x) => x !== id);
  } else if (selectedIds.value.length < 5) {
    selectedIds.value = [...selectedIds.value, id];
  }
};
</script>
