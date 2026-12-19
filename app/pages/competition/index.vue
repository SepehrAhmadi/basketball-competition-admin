<template>
  <div dir="rtl">
    <!-- ── competition.view guard ── -->
    <v-row v-if="!perms.competitionView">
      <v-col cols="12">
        <v-card class="tw:rounded-xl!">
          <v-card-text
            class="tw:flex tw:flex-col tw:items-center tw:justify-center tw:gap-2 tw:py-16!"
          >
            <icon-lock class="tw:text-[35px] tw:text-color-lighter" />
            <div class="tw:text-color-lighter tw:text-[14px]">
              شما دسترسی لازم برای مشاهده این بخش را ندارید.
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <template v-else>
      <LeagueToolbar
        :model-value="selectedLeagueId"
        :items="selection.leagueOptions.value"
        :select-disabled="mutating"
        :refresh-disabled="!selectedLeagueId || mutating || isRefreshing"
        :refresh-loading="isRefreshing"
        :active-view="activeView"
        :show-view-switch="pageState === 'ready' && !!league && hasBothViews"
        :can-groups="canGroups"
        :can-games="canGames"
        :can-brackets="canBrackets"
        @select="selection.onLeagueSelect($event)"
        @search="selection.onLeagueSearch($event)"
        @refresh="selection.onRefresh()"
        @update:active-view="activeView = $event"
      />

      <!-- ── No league selected ── -->
      <div
        v-if="pageState === 'idle'"
        class="tw:flex tw:justify-center tw:items-center tw:gap-2 tw:py-16!"
      >
        <icon-row-chart class="tw:text-color-lighter tw:text-[35px]" />
        <div class="tw:text-color-lighter tw:text-[14px]">
          برای شروع، یک لیگ را انتخاب کنید.
        </div>
      </div>

      <!-- ── Loading ── -->
      <div
        v-else-if="pageState === 'loading'"
        class="tw:flex tw:justify-center tw:py-16"
      >
        <v-progress-circular indeterminate color="primary" />
      </div>

      <!-- ── Load failed / not found ── -->
      <div
        v-else-if="pageState === 'error'"
        class="tw:flex tw:flex-col tw:justify-center tw:items-center tw:gap-3 tw:py-16!"
      >
        <div class="tw:flex tw:items-center tw:gap-2">
          <icon-row-chart class="tw:text-color-lighter tw:text-[35px]" />
          <div class="tw:text-color-lighter tw:text-[14px]">
            دریافت اطلاعات لیگ ناموفق بود یا لیگ مورد نظر یافت نشد.
          </div>
        </div>
        <v-btn
          class="tw:bg-secondary-dark! tw:text-white! tw:rounded-md!"
          :loading="pageState === 'loading'"
          :disabled="pageState === 'loading'"
          @click="selection.loadLeague(selectedLeagueId)"
        >
          <icon-refresh class="tw:text-[18px]" />
          <span class="tw:mr-1!">تلاش دوباره</span>
        </v-btn>
      </div>

      <template v-else-if="pageState === 'ready' && league">
        <v-row density="comfortable">
          <v-col cols="12" xl="7">
            <LeagueInfoCard
              :league="league"
              :format="format"
              :is-grouped-format="isGroupedFormat"
              :format-label="formatLabel"
              :round-type-label="roundTypeLabel"
              :qualifiers-label="qualifiersLabel"
              :default-qualifiers="defaultQualifiers"
              :min-birth-date="minBirthDate"
            />
          </v-col>
          <v-col cols="12" xl="5">
            <CompetitionSidePanel />
          </v-col>
        </v-row>

        <!-- ── No accessible view ── -->
        <div
          v-if="!canGroups && !canGames && !canBrackets"
          class="tw:flex tw:justify-center tw:items-center tw:gap-2 tw:py-16!"
        >
          <icon-lock class="tw:text-color-lighter tw:text-[35px]" />
          <div class="tw:text-color-lighter tw:text-[14px]">
            برای مشاهده‌ی بخش‌های این صفحه دسترسی لازم را ندارید.
          </div>
        </div>

        <GroupsBoard v-else-if="activeView === 'groups'" />
        <GamesView v-else-if="activeView === 'games' && canGames" />
        <BracketView v-else-if="activeView === 'bracket' && canBrackets" />
      </template>
    </template>
  </div>
</template>

<script setup lang="ts">
import {
  createCompetitionContext,
  provideCompetition,
} from "~/composables/competition/useCompetitionContext";
import { useGamesList } from "~/composables/competition/useGamesList";
import { useGroupsBoard } from "~/composables/competition/useGroupsBoard";
import { useTeamMove } from "~/composables/competition/useTeamMove";
import { useGameForm } from "~/composables/competition/useGameForm";
import { useGameActions } from "~/composables/competition/useGameActions";
import { useBracket } from "~/composables/competition/useBracket";
import { useLeagueSelection } from "~/composables/competition/useLeagueSelection";
import LeagueToolbar from "~/components/competition/league/LeagueToolbar.vue";
import LeagueInfoCard from "~/components/competition/league/LeagueInfoCard.vue";
import CompetitionSidePanel from "~/components/competition/CompetitionSidePanel.vue";
import GroupsBoard from "~/components/competition/groups/GroupsBoard.vue";
import GamesView from "~/components/competition/games/GamesView.vue";
import BracketView from "~/components/competition/bracket/BracketView.vue";

const { setPageTitle } = usePageTitle();
watchEffect(() => {
  setPageTitle("مدیریت مسابقات");
});

const ctx = createCompetitionContext();
const games = useGamesList(ctx);
const board = useGroupsBoard(ctx, games);
const bracket = useBracket(ctx, board);
const teamMove = useTeamMove(ctx, board);
const gameForm = useGameForm(ctx, games, board, () => bracket.refreshBracket());
const gameActions = useGameActions(ctx, games, gameForm);
const selection = useLeagueSelection(ctx, {
  games,
  board,
  gameForm,
  gameActions,
  bracket,
});

provideCompetition({
  ...ctx,
  games,
  board,
  bracket,
  teamMove,
  gameForm,
  gameActions,
  selection,
});

// Refs must be top-level bindings to be unwrapped in the template.
const {
  perms,
  selectedLeagueId,
  league,
  pageState,
  activeView,
  mutating,
  format,
  isGroupedFormat,
  hasBothViews,
  formatLabel,
  roundTypeLabel,
  qualifiersLabel,
  defaultQualifiers,
  minBirthDate,
  canGroups,
  canGames,
  canBrackets,
} = ctx;

const route = useRoute();
const router = useRouter();

watch(activeView, (view) => {
  // The hidden form must never keep stale edit data.
  gameForm.resetGameForm();
  board.openCreate();
  if (route.query.view !== view) {
    router.replace({ query: { ...route.query, view } });
  }
  if (view === "games" && selectedLeagueId.value) {
    games.loadGames();
    games.loadFilterOptions();
  } else if (view === "bracket" && selectedLeagueId.value) {
    bracket.loadBracket();
  }
});

const isRefreshing = computed(
  () =>
    pageState.value === "loading" ||
    ctx.groupStore.loading ||
    ctx.groupStore.unassignedLoading ||
    ctx.gameStore.loading ||
    ctx.bracketStore.loading,
);

onMounted(() => selection.init());
</script>

<style>
.team-ghost {
  opacity: 0.5;
}
.compact-chips > .v-col {
  padding: 2px !important;
}
.compact-chips > .v-col > div {
  padding: 4px 8px !important;
  gap: 6px !important;
  min-height: 34px !important;
}
</style>
