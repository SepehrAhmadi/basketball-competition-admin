<template>
  <div class="tw:flex tw:flex-col tw:gap-3 tw:mb-4!">
    <v-alert
      v-if="!isLiveReadOnly && hasAnyMismatch"
      type="warning"
      variant="tonal"
      density="compact"
      class="tw:text-[12px]!"
    >
      مجموع امتیاز بازیکنان با نتیجه‌ی ثبت‌شده‌ی بازی تفاوت دارد (ذخیره مجاز است).
    </v-alert>

    <v-card
      v-for="side in sides"
      :key="side.key"
      rounded="lg"
      class="tw:p-3!"
    >
      <div
        class="tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-2 tw:mb-2!"
      >
        <div class="tw:flex tw:items-center tw:gap-2">
          <v-avatar size="26" class="tw:bg-secondary-dark! tw:p-0.5! tw:shrink-0">
            <v-img :src="side.logoUrl" cover />
          </v-avatar>
          <span class="tw:text-[14px] tw:font-bold">{{ side.teamName }}</span>
        </div>

        <div class="tw:flex tw:items-center tw:gap-2 tw:text-[12px]">
          <v-chip
            size="small"
            variant="tonal"
            :color="
              !isLiveReadOnly &&
              side.officialScore !== null &&
              side.sumPoints !== side.officialScore
                ? 'warning'
                : 'success'
            "
          >
            جمع امتیاز آمار: {{ side.sumPoints }}
            <template v-if="side.officialScore !== null">
              / نتیجه‌ی بازی: {{ side.officialScore }}
            </template>
          </v-chip>
        </div>
      </div>

      <div
        v-if="side.rows.length === 0"
        class="tw:text-[12px] tw:text-color-lighter tw:py-4! tw:text-center"
      >
        بازیکنی در راستر این تیم برای این بازی ثبت نشده است.
      </div>

      <!-- Read-only Live Box Score -->
      <div v-else-if="isLiveReadOnly" class="tw:overflow-x-auto">
        <v-table density="compact" class="scoresheet-table tw:text-[12px]!">
          <thead>
            <tr>
              <th class="tw:whitespace-nowrap">بازیکن</th>
              <th>وضعیت</th>
              <th>PTS</th>
              <th>2P</th>
              <th>3P</th>
              <th>FT</th>
              <th>FG%</th>
              <th>REB</th>
              <th>ORB</th>
              <th>DRB</th>
              <th>AST</th>
              <th>STL</th>
              <th>BLK</th>
              <th>TOV</th>
              <th>PF</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in side.rows" :key="row.leagueTeamMemberId">
              <td class="tw:whitespace-nowrap tw:font-semibold">
                {{ row.jerseyNumber ?? "—" }} · {{ row.fullName }}
              </td>
              <td>
                <v-chip
                  v-if="row.isOnCourt"
                  size="x-small"
                  color="success"
                  variant="tonal"
                  class="tw:h-5! tw:text-[10px]!"
                >
                  داخل زمین
                </v-chip>
                <span v-else class="tw:text-[11px] tw:text-color-lighter">
                  نیمکت
                </span>
              </td>
              <td class="tw:font-bold tw:tabular-nums">
                {{ row.points }}
              </td>
              <td class="tw:tabular-nums">
                {{ row.fg2m }}/{{ row.fg2a }}
              </td>
              <td class="tw:tabular-nums">
                {{ row.fg3m }}/{{ row.fg3a }}
              </td>
              <td class="tw:tabular-nums">
                {{ row.ftm }}/{{ row.fta }}
              </td>
              <td class="tw:tabular-nums">
                {{ row.fgPct !== null ? `${row.fgPct}%` : "—" }}
              </td>
              <td class="tw:font-semibold tw:tabular-nums">
                {{ row.trb }}
              </td>
              <td class="tw:tabular-nums">{{ row.orb }}</td>
              <td class="tw:tabular-nums">{{ row.drb }}</td>
              <td class="tw:tabular-nums">{{ row.ast }}</td>
              <td class="tw:tabular-nums">{{ row.stl }}</td>
              <td class="tw:tabular-nums">{{ row.blk }}</td>
              <td class="tw:tabular-nums">{{ row.tov }}</td>
              <td class="tw:tabular-nums">{{ row.pf }}</td>
            </tr>
            <!-- Team Totals Row -->
            <tr
              v-if="side.totals"
              class="tw:bg-gray-100/70 tw:dark:bg-gray-800/70 tw:font-bold"
            >
              <td colspan="2">جمع کل تیم</td>
              <td class="tw:tabular-nums">
                {{ side.totals.points }}
              </td>
              <td class="tw:tabular-nums">
                {{ side.totals.fg2m }}/{{ side.totals.fg2a }}
              </td>
              <td class="tw:tabular-nums">
                {{ side.totals.fg3m }}/{{ side.totals.fg3a }}
              </td>
              <td class="tw:tabular-nums">
                {{ side.totals.ftm }}/{{ side.totals.fta }}
              </td>
              <td class="tw:tabular-nums">
                {{
                  side.totals.fgPct !== null ? `${side.totals.fgPct}%` : "—"
                }}
              </td>
              <td class="tw:tabular-nums">
                {{ side.totals.trb }}
              </td>
              <td class="tw:tabular-nums">
                {{ side.totals.orb }}
              </td>
              <td class="tw:tabular-nums">
                {{ side.totals.drb }}
              </td>
              <td class="tw:tabular-nums">
                {{ side.totals.ast }}
              </td>
              <td class="tw:tabular-nums">
                {{ side.totals.stl }}
              </td>
              <td class="tw:tabular-nums">
                {{ side.totals.blk }}
              </td>
              <td class="tw:tabular-nums">
                {{ side.totals.tov }}
              </td>
              <td class="tw:tabular-nums">
                {{ side.totals.pf }}
              </td>
            </tr>
          </tbody>
        </v-table>
      </div>

      <!-- Editable Post-Game Manual Box Score -->
      <div v-else class="tw:overflow-x-auto">
        <v-table density="compact" class="scoresheet-table tw:text-[12px]!">
          <thead>
            <tr>
              <th class="tw:whitespace-nowrap">بازیکن</th>
              <th>شروع</th>
              <th>PTS</th>
              <th>2PM</th>
              <th>2PA</th>
              <th>3PM</th>
              <th>3PA</th>
              <th>FTM</th>
              <th>FTA</th>
              <th>REB</th>
              <th>ORB</th>
              <th>DRB</th>
              <th>AST</th>
              <th>STL</th>
              <th>BLK</th>
              <th>TOV</th>
              <th>PF</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in side.rows" :key="row.leagueTeamMemberId">
              <td class="tw:whitespace-nowrap tw:font-semibold">
                {{ row.jerseyNumber ?? "—" }} · {{ row.fullName }}
              </td>
              <td v-if="!editable">
                <v-chip
                  size="x-small"
                  :color="row.isStarter ? 'success' : 'grey'"
                  variant="tonal"
                  class="tw:h-5! tw:text-[10px]!"
                >
                  {{ row.isStarter ? "شروع کننده" : "نیمکت" }}
                </v-chip>
              </td>
              <td v-else>
                <input
                  type="checkbox"
                  :checked="row.isStarter"
                  :disabled="!editable || (!row.isStarter && side.startersCount >= 5)"
                  class="tw:w-4 tw:h-4 tw:rounded-full tw:accent-primary-dark tw:dark:accent-primary-light tw:cursor-pointer disabled:tw:opacity-40 disabled:tw:cursor-not-allowed"
                  @change="onStarterChange(side.rows, row, $event)"
                />
              </td>
              <td class="tw:font-bold tw:tabular-nums">
                {{ rowPoints(row) }}
              </td>
              <template v-for="field in statFields" :key="field">
                <td v-if="field === 'orb'" class="tw:font-semibold tw:tabular-nums">
                  {{ rowRebounds(row) }}
                </td>
                <td class="tw:px-1!">
                  <input
                    v-model.number="row[field]"
                    type="number"
                    min="0"
                    max="200"
                    :disabled="!editable"
                    class="no-spinner tw:w-12 tw:px-1! tw:py-0.5! tw:text-center tw:rounded tw:border tw:border-gray-300 tw:dark:border-gray-600 tw:bg-transparent tw:tabular-nums"
                  />
                </td>
              </template>
            </tr>
            <!-- Team Totals Row -->
            <tr class="tw:bg-gray-100/70 tw:dark:bg-gray-800/70 tw:font-bold">
              <td colspan="2">جمع کل تیم</td>
              <td class="tw:tabular-nums">{{ side.sumPoints }}</td>
              <template v-for="field in statFields" :key="field">
                <td v-if="field === 'orb'" class="tw:tabular-nums">
                  {{ side.sumRebounds }}
                </td>
                <td class="tw:tabular-nums tw:px-1!">
                  {{ sumField(side.rows, field) }}
                </td>
              </template>
            </tr>
          </tbody>
        </v-table>
      </div>
    </v-card>

    <div
      v-if="isLiveReadOnly"
      class="tw:flex tw:flex-wrap tw:items-center tw:justify-end tw:gap-2"
    >
      <v-btn
        size="small"
        variant="outlined"
        rounded="lg"
        class="tw:px-4! tw:text-[12px]! tw:border-gray-300! tw:dark:border-gray-600!"
        @click="emit('back-to-live')"
      >
        <span>بازگشت به اسکورشیت زنده</span>
      </v-btn>
    </div>
  </div>
</template>

<script setup lang="ts">
import defaultTeamLogo from "~/assets/image/icon/team.png";

const props = defineProps<{
  scoresheet: any;
  canEdit: boolean;
  mutating: boolean;
}>();

const emit = defineEmits<{
  (e: "save", stats: any[]): void;
  (e: "invalid", message: string): void;
  (e: "back-to-live"): void;
}>();

const statFields = [
  "fg2m",
  "fg2a",
  "fg3m",
  "fg3a",
  "ftm",
  "fta",
  "orb",
  "drb",
  "ast",
  "stl",
  "blk",
  "tov",
  "pf",
] as const;

const homeDraft = ref<any[]>([]);
const awayDraft = ref<any[]>([]);

const toDraftRow = (r: any) => ({
  leagueTeamMemberId: r.leagueTeamMemberId,
  jerseyNumber: r.jerseyNumber,
  fullName: r.fullName,
  isStarter: Boolean(r.isStarter),
  isOnCourt: Boolean(r.isOnCourt),
  points: r.points ?? 0,
  trb: r.trb ?? 0,
  fgPct: r.fgPct ?? null,
  fg2m: r.fg2m ?? 0,
  fg2a: r.fg2a ?? 0,
  fg3m: r.fg3m ?? 0,
  fg3a: r.fg3a ?? 0,
  ftm: r.ftm ?? 0,
  fta: r.fta ?? 0,
  orb: r.orb ?? 0,
  drb: r.drb ?? 0,
  ast: r.ast ?? 0,
  stl: r.stl ?? 0,
  blk: r.blk ?? 0,
  tov: r.tov ?? 0,
  pf: r.pf ?? 0,
});

watch(
  () => props.scoresheet,
  (s) => {
    if (!s) return;
    homeDraft.value = (s.rosters?.home ?? []).map(toDraftRow);
    awayDraft.value = (s.rosters?.away ?? []).map(toDraftRow);
  },
  { immediate: true },
);

const isLiveReadOnly = computed(
  () => props.scoresheet?.game?.status === "LIVE",
);

const editable = computed(
  () =>
    !isLiveReadOnly.value &&
    props.canEdit &&
    !props.scoresheet?.statsLock,
);

const rowPoints = (r: any) =>
  2 * (Number(r.fg2m) || 0) + 3 * (Number(r.fg3m) || 0) + (Number(r.ftm) || 0);

const rowRebounds = (r: any) =>
  (Number(r.orb) || 0) + (Number(r.drb) || 0);

const sumTeamPoints = (rows: any[]) =>
  rows.reduce((sum, r) => sum + rowPoints(r), 0);

const sumTeamRebounds = (rows: any[]) =>
  rows.reduce((sum, r) => sum + rowRebounds(r), 0);

const sumField = (rows: any[], field: string) =>
  rows.reduce((sum, r) => sum + (Number(r[field]) || 0), 0);

const countStarters = (rows: any[]) =>
  rows.filter((r) => Boolean(r.isStarter)).length;

const onStarterChange = (rows: any[], row: any, event: Event) => {
  const input = event.target as HTMLInputElement;
  if (!editable.value) {
    input.checked = Boolean(row.isStarter);
    return;
  }
  const next = input.checked;
  if (next && countStarters(rows) >= 5) {
    input.checked = false;
    emit("invalid", "حداکثر ۵ بازیکن شروع‌کننده برای هر تیم قابل انتخاب است.");
    return;
  }
  row.isStarter = next;
};

const sides = computed(() => {
  const g = props.scoresheet.game;
  return [
    {
      key: "home",
      teamName: g.homeTeam.team.name,
      logoUrl: g.homeTeam.team.logoUrl || defaultTeamLogo,
      officialScore: g.homeScore,
      sumPoints: sumTeamPoints(homeDraft.value),
      sumRebounds: sumTeamRebounds(homeDraft.value),
      startersCount: countStarters(homeDraft.value),
      totals: props.scoresheet.teamStats?.home ?? null,
      rows: homeDraft.value,
    },
    {
      key: "away",
      teamName: g.awayTeam.team.name,
      logoUrl: g.awayTeam.team.logoUrl || defaultTeamLogo,
      officialScore: g.awayScore,
      sumPoints: sumTeamPoints(awayDraft.value),
      sumRebounds: sumTeamRebounds(awayDraft.value),
      startersCount: countStarters(awayDraft.value),
      totals: props.scoresheet.teamStats?.away ?? null,
      rows: awayDraft.value,
    },
  ];
});

const hasAnyMismatch = computed(() =>
  sides.value.some(
    (s) => s.officialScore !== null && s.sumPoints !== s.officialScore,
  ),
);

const submit = () => {
  const all = [...homeDraft.value, ...awayDraft.value];
  for (const r of all) {
    for (const f of statFields) {
      const val = Number(r[f]);
      if (!Number.isInteger(val) || val < 0 || val > 200) {
        emit("invalid", `مقدار واردشده برای ${r.fullName} نامعتبر است.`);
        return;
      }
    }
    if (r.fg2m > r.fg2a || r.fg3m > r.fg3a || r.ftm > r.fta) {
      emit(
        "invalid",
        `تعداد شوت موفق برای ${r.fullName} نمی‌تواند از تعداد اقدام بیشتر باشد.`,
      );
      return;
    }
  }

  emit(
    "save",
    all.map((r) => ({
      leagueTeamMemberId: r.leagueTeamMemberId,
      isStarter: r.isStarter,
      fg2m: Number(r.fg2m),
      fg2a: Number(r.fg2a),
      fg3m: Number(r.fg3m),
      fg3a: Number(r.fg3a),
      ftm: Number(r.ftm),
      fta: Number(r.fta),
      orb: Number(r.orb),
      drb: Number(r.drb),
      ast: Number(r.ast),
      stl: Number(r.stl),
      blk: Number(r.blk),
      tov: Number(r.tov),
      pf: Number(r.pf),
    })),
  );
};

defineExpose({ submit });
</script>

<style scoped>
.no-spinner::-webkit-inner-spin-button,
.no-spinner::-webkit-outer-spin-button {
  -webkit-appearance: none;
  margin: 0;
}
.no-spinner {
  -moz-appearance: textfield;
  appearance: textfield;
}
.scoresheet-table :deep(th:first-child),
.scoresheet-table :deep(td:first-child) {
  text-align: right !important;
  padding-right: 0 !important;
  padding-left: 24px !important;
}
.scoresheet-table :deep(th:not(:first-child)),
.scoresheet-table :deep(td:not(:first-child)) {
  text-align: center !important;
}
</style>
