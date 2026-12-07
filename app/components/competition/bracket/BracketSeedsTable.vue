<template>
  <div class="tw:flex tw:flex-col tw:gap-2">
    <div
      v-if="items.length === 0"
      class="tw:flex tw:justify-center tw:items-center tw:gap-2 tw:py-10 tw:text-color-lighter tw:text-[13px]"
    >
      <icon-row-chart class="tw:text-[26px]" />
      <span>تیمی برای نمایش وجود ندارد.</span>
    </div>

    <div
      v-else
      class="tw:overflow-x-auto seeds-table-scroll tw:rounded-lg tw:border tw:border-gray-200 tw:dark:border-gray-700"
    >
      <table
        class="tw:w-full tw:min-w-max tw:whitespace-nowrap tw:text-right tw:border-collapse"
      >
        <thead>
          <tr
            class="tw:bg-gray-50 tw:dark:bg-gray-800 tw:text-[11px] tw:text-color-lighter tw:border-b tw:border-gray-200 tw:dark:border-gray-700"
          >
            <th class="tw:py-2! tw:px-2! tw:w-10">سید</th>
            <th class="tw:py-2! tw:px-2!">تیم</th>
            <th v-if="showGroupColumns" class="tw:py-2! tw:px-2!">
              گروه
            </th>
            <th v-if="showGroupColumns" class="tw:py-2! tw:px-2! tw:text-center">
              میانگین
            </th>
            <th v-if="mode === 'knockout-order'" class="tw:py-2! tw:px-2! tw:text-center tw:w-20">
              ترتیب
            </th>
            <th v-else class="tw:py-2! tw:px-2! tw:text-center tw:w-16">
              وضعیت
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(item, idx) in items"
            :key="item.leagueTeamId"
            class="tw:border-b tw:border-gray-100 tw:dark:border-gray-800 last:tw:border-b-0 tw:text-[12px]"
          >
            <td class="tw:py-2! tw:px-2! tw:font-bold">
              #{{ item.seed ?? idx + 1 }}
            </td>
            <td class="tw:py-2! tw:px-2!">
              <div class="tw:flex tw:items-center tw:gap-2 tw:min-w-0">
                <v-avatar size="26" class="tw:bg-secondary-dark! tw:p-0.5! tw:shrink-0">
                  <v-img
                    :src="item.team?.logoUrl || defaultTeamLogo"
                    cover
                  />
                </v-avatar>
                <div class="tw:min-w-0">
                  <div class="tw:font-medium tw:truncate">
                    {{ item.team?.name ?? "—" }}
                  </div>
                  <div
                    v-if="item.organization?.name"
                    class="tw:text-[10px] tw:text-color-lighter tw:truncate"
                  >
                    {{ item.organization.name }}
                  </div>
                </div>
              </div>
            </td>

            <td v-if="showGroupColumns" class="tw:py-2! tw:px-2! tw:text-[11px]">
              <div>{{ item.groupName ?? "—" }}</div>
              <div
                v-if="item.rankInGroup != null"
                class="tw:text-[10px] tw:text-color-lighter"
              >
                رتبه {{ item.rankInGroup }}
              </div>
            </td>

            <td
              v-if="showGroupColumns"
              class="tw:py-2! tw:px-2! tw:text-center tw:text-[11px]"
            >
              <div>{{ item.avgPoints ?? "—" }} امتیاز</div>
              <div class="tw:text-[10px] tw:text-color-lighter">
                تفاضل
                {{
                  item.avgDifference == null
                    ? "—"
                    : item.avgDifference > 0
                      ? `+${item.avgDifference}`
                      : item.avgDifference
                }}
              </div>
            </td>

            <td
              v-if="mode === 'knockout-order'"
              class="tw:py-2! tw:px-2! tw:text-center"
            >
              <div class="tw:inline-flex tw:items-center tw:gap-0.5">
                <v-btn
                  icon
                  size="x-small"
                  variant="text"
                  :disabled="idx === 0"
                  aria-label="بالا"
                  @click="emit('move-up', idx)"
                >
                  <icon-arrow-down class="tw:text-[14px] tw:rotate-180" />
                </v-btn>
                <v-btn
                  icon
                  size="x-small"
                  variant="text"
                  :disabled="idx === items.length - 1"
                  aria-label="پایین"
                  @click="emit('move-down', idx)"
                >
                  <icon-arrow-down class="tw:text-[14px]" />
                </v-btn>
              </div>
            </td>

            <td v-else class="tw:py-2! tw:px-2! tw:text-center">
              <v-chip
                v-if="item.isBye"
                size="x-small"
                color="info"
                variant="tonal"
              >
                Bye
              </v-chip>
              <span v-else class="tw:text-[11px] tw:text-color-lighter">
                دور ۱
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import defaultTeamLogo from "~/assets/image/icon/team.png";

const props = defineProps<{
  items: any[];
  mode: "grouped-preview" | "knockout-order" | "live";
}>();

const showGroupColumns = computed(
  () =>
    props.mode === "grouped-preview" ||
    (props.mode === "live" && props.items.some((i) => i.groupName != null)),
);

const emit = defineEmits<{
  (e: "move-up", index: number): void;
  (e: "move-down", index: number): void;
}>();
</script>

<style scoped>
.seeds-table-scroll {
  scrollbar-width: thin;
  scrollbar-color: rgba(100, 116, 139, 0.45) transparent;
}

.seeds-table-scroll::-webkit-scrollbar {
  width: 4px;
  height: 4px;
}

.seeds-table-scroll::-webkit-scrollbar-track {
  background: transparent;
}

.seeds-table-scroll::-webkit-scrollbar-thumb {
  background-color: rgba(100, 116, 139, 0.45);
  border-radius: 9999px;
}

.seeds-table-scroll::-webkit-scrollbar-thumb:hover {
  background-color: rgba(100, 116, 139, 0.75);
}

.seeds-table-scroll::-webkit-scrollbar-corner {
  background: transparent;
}
</style>
