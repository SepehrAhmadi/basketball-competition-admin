<template>
  <v-card
    rounded="lg"
    class="tw:p-1.5! tw:h-full! tw:flex! tw:flex-col! tw:min-h-0"
  >
    <!-- Team Header (compact) -->
    <div
      class="tw:flex tw:items-center tw:justify-between tw:gap-1.5 tw:pb-1.5! tw:mb-1.5! tw:border-b tw:border-gray-200 tw:dark:border-gray-700"
    >
      <div class="tw:flex tw:items-center tw:gap-1.5 tw:min-w-0">
        <v-avatar size="26" class="tw:bg-secondary-dark! tw:p-0.5! tw:shrink-0">
          <v-img :src="teamLogo" cover />
        </v-avatar>
        <span class="tw:text-[12px] tw:font-bold tw:truncate">
          {{ team.team.name }}
        </span>
      </div>

      <v-btn
        v-if="editable"
        size="x-small"
        variant="outlined"
        class="tw:text-[11px]! tw:rounded-md! tw:border-gray-300! tw:dark:border-gray-600! tw:h-6!"
        :disabled="mutating"
        @click="emit('open-starters')"
      >
        <icon-users class="tw:text-[13px] tw:ml-1!" />
        <span>ترکیب ۵ نفره</span>
      </v-btn>
    </div>

    <!-- On Court Players (compact rows) -->
    <div
      v-if="onCourt.length === 0"
      class="tw:flex tw:flex-col tw:items-center tw:justify-center tw:gap-1.5 tw:py-4! tw:text-center tw:bg-gray-50 tw:dark:bg-gray-800 tw:border tw:border-gray-200 tw:dark:border-gray-700 tw:rounded-lg tw:mb-2!"
    >
      <div class="tw:text-[11px] tw:text-color-lighter">
        هنوز ۵ نفر داخل زمین انتخاب نشده‌اند.
      </div>
      <v-btn
        v-if="editable"
        size="x-small"
        class="tw:bg-secondary-dark! tw:text-white! tw:rounded-md! tw:text-[11px]!"
        :disabled="mutating"
        @click="emit('open-starters')"
      >
        <icon-users class="tw:text-[13px] tw:ml-1!" />
        <span>انتخاب ۵ نفر شروع‌کننده</span>
      </v-btn>
    </div>

    <div v-else class="tw:space-y-1!">
      <div
        v-for="p in onCourt"
        :key="p.leagueTeamMemberId"
        class="tw:flex tw:items-center tw:justify-between tw:gap-1.5 tw:px-1.5! tw:py-0.5! tw:rounded-md tw:border tw:cursor-pointer tw:transition"
        :class="[
          selectedMemberId === p.leagueTeamMemberId
            ? 'tw:border-gray-400! tw:dark:border-gray-400! tw:bg-gray-100/90 tw:dark:bg-white/10 tw:shadow-xs'
            : p.pf >= 5
              ? 'tw:border-red-300 tw:dark:border-red-500/40 tw:bg-red-500/5'
              : 'tw:border-gray-200 tw:dark:border-gray-700 tw:bg-gray-50/50 tw:dark:bg-gray-800/40 tw:hover:bg-gray-100/60 tw:dark:hover:bg-white/5',
        ]"
        @click="emit('select', p.leagueTeamMemberId)"
      >
        <div class="tw:flex tw:items-center tw:gap-1.5 tw:min-w-0">
          <span
            class="tw:w-7 tw:h-7 tw:shrink-0 tw:rounded-md tw:bg-gray-200/80 tw:dark:bg-gray-700 tw:flex tw:items-center tw:justify-center tw:text-[13px] tw:font-extrabold tw:tabular-nums"
          >
            {{ p.jerseyNumber ?? "—" }}
          </span>
          <div class="tw:min-w-0">
            <div
              class="tw:text-[12px] tw:font-semibold tw:truncate tw:flex tw:items-center tw:gap-1"
            >
              <span class="tw:truncate">{{ p.fullName }}</span>
              <v-chip
                v-if="p.pf >= 5"
                size="x-small"
                color="error"
                variant="tonal"
                class="tw:h-4! tw:text-[9px]! tw:px-1!"
              >
                ۵ خطا
              </v-chip>
            </div>
            <v-tooltip location="top">
              <template #activator="{ props: tipProps }">
                <div
                  v-bind="tipProps"
                  class="tw:inline-flex tw:items-center tw:gap-1 tw:mt-0.5!"
                >
                  <span
                    v-for="dot in 5"
                    :key="dot"
                    class="tw:w-1.5 tw:h-1.5 tw:rounded-full"
                    :class="
                      dot <= p.pf
                        ? p.pf >= 5
                          ? 'tw:bg-red-500'
                          : 'tw:bg-amber-500'
                        : 'tw:bg-gray-300 tw:dark:bg-gray-600'
                    "
                  />
                </div>
              </template>
              <span class="tw:text-xs tw:p-1.5">{{ p.pf }} از ۵ خطای شخصی</span>
            </v-tooltip>
          </div>
        </div>

        <div class="tw:flex tw:items-center tw:gap-3 tw:shrink-0">
          <span class="tw:text-[11px] tw:font-bold tw:tabular-nums">
            {{ p.points }}
            <span class="tw:text-[10px] tw:font-normal tw:text-color-lighter">
              امتیاز
            </span>
          </span>
          <v-tooltip v-if="editable" location="top">
            <template #activator="{ props: tipProps }">
              <v-btn
                v-bind="tipProps"
                icon
                size="small"
                density="compact"
                rounded="circle"
                class="tw:w-7! tw:h-7!"
                :variant="
                  swapOutMemberId === p.leagueTeamMemberId ? 'flat' : 'outlined'
                "
                :class="
                  swapOutMemberId === p.leagueTeamMemberId
                    ? 'tw:bg-secondary-dark! tw:text-white! tw:rounded-full!'
                    : 'tw:border-gray-300! tw:dark:border-gray-600! tw:rounded-full!'
                "
                aria-label="تعویض بازیکن"
                :disabled="mutating"
                @click.stop="
                  swapOutMemberId === p.leagueTeamMemberId
                    ? emit('cancel-swap')
                    : emit('start-swap', p.leagueTeamMemberId)
                "
              >
                <icon-exchange class="tw:text-[13px]" />
              </v-btn>
            </template>
            <span class="tw:text-xs tw:p-2">تعویض</span>
          </v-tooltip>
        </div>
      </div>
    </div>

    <!-- Bench Players (grows to fill remaining card height with internal scroll) -->
    <div
      class="tw:mt-2! tw:pt-2! tw:border-t tw:border-gray-200 tw:dark:border-gray-700 tw:flex-1 tw:min-h-0 tw:flex tw:flex-col"
    >
      <div class="tw:flex tw:items-center tw:justify-between tw:gap-1.5 tw:mb-1.5! tw:shrink-0">
        <span class="tw:inline-flex tw:items-center tw:gap-1 tw:text-[11px] tw:text-color-lighter">
          <icon-users class="tw:text-[14px]" />
          <span>نیمکت ({{ bench.length }})</span>
          <template v-if="swapOutMemberId !== null">
            — بازیکن جایگزین را انتخاب کنید
          </template>
          <template
            v-else-if="editable && onCourt.length > 0 && onCourt.length < 5"
          >
            — برای ورود کلیک کنید
          </template>
        </span>
        <v-btn
          v-if="swapOutMemberId !== null"
          size="x-small"
          variant="text"
          color="error"
          class="tw:h-5! tw:text-[10px]!"
          @click="emit('cancel-swap')"
        >
          لغو تعویض
        </v-btn>
      </div>

      <div
        v-if="bench.length === 0"
        class="tw:text-[11px] tw:text-color-lighter tw:py-1!"
      >
        بازیکنی روی نیمکت نیست.
      </div>
      <div
        v-else
        class="tiny-scroll tw:space-y-1! tw:flex-1 tw:min-h-0 tw:max-h-72 tw:lg:max-h-none! tw:overflow-y-auto tw:pl-1!"
      >
        <div
          v-for="p in bench"
          :key="p.leagueTeamMemberId"
          class="tw:flex tw:items-center tw:justify-between tw:gap-1.5 tw:px-1.5! tw:py-0.5! tw:rounded-md tw:border tw:cursor-pointer tw:transition"
          :class="[
            swapOutMemberId !== null
              ? 'tw:border-gray-400! tw:bg-gray-100/80 tw:dark:bg-white/10'
              : selectedMemberId === p.leagueTeamMemberId
                ? 'tw:border-gray-400! tw:dark:border-gray-400! tw:bg-gray-100/90 tw:dark:bg-white/10 tw:shadow-xs'
                : 'tw:border-gray-200 tw:dark:border-gray-700 tw:bg-gray-50/40 tw:dark:bg-gray-800/30 tw:hover:bg-gray-100/60 tw:dark:hover:bg-white/5',
          ]"
          @click="onBenchClick(p.leagueTeamMemberId)"
        >
          <div class="tw:flex tw:items-center tw:gap-1.5 tw:min-w-0">
            <span
              class="tw:w-7 tw:h-7 tw:shrink-0 tw:rounded-md tw:bg-gray-200/70 tw:dark:bg-gray-700 tw:flex tw:items-center tw:justify-center tw:text-[13px] tw:font-extrabold tw:tabular-nums"
            >
              {{ p.jerseyNumber ?? "—" }}
            </span>
            <div class="tw:min-w-0">
              <div class="tw:text-[12px] tw:font-medium tw:truncate">
                {{ p.fullName }}
              </div>
              <v-tooltip location="top">
                <template #activator="{ props: tipProps }">
                  <div
                    v-bind="tipProps"
                    class="tw:inline-flex tw:items-center tw:gap-1 tw:mt-0.5!"
                  >
                    <span
                      v-for="dot in 5"
                      :key="dot"
                      class="tw:w-1.5 tw:h-1.5 tw:rounded-full"
                      :class="
                        dot <= p.pf
                          ? p.pf >= 5
                            ? 'tw:bg-red-500'
                            : 'tw:bg-amber-500'
                          : 'tw:bg-gray-300 tw:dark:bg-gray-600'
                      "
                    />
                  </div>
                </template>
                <span class="tw:text-xs tw:p-1.5">{{ p.pf }} از ۵ خطای شخصی</span>
              </v-tooltip>
            </div>
          </div>

          <div class="tw:flex tw:items-center tw:gap-1.5 tw:shrink-0">
            <span class="tw:text-[11px] tw:font-bold tw:tabular-nums">
              {{ p.points }}
              <span class="tw:text-[10px] tw:font-normal tw:text-color-lighter">
                امتیاز
              </span>
            </span>
            <v-chip
              v-if="swapOutMemberId !== null"
              size="x-small"
              variant="tonal"
              class="tw:h-4! tw:text-[10px]!"
            >
              ورود
            </v-chip>
          </div>
        </div>
      </div>
    </div>
  </v-card>
</template>

<script setup lang="ts">
import defaultTeamLogo from "~/assets/image/icon/team.png";

const props = defineProps<{
  team: any;
  roster: any[];
  side: "home" | "away";
  selectedMemberId: number | null;
  swapOutMemberId: number | null;
  editable: boolean;
  mutating: boolean;
}>();

const emit = defineEmits<{
  (e: "select", memberId: number): void;
  (e: "start-swap", memberId: number): void;
  (e: "cancel-swap"): void;
  (e: "complete-swap", inMemberId: number): void;
  (e: "open-starters"): void;
}>();

const teamLogo = computed(() => props.team?.team?.logoUrl || defaultTeamLogo);
const onCourt = computed(() => props.roster.filter((r) => r.isOnCourt));
const bench = computed(() => props.roster.filter((r) => !r.isOnCourt));

const onBenchClick = (memberId: number) => {
  if (
    props.editable &&
    (props.swapOutMemberId !== null || onCourt.value.length < 5)
  ) {
    emit("complete-swap", memberId);
    return;
  }
  emit("select", memberId);
};
</script>

<style scoped>
.tiny-scroll {
  scrollbar-width: thin;
  scrollbar-color: rgba(156, 163, 175, 0.5) transparent;
}
.tiny-scroll::-webkit-scrollbar {
  width: 3px;
}
.tiny-scroll::-webkit-scrollbar-track {
  background: transparent;
}
.tiny-scroll::-webkit-scrollbar-thumb {
  background-color: rgba(156, 163, 175, 0.55);
  border-radius: 9999px;
}
.tiny-scroll::-webkit-scrollbar-button {
  display: none;
  width: 0;
  height: 0;
}
</style>
