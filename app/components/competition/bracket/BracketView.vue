<template>
  <div>
    <!-- Loading -->
    <div
      v-if="
        (bracketStore.loading && !bracketStore.bracket) ||
        (bracketStore.previewLoading && !bracketStore.bracket && !bracketStore.preview)
      "
      class="tw:flex tw:justify-center tw:py-16"
    >
      <v-progress-circular indeterminate color="primary" />
    </div>

    <!-- Format not set -->
    <div
      v-else-if="!format"
      class="tw:flex tw:flex-col tw:justify-center tw:items-center tw:gap-3 tw:py-16!"
    >
      <div class="tw:flex tw:items-center tw:gap-2">
        <icon-row-chart class="tw:text-color-lighter tw:text-[35px]" />
        <div class="tw:text-color-lighter tw:text-[14px]">
          ساختار مسابقات این لیگ هنوز تعیین نشده است.
        </div>
      </div>
      <v-btn
        v-if="perms.leaguesUpdate"
        class="tw:bg-secondary-dark! tw:text-white! tw:rounded-md!"
        @click="selection.goEditStructure()"
      >
        <icon-edit-box class="tw:text-[18px]" />
        <span class="tw:mr-1!">ویرایش ساختار</span>
      </v-btn>
    </div>

    <!-- Live bracket view -->
    <template v-else-if="bracketStore.bracket">
      <div class="tw:mt-4!">
        <BracketTree
          title="درخت مسابقات حذفی"
          :size="bracketStore.bracket.size"
          :total-rounds="bracketStore.bracket.totalRounds"
          :rounds="bracketStore.bracket.rounds"
          :can-update-best-of="perms.bracketsUpdate"
          :can-open-games="perms.gamesView"
          :is-mobile="isMobile"
          :loading="handlerStore.loadingBtn"
          @change-best-of="
            bracket.changeRoundBestOf($event.roundNumber, $event.bestOf)
          "
          @open-games="bracket.openSeriesGames($event)"
        />
      </div>
    </template>

    <!-- Preview mode (before creation) -->
    <template v-else>
      <v-row density="comfortable" class="tw:mt-4!">
        <!-- Right column: Seeds table (or Knockout manual order) -->
        <v-col cols="12" xl="4">
          <v-card rounded="lg" class="tw:p-4! tw:h-full!">
            <div class="tw:flex tw:items-center tw:justify-between tw:gap-2 tw:mb-3!">
              <div class="tw:flex tw:items-center tw:gap-1.5">
                <icon-list class="tw:text-[20px] tw:text-secondary-dark tw:dark:text-white" />
                <div class="tw:text-[15px]! tw:font-bold!">
                  {{
                    format === "KNOCKOUT_ONLY"
                      ? "چیدمان سید تیم‌ها"
                      : "پیش‌نمایش سیدبندی"
                  }}
                </div>
              </div>
              <v-chip
                v-if="bracketStore.preview?.byeCount > 0"
                size="x-small"
                color="info"
                variant="tonal"
              >
                {{ bracketStore.preview.byeCount }} استراحت
              </v-chip>
            </div>

            <v-alert
              v-for="(issue, i) in bracketStore.preview?.issues ?? []"
              :key="`${issue.code}-${i}`"
              :type="issue.severity === 'WARNING' ? 'warning' : 'info'"
              variant="tonal"
              density="compact"
              class="tw:text-[12px]! tw:mb-3!"
            >
              {{ issue.message }}
            </v-alert>

            <BracketSeedsTable
              v-if="format === 'KNOCKOUT_ONLY'"
              :items="bracket.knockoutCandidates.value"
              mode="knockout-order"
              @move-up="bracket.moveCandidateUp($event)"
              @move-down="bracket.moveCandidateDown($event)"
            />
            <BracketSeedsTable
              v-else
              :items="bracketStore.preview?.seeds ?? []"
              mode="grouped-preview"
            />
          </v-card>
        </v-col>

        <!-- Left column: Live preview bracket tree -->
        <v-col cols="12" xl="8">
          <BracketTree
            v-if="bracket.previewTree.value"
            title="پیش‌نمایش درخت براکت"
            :size="bracket.previewTree.value.size"
            :total-rounds="bracket.previewTree.value.totalRounds"
            :rounds="bracket.previewTree.value.rounds"
            preview-mode
            :is-mobile="isMobile"
          />

          <v-card v-else rounded="lg" class="tw:p-8! tw:h-full! tw:flex tw:items-center tw:justify-center">
            <div class="tw:flex tw:flex-col tw:items-center tw:gap-2 tw:text-center">
              <icon-row-chart class="tw:text-color-lighter tw:text-[35px]" />
              <div class="tw:text-color-lighter tw:text-[14px]">
                {{
                  bracketStore.createLock?.message ??
                  "پس از تکمیل مرحله‌ی گروهی و داشتن حداقل ۲ تیم، پیش‌نمایش براکت نمایش داده می‌شود."
                }}
              </div>
            </div>
          </v-card>
        </v-col>
      </v-row>
    </template>

    <!-- Dialogs -->
    <BracketSeedsDialog
      v-model="bracket.seedsDialogOpen.value"
      :seeds="bracket.liveSeeds.value"
    />

    <BracketSwapDialog
      v-model="bracket.swapDialogOpen.value"
      :options="bracket.swappableOptions.value"
      :loading="handlerStore.loadingBtn"
      @submit="bracket.submitSwap($event.firstKey, $event.secondKey)"
    />

    <BracketDeleteDialog
      v-model="bracket.deleteDialogOpen.value"
      :loading="handlerStore.loadingBtn"
      @confirm="bracket.confirmDelete()"
    />

    <BracketSeriesGamesDialog
      v-model="bracket.seriesDialogOpen.value"
      :series="bracket.activeSeries.value"
      :total-rounds="bracketStore.bracket?.totalRounds ?? 1"
      :games="bracketStore.seriesGames"
      :games-loading="bracketStore.seriesGamesLoading"
      :statuses="dropdownStore.gameStatuses"
      :can="{
        create: perms.gamesCreate,
        update: perms.gamesUpdate,
        result: perms.gamesResult,
        delete: perms.gamesDelete,
      }"
      :loading-btn="handlerStore.loadingBtn"
      :is-mobile="isMobile"
      @create-game="bracket.createSeriesGame($event)"
      @update-schedule="
        bracket.updateSeriesGameSchedule($event.gameId, {
          scheduledDate: $event.scheduledDate,
          scheduledTime: $event.scheduledTime,
        })
      "
      @game-action="gameActions.handle($event.key, $event.game)"
      @invalid="handlerStore.setError($event)"
    />

    <!-- Reuse shared Game action dialogs when BracketView is active -->
    <GameResultDialog
      v-model="gameActions.resultDialogOpen.value"
      :target="gameActions.resultTarget.value"
      :loading="gameActions.loading.value"
      @submit="gameActions.submitResult($event)"
    />

    <GameCancelDialog
      v-model="gameActions.cancelDialogOpen.value"
      :target="gameActions.cancelTarget.value"
      :loading="gameActions.loading.value"
      @submit="gameActions.submitCancel($event)"
    />

    <GameConfirmDialog
      v-model="gameActions.confirmOpen.value"
      :type="gameActions.confirmType.value"
      :target="gameActions.confirmTarget.value"
      :loading="gameActions.loading.value"
      @confirm="gameActions.confirmAction()"
    />
  </div>
</template>

<script setup lang="ts">
import { useCompetition } from "~/composables/competition/useCompetitionContext";
import BracketTree from "./BracketTree.vue";
import BracketSeedsTable from "./BracketSeedsTable.vue";
import BracketSeedsDialog from "./dialogs/BracketSeedsDialog.vue";
import BracketSwapDialog from "./dialogs/BracketSwapDialog.vue";
import BracketDeleteDialog from "./dialogs/BracketDeleteDialog.vue";
import BracketSeriesGamesDialog from "./dialogs/BracketSeriesGamesDialog.vue";
import GameResultDialog from "~/components/competition/games/dialogs/GameResultDialog.vue";
import GameCancelDialog from "~/components/competition/games/dialogs/GameCancelDialog.vue";
import GameConfirmDialog from "~/components/competition/games/dialogs/GameConfirmDialog.vue";

const competition = useCompetition();
const {
  bracketStore,
  dropdownStore,
  handlerStore,
  perms,
  format,
  isMobile,
  selection,
  bracket,
  gameActions,
} = competition;
</script>
