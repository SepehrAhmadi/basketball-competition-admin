<template>
  <div>
    <!-- Before bracket creation -->
    <template v-if="!bracketStore.bracket">
      <v-card-title
        dir="rtl"
        class="tw:flex! tw:items-center! tw:gap-1! tw:text-[14px]! tw:font-bold! tw:mb-2! tw:mt-2!"
      >
        <icon-plus class="tw:text-[20px]" />
        <span>ساخت براکت</span>
      </v-card-title>

      <v-card-text>
        <v-alert
          v-if="bracketStore.createLock"
          type="warning"
          variant="tonal"
          density="compact"
          class="tw:text-[12px]!"
        >
          {{ bracketStore.createLock.message }}
        </v-alert>

        <v-alert
          v-else-if="!perms.bracketsCreate"
          type="info"
          variant="tonal"
          density="compact"
          class="tw:text-[12px]!"
        >
          شما دسترسی ساخت براکت ندارید.
        </v-alert>

        <template v-else>
          <v-select
            v-model="bracket.defaultBestOf.value"
            :items="BEST_OF_OPTIONS"
            item-title="label"
            item-value="value"
            variant="outlined"
            density="compact"
            hide-details
            dir="rtl"
          >
            <template #label>
              <span class="tw:text-[12px]">تعداد بازی پیش‌فرض هر سری</span>
            </template>
          </v-select>

          <div
            v-if="format === 'KNOCKOUT_ONLY'"
            class="tw:text-[11px] tw:text-color-lighter tw:mt-2!"
          >
            ترتیب سیدبندی تیم‌ها را از ستون سمت راست تنظیم کرده و سپس براکت را
            بسازید.
          </div>

          <v-btn
            block
            class="tw:mt-4! tw:bg-secondary-dark! tw:dark:bg-secondary-dark! tw:text-white! tw:rounded-md!"
            :loading="handlerStore.loadingBtn"
            :disabled="handlerStore.loadingBtn || !canSubmitCreate"
            @click="bracket.submitCreate()"
          >
            <icon-check class="tw:text-[18px]" />
            <span class="tw:mr-1! tw:text-[12px]!">ساخت براکت (پیش‌نویس)</span>
          </v-btn>
        </template>
      </v-card-text>
    </template>

    <!-- After bracket creation -->
    <template v-else>
      <v-card-title
        dir="rtl"
        class="tw:flex! tw:items-center! tw:justify-between! tw:gap-2! tw:text-[14px]! tw:font-bold! tw:mb-2! tw:mt-2!"
      >
        <div class="tw:flex tw:items-center tw:gap-1">
          <icon-cup class="tw:text-[20px]" />
          <span>مدیریت براکت</span>
        </div>
        <v-chip
          size="x-small"
          variant="tonal"
          :color="
            bracketStore.bracket.status === 'PUBLISHED' ? 'success' : 'warning'
          "
        >
          {{
            bracketStore.bracket.status === "PUBLISHED"
              ? "منتشرشده"
              : "پیش‌نویس"
          }}
        </v-chip>
      </v-card-title>

      <v-card-text class="tw:flex-1! tw:flex! tw:flex-col!">
        <!-- Advisories -->
        <div
          v-if="(bracketStore.bracket.issues ?? []).length > 0"
          class="tw:flex tw:flex-col tw:gap-2 tw:mb-3!"
        >
          <v-alert
            v-for="(issue, i) in bracketStore.bracket.issues"
            :key="`${issue.code}-${i}`"
            :type="issue.severity === 'WARNING' ? 'warning' : 'info'"
            variant="tonal"
            density="compact"
            class="tw:text-[12px]!"
          >
            {{ issue.message }}
          </v-alert>
        </div>

        <v-row density="compact" class="tw:mt-auto! tw:flex-none!">
          <!-- Publish / Unpublish -->
          <v-col v-if="perms.bracketsUpdate" cols="12" sm="6" lg="3">
            <v-tooltip
              location="top"
              :disabled="!statusActionLock"
            >
              <template #activator="{ props: tipProps }">
                <div v-bind="tipProps">
                  <v-btn
                    block
                    size="small"
                    :disabled="!!statusActionLock || handlerStore.loadingBtn"
                    :loading="handlerStore.loadingBtn"
                    class="tw:bg-secondary-dark! tw:dark:bg-secondary-dark! tw:text-white! tw:rounded-md! tw:px-2!"
                    @click="
                      bracket.changeStatus(
                        bracketStore.bracket.status === 'PUBLISHED'
                          ? 'DRAFT'
                          : 'PUBLISHED',
                      )
                    "
                  >
                    <icon-view
                      v-if="bracketStore.bracket.status !== 'PUBLISHED'"
                      class="tw:text-[16px]"
                    />
                    <icon-view-off v-else class="tw:text-[16px]" />
                    <span class="tw:mr-1! tw:text-[11px]! tw:2xl:text-[12px]!">
                      {{
                        bracketStore.bracket.status === "PUBLISHED"
                          ? "برگشت به پیش‌نویس"
                          : "انتشار براکت"
                      }}
                    </span>
                  </v-btn>
                </div>
              </template>
              <span class="tw:text-xs tw:p-2">{{
                statusActionLock?.message
              }}</span>
            </v-tooltip>
          </v-col>

          <!-- Swap teams -->
          <v-col v-if="perms.bracketsUpdate" cols="12" sm="6" lg="3">
            <v-btn
              block
              size="small"
              variant="outlined"
              class="tw:text-[11px]! tw:2xl:text-[12px]! tw:rounded-md! tw:px-2!"
              :disabled="!bracket.canSwapAny.value || handlerStore.loadingBtn"
              @click="bracket.swapDialogOpen.value = true"
            >
              <icon-exchange class="tw:text-[16px]" />
              <span class="tw:mr-1!">جابه‌جایی تیم‌ها</span>
            </v-btn>
          </v-col>

          <!-- View Seeds -->
          <v-col cols="12" sm="6" lg="3">
            <v-btn
              block
              size="small"
              variant="outlined"
              class="tw:text-[11px]! tw:2xl:text-[12px]! tw:rounded-md! tw:px-2!"
              @click="bracket.seedsDialogOpen.value = true"
            >
              <icon-list class="tw:text-[16px]" />
              <span class="tw:mr-1!">مشاهده سیدها</span>
            </v-btn>
          </v-col>

          <!-- Delete bracket -->
          <v-col v-if="perms.bracketsDelete" cols="12" sm="6" lg="3">
            <v-tooltip
              location="top"
              :disabled="!bracketStore.bracket.deleteLock"
            >
              <template #activator="{ props: tipProps }">
                <div v-bind="tipProps">
                  <v-btn
                    block
                    size="small"
                    variant="outlined"
                    color="error"
                    class="tw:text-[11px]! tw:2xl:text-[12px]! tw:rounded-md! tw:px-2!"
                    :disabled="
                      !!bracketStore.bracket.deleteLock ||
                      handlerStore.loadingBtn
                    "
                    @click="bracket.deleteDialogOpen.value = true"
                  >
                    <icon-trash class="tw:text-[16px]" />
                    <span class="tw:mr-1!">حذف براکت</span>
                  </v-btn>
                </div>
              </template>
              <span class="tw:text-xs tw:p-2">{{
                bracketStore.bracket.deleteLock?.message
              }}</span>
            </v-tooltip>
          </v-col>
        </v-row>
      </v-card-text>
    </template>
  </div>
</template>

<script setup lang="ts">
import { useCompetition } from "~/composables/competition/useCompetitionContext";
import { BEST_OF_OPTIONS } from "~/utils/bracket/bracket";

const competition = useCompetition();
const { bracketStore, handlerStore, perms, format, bracket } = competition;

const canSubmitCreate = computed(() => {
  if (bracketStore.createLock) return false;
  if (format.value === "KNOCKOUT_ONLY") {
    return bracket.knockoutCandidates.value.length >= 2;
  }
  return (bracketStore.preview?.seeds?.length ?? 0) >= 2;
});

const statusActionLock = computed(() => {
  const b = bracketStore.bracket;
  if (!b) return null;
  return b.status === "PUBLISHED" ? b.unpublishLock : b.publishLock;
});
</script>
