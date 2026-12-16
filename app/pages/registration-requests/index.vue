<template>
  <div dir="rtl">
    <!-- ── league-registrations.view guard ── -->
    <v-row v-if="!hasPermission('league-registrations.view')">
      <v-col cols="12">
        <v-card class="tw:rounded-xl!">
          <v-card-text
            class="tw:flex tw:flex-col tw:items-center tw:justify-center tw:gap-2 tw:py-16!"
          >
            <icon-lock class="tw:text-[35px] tw:text-color-lighter" />
            <div class="tw:text-color-lighter tw:text-[14px]">
              شما دسترسی لازم برای مشاهده درخواست‌های ثبت‌نام را ندارید.
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <v-row v-else>
      <v-col cols="12">
        <!-- ── Toolbar ── -->
        <v-row align="center" class="tw:mb-2!">
          <v-col cols="12" lg="10" xl="11">
            <v-row dense align="center">
              <v-col cols="6" sm="3" md="2" xl="1">
                <TablePageSize v-model="pageSize" />
              </v-col>

              <v-col cols="12" sm="9" md="4" xl="3">
                <v-text-field
                  v-model="filters.search"
                  variant="outlined"
                  density="compact"
                  hide-details
                  clearable
                  dir="rtl"
                  @update:model-value="onSearchChange"
                >
                  <template #label>
                    <span class="tw:text-[12px]">جستجو (تیم، سازمان، درخواست‌کننده)</span>
                  </template>
                  <template #prepend-inner>
                    <icon-magnify class="tw:text-[18px] tw:text-color-lighter" />
                  </template>
                </v-text-field>
              </v-col>

              <v-col cols="6" sm="4" md="3" xl="2">
                <v-select
                  v-model="filters.status"
                  :items="statusOptions"
                  item-title="label"
                  item-value="value"
                  variant="outlined"
                  density="compact"
                  hide-details
                  dir="rtl"
                  no-data-text="موردی یافت نشد"
                  @update:model-value="onFilterChange"
                >
                  <template #label>
                    <span class="tw:text-[12px]">وضعیت</span>
                  </template>
                </v-select>
              </v-col>

              <v-col cols="6" sm="4" md="3" xl="2">
                <v-select
                  v-model="filters.seasonId"
                  :items="dropdownStore.seasonsResult"
                  item-title="label"
                  item-value="value"
                  variant="outlined"
                  density="compact"
                  hide-details
                  clearable
                  dir="rtl"
                  no-data-text="موردی یافت نشد"
                  @update:model-value="onSeasonChange"
                >
                  <template #label>
                    <span class="tw:text-[12px]">فصل</span>
                  </template>
                </v-select>
              </v-col>

              <v-col cols="6" sm="4" md="3" xl="2">
                <v-select
                  v-model="filters.seriesId"
                  :items="dropdownStore.leagueSeriesResult"
                  item-title="label"
                  item-value="value"
                  variant="outlined"
                  density="compact"
                  hide-details
                  clearable
                  dir="rtl"
                  no-data-text="موردی یافت نشد"
                  @update:model-value="onSeriesChange"
                >
                  <template #label>
                    <span class="tw:text-[12px]">سری لیگ</span>
                  </template>
                </v-select>
              </v-col>

              <v-col cols="6" sm="6" md="4" xl="2">
                <v-select
                  v-model="filters.editionId"
                  :items="dropdownStore.leaguesResult"
                  item-title="label"
                  item-value="value"
                  variant="outlined"
                  density="compact"
                  hide-details
                  clearable
                  dir="rtl"
                  no-data-text="موردی یافت نشد"
                  @update:model-value="onFilterChange"
                >
                  <template #label>
                    <span class="tw:text-[12px]">دوره لیگ</span>
                  </template>
                </v-select>
              </v-col>

              <v-col cols="12" sm="6" md="4" xl="2">
                <v-select
                  v-model="filters.organizationId"
                  :items="dropdownStore.organizationsResult"
                  item-title="label"
                  item-value="value"
                  variant="outlined"
                  density="compact"
                  hide-details
                  clearable
                  dir="rtl"
                  no-data-text="موردی یافت نشد"
                  @update:model-value="onFilterChange"
                >
                  <template #label>
                    <span class="tw:text-[12px]">سازمان</span>
                  </template>
                </v-select>
              </v-col>

              <v-col
                v-if="hasActiveFilters"
                cols="12"
                md="auto"
                class="tw:flex tw:items-center"
              >
                <v-btn
                  variant="text"
                  size="small"
                  color="secondary"
                  @click="resetFilters"
                >
                  <icon-refresh class="tw:text-[16px]" />
                  <span class="tw:mr-1!">پاک‌کردن فیلتر</span>
                </v-btn>
              </v-col>
            </v-row>
          </v-col>

          <v-col
            cols="12"
            lg="2"
            xl="1"
            class="tw:justify-end! tw:hidden tw:md:flex"
          >
            <BackBtn />
          </v-col>
        </v-row>

        <div
          v-if="filters.status === 'PENDING'"
          class="tw:text-[11px] tw:text-color-lighter tw:mb-3! tw:flex tw:items-center tw:gap-1"
        >
          <icon-info-circle class="tw:text-[14px]" />
          <span>درخواست‌های در انتظار بررسی به ترتیب اولویت زمان ثبت (قدیمی‌ترین در ابتدا) نمایش داده می‌شوند.</span>
        </div>

        <!-- ── Data Table ── -->
        <GeneralDataTable
          v-model:page="page"
          v-model:items-per-page="pageSize"
          :items="requestStore.list"
          :headers="tableHeaders"
          :items-length="requestStore.meta?.total ?? 0"
          :loading="requestStore.loading"
          @update-options="onOptionsChange"
        >
          <template #item="{ item, index }">
            <tr>
              <!-- ردیف -->
              <td>
                <div class="tw:flex tw:justify-center tw:text-nowrap!">
                  {{ (page - 1) * pageSize + index + 1 }}
                </div>
              </td>

              <!-- تیم و باشگاه -->
              <td>
                <div class="tw:flex tw:items-center tw:gap-2.5 tw:py-2! tw:min-w-44">
                  <v-avatar
                    size="38"
                    class="tw:bg-gray-100! tw:dark:bg-gray-700! tw:shrink-0!"
                  >
                    <v-img v-if="item.team?.logoUrl" :src="item.team.logoUrl" cover />
                    <icon-check-shield
                      v-else
                      class="tw:text-[18px] tw:text-color-lighter"
                    />
                  </v-avatar>
                  <div class="tw:min-w-0">
                    <div class="tw:flex tw:items-center tw:gap-1.5">
                      <span class="tw:text-[13px] tw:font-bold tw:text-nowrap!">
                        {{ item.team?.name ?? "—" }}
                      </span>
                      <v-chip
                        v-if="item.team?.ageCategory?.name"
                        size="x-small"
                        variant="tonal"
                      >
                        {{ item.team.ageCategory.name }}
                      </v-chip>
                    </div>
                    <div class="tw:text-[11px] tw:text-color-lighter tw:text-nowrap!">
                      {{ item.organization?.name ?? "—" }}
                    </div>
                  </div>
                </div>
              </td>

              <!-- دوره و ظرفیت -->
              <td>
                <div class="tw:py-2! tw:min-w-44">
                  <div class="tw:text-[12.5px] tw:font-medium tw:text-nowrap!">
                    {{ item.edition?.series?.name ?? "—" }}
                  </div>
                  <div class="tw:flex tw:items-center tw:gap-1.5 tw:mt-1!">
                    <span class="tw:text-[11px] tw:text-color-lighter tw:text-nowrap!">
                      {{ item.edition?.season?.name ?? "—" }}
                      <template v-if="item.edition?.ageCategory?.name">
                        · {{ item.edition.ageCategory.name }}
                      </template>
                    </span>
                    <v-chip
                      size="x-small"
                      variant="tonal"
                      :color="item.edition?.remainingSlots === 0 ? 'error' : 'info'"
                    >
                      {{
                        item.edition?.maxTeams
                          ? `${item.edition.teamsCount ?? 0} از ${item.edition.maxTeams} تیم`
                          : `${item.edition?.teamsCount ?? 0} تیم`
                      }}
                    </v-chip>
                  </div>
                </div>
              </td>

              <!-- درخواست‌کننده و زمان ثبت -->
              <td>
                <div class="tw:flex tw:flex-col tw:items-center tw:text-center tw:py-2! tw:text-nowrap!">
                  <span class="tw:text-[12.5px] tw:font-medium">
                    {{ item.requestedBy?.fullName ?? "—" }}
                  </span>
                  <span class="tw:text-[11px] tw:text-color-lighter">
                    {{ item.requestedBy?.phone ?? "" }}
                    <template v-if="item.requestedBy?.phone && item.createdAt">·</template>
                    {{ formatDate(item.createdAt) }}
                  </span>
                </div>
              </td>

              <!-- بازیکنان واجد شرایط -->
              <td>
                <div class="tw:flex tw:justify-center tw:text-nowrap!">
                  <v-chip
                    size="x-small"
                    variant="tonal"
                    :color="item.eligiblePlayersCount > 0 ? 'success' : 'warning'"
                  >
                    {{ item.eligiblePlayersCount ?? 0 }} از
                    {{ item.activeMembersCount ?? 0 }} عضو
                  </v-chip>
                </div>
              </td>

              <!-- وضعیت -->
              <td>
                <div class="tw:flex tw:justify-center tw:text-nowrap!">
                  <v-chip
                    size="x-small"
                    variant="tonal"
                    :color="statusColor(item.status)"
                  >
                    {{ statusLabel(item.status) }}
                  </v-chip>
                </div>
              </td>

              <!-- عملیات (منوی هشدار/جزئیات + تایید/رد/تیم‌ها مشابه کارت بازی) -->
              <td>
                <div class="tw:flex tw:justify-center tw:py-2!">
                  <div
                    class="tw:inline-flex tw:items-stretch tw:overflow-hidden tw:rounded-lg tw:border tw:border-gray-300 tw:dark:border-gray-600"
                  >
                    <!-- جزئیات، هشدارها و قفل‌ها در منو -->
                    <v-tooltip location="top">
                      <template #activator="{ props: tooltipProps }">
                        <span v-bind="tooltipProps">
                          <v-menu :open-on-hover="!isMobile" location="bottom end">
                            <template #activator="{ props: menuProps }">
                              <v-btn
                                v-bind="menuProps"
                                size="small"
                                variant="text"
                                rounded="0"
                                class="tw:min-w-2! tw:relative!"
                                aria-label="جزئیات و هشدارها"
                              >
                                <icon-danger
                                  v-if="hasWarningsOrLocks(item)"
                                  class="tw:text-[16px]"
                                  :class="
                                    hasBlockerLock(item)
                                      ? 'tw:text-red-500'
                                      : 'tw:text-amber-500'
                                  "
                                />
                                <icon-info-circle
                                  v-else
                                  class="tw:text-[16px]"
                                />
                              </v-btn>
                            </template>

                            <v-list density="compact" class="tw:min-w-64! tw:max-w-88!">
                              <v-list-item
                                v-for="(issue, i) in item.issues ?? []"
                                :key="`${issue.code}-${i}`"
                                class="tw:m-h-10!"
                              >
                                <div class="tw:flex tw:items-center tw:gap-2 tw:text-[12px]">
                                  <icon-circle
                                    class="tw:text-[10px] tw:shrink-0"
                                    :class="{
                                      'tw:text-red-500': issue.severity === 'BLOCKER',
                                      'tw:text-amber-500': issue.severity === 'WARNING',
                                      'tw:text-sky-500':
                                        issue.severity !== 'BLOCKER' &&
                                        issue.severity !== 'WARNING',
                                    }"
                                  />
                                  <span>{{ issue.message }}</span>
                                </div>
                              </v-list-item>

                              <v-list-item
                                v-if="item.status === 'PENDING' && item.approveLock"
                                class="tw:m-h-10!"
                              >
                                <div class="tw:flex tw:items-center tw:gap-2 tw:text-[12px]">
                                  <icon-circle class="tw:text-[10px] tw:text-red-500 tw:shrink-0" />
                                  <span>مانع تایید: {{ item.approveLock.message }}</span>
                                </div>
                              </v-list-item>

                              <v-list-item
                                v-if="item.status === 'PENDING' && item.rejectLock"
                                class="tw:m-h-10!"
                              >
                                <div class="tw:flex tw:items-center tw:gap-2 tw:text-[12px]">
                                  <icon-circle class="tw:text-[10px] tw:text-red-500 tw:shrink-0" />
                                  <span>مانع رد: {{ item.rejectLock.message }}</span>
                                </div>
                              </v-list-item>

                              <v-list-item v-if="item.note" class="tw:m-h-10!">
                                <div class="tw:flex tw:items-center tw:gap-2 tw:text-[12px]">
                                  <icon-circle class="tw:text-[10px] tw:text-sky-500 tw:shrink-0" />
                                  <span>یادداشت مدیر تیم: {{ item.note }}</span>
                                </div>
                              </v-list-item>

                              <v-list-item
                                v-if="item.status !== 'PENDING' && item.reviewedBy"
                                class="tw:m-h-10!"
                              >
                                <div class="tw:flex tw:items-center tw:gap-2 tw:text-[12px]">
                                  <icon-circle class="tw:text-[10px] tw:text-gray-400 tw:shrink-0" />
                                  <span>
                                    بررسی: {{ item.reviewedBy.fullName }}
                                    <template v-if="item.reviewedAt">
                                      ({{ formatDate(item.reviewedAt) }})
                                    </template>
                                  </span>
                                </div>
                              </v-list-item>

                              <v-list-item
                                v-if="item.status !== 'PENDING' && item.responseNote"
                                class="tw:m-h-10!"
                              >
                                <div class="tw:flex tw:items-center tw:gap-2 tw:text-[12px]">
                                  <icon-circle class="tw:text-[10px] tw:text-gray-400 tw:shrink-0" />
                                  <span>پاسخ ادمین: {{ item.responseNote }}</span>
                                </div>
                              </v-list-item>

                              <v-list-item v-if="!hasMenuEntries(item)" class="tw:m-h-10!">
                                <div class="tw:flex tw:items-center tw:gap-2 tw:text-[12px] tw:text-color-lighter">
                                  <icon-circle class="tw:text-[10px] tw:text-gray-400 tw:shrink-0" />
                                  <span>هشدار یا یادداشتی ثبت نشده است.</span>
                                </div>
                              </v-list-item>
                            </v-list>
                          </v-menu>
                        </span>
                      </template>
                      <span class="tw:text-xs tw:p-2">جزئیات و هشدارها</span>
                    </v-tooltip>

                    <!-- اکشن تایید -->
                    <v-tooltip
                      v-if="
                        item.status === 'PENDING' &&
                        hasPermission('league-registrations.review')
                      "
                      location="top"
                    >
                      <template #activator="{ props: tipProps }">
                        <span v-bind="tipProps">
                          <v-btn
                            size="small"
                            variant="text"
                            rounded="0"
                            class="tw:min-w-2! tw:border-s! tw:border-gray-300! tw:dark:border-gray-600!"
                            :disabled="
                              !!item.approveLock ||
                              requestStore.actionLoadingId !== null
                            "
                            :loading="requestStore.actionLoadingId === item.id"
                            aria-label="تایید درخواست"
                            @click="openApproveDialog(item)"
                          >
                            <icon-check-circle class="tw:text-[16px] tw:text-green-600" />
                          </v-btn>
                        </span>
                      </template>
                      <span class="tw:text-xs tw:p-2">
                        {{ item.approveLock?.message ?? "تایید و ثبت در لیگ" }}
                      </span>
                    </v-tooltip>

                    <!-- اکشن رد -->
                    <v-tooltip
                      v-if="
                        item.status === 'PENDING' &&
                        hasPermission('league-registrations.review')
                      "
                      location="top"
                    >
                      <template #activator="{ props: tipProps }">
                        <span v-bind="tipProps">
                          <v-btn
                            size="small"
                            variant="text"
                            rounded="0"
                            class="tw:min-w-2! tw:border-s! tw:border-gray-300! tw:dark:border-gray-600!"
                            :disabled="
                              !!item.rejectLock ||
                              requestStore.actionLoadingId !== null
                            "
                            :loading="requestStore.actionLoadingId === item.id"
                            aria-label="رد درخواست"
                            @click="openRejectDialog(item)"
                          >
                            <icon-close-circle class="tw:text-[16px] tw:text-red-500" />
                          </v-btn>
                        </span>
                      </template>
                      <span class="tw:text-xs tw:p-2">
                        {{ item.rejectLock?.message ?? "رد درخواست" }}
                      </span>
                    </v-tooltip>

                    <!-- اکشن مشاهده تیم‌های دوره -->
                    <v-tooltip
                      v-if="hasPermission('league-teams.view') && item.edition?.id"
                      location="top"
                    >
                      <template #activator="{ props: tipProps }">
                        <span v-bind="tipProps">
                          <v-btn
                            size="small"
                            variant="text"
                            rounded="0"
                            class="tw:min-w-2! tw:border-s! tw:border-gray-300! tw:dark:border-gray-600!"
                            aria-label="تیم‌های دوره"
                            @click="navigateTo(`/leagues/${item.edition.id}/teams`)"
                          >
                            <icon-users class="tw:text-[16px]" />
                          </v-btn>
                        </span>
                      </template>
                      <span class="tw:text-xs tw:p-2">تیم‌های دوره</span>
                    </v-tooltip>
                  </div>
                </div>
              </td>
            </tr>
          </template>
        </GeneralDataTable>
      </v-col>
    </v-row>

    <!-- ── Approve Confirm Dialog ── -->
    <v-dialog v-model="approveDialogOpen" max-width="460">
      <v-card dir="rtl" class="tw:rounded-xl! tw:p-4!">
        <div class="tw:flex tw:items-center tw:gap-2 tw:text-[15px] tw:font-bold">
          <icon-check-circle class="tw:text-[22px] tw:text-green-600" />
          <span>تایید درخواست ثبت‌نام</span>
        </div>

        <div class="tw:text-[13px] tw:text-color-lighter tw:mt-3!">
          آیا از تایید ثبت‌نام تیم
          <strong class="tw:text-color-reverse">{{ actionTarget?.team?.name }}</strong>
          در دوره
          <strong class="tw:text-color-reverse">{{ actionTarget?.edition?.series?.name }}</strong>
          مطمئن هستید؟
        </div>

        <div
          v-if="(actionTarget?.issues?.length ?? 0) > 0"
          class="tw:flex tw:flex-wrap tw:gap-1.5 tw:mt-3!"
        >
          <AdvisoryChip
            v-for="issue in actionTarget?.issues ?? []"
            :key="issue.code"
            :advisory="issue"
          />
        </div>

        <div class="tw:flex tw:justify-end tw:gap-2 tw:mt-5!">
          <v-btn
            variant="outlined"
            size="small"
            :disabled="requestStore.actionLoadingId !== null"
            @click="approveDialogOpen = false"
          >
            انصراف
          </v-btn>
          <v-btn
            color="success"
            variant="flat"
            size="small"
            :loading="requestStore.actionLoadingId === actionTarget?.id"
            @click="confirmApprove"
          >
            تایید نهایی
          </v-btn>
        </div>
      </v-card>
    </v-dialog>

    <!-- ── Reject Dialog ── -->
    <v-dialog v-model="rejectDialogOpen" max-width="480">
      <v-card dir="rtl" class="tw:rounded-xl! tw:p-4!">
        <div class="tw:flex tw:items-center tw:gap-2 tw:text-[15px] tw:font-bold">
          <icon-close-circle class="tw:text-[22px] tw:text-red-500" />
          <span>رد درخواست ثبت‌نام</span>
        </div>

        <div class="tw:text-[13px] tw:text-color-lighter tw:mt-3!">
          تیم: <strong class="tw:text-color-reverse">{{ actionTarget?.team?.name }}</strong>
          — دوره: <strong class="tw:text-color-reverse">{{ actionTarget?.edition?.series?.name }}</strong>
        </div>

        <v-textarea
          v-model="rejectReason"
          variant="outlined"
          density="compact"
          rows="3"
          hide-details
          dir="rtl"
          class="tw:mt-3!"
          placeholder="مثال: رده سنی بازیکنان تیم با این دوره مطابقت ندارد."
        >
          <template #label>
            <span class="tw:text-[12px]">دلیل رد درخواست (اختیاری)</span>
          </template>
        </v-textarea>

        <div class="tw:flex tw:justify-end tw:gap-2 tw:mt-5!">
          <v-btn
            variant="outlined"
            size="small"
            :disabled="requestStore.actionLoadingId !== null"
            @click="rejectDialogOpen = false"
          >
            انصراف
          </v-btn>
          <v-btn
            color="error"
            variant="flat"
            size="small"
            :loading="requestStore.actionLoadingId === actionTarget?.id"
            @click="confirmReject"
          >
            ثبت رد درخواست
          </v-btn>
        </div>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
import { useDisplay } from "vuetify";
import { useRegistrationRequestStore } from "~/store/registrationRequest";
import { useDropdownStore } from "~/store/dropdown";

const { setPageTitle } = usePageTitle();
setPageTitle("درخواست‌های ثبت‌نام لیگ");

const { smAndDown: isMobile } = useDisplay();
const { hasPermission } = usePermission();
const requestStore = useRegistrationRequestStore();
const dropdownStore = useDropdownStore();
const route = useRoute();
const router = useRouter();

const tableHeaders = [
  { title: "ردیف", key: "index", align: "center", sortable: false },
  { title: "تیم و باشگاه", key: "team", align: "start", sortable: false },
  { title: "دوره و ظرفیت", key: "edition", align: "start", sortable: false },
  { title: "درخواست‌کننده", key: "requester", align: "center", sortable: false },
  { title: "بازیکنان واجد شرایط", key: "players", align: "center", sortable: false },
  { title: "وضعیت", key: "status", align: "center", sortable: false },
  { title: "عملیات", key: "actions", align: "center", sortable: false },
];

const statusOptions = [
  { label: "همه وضعیت‌ها", value: "ALL" },
  { label: "در انتظار بررسی", value: "PENDING" },
  { label: "تایید شده", value: "APPROVED" },
  { label: "رد شده", value: "REJECTED" },
  { label: "لغو شده", value: "CANCELED" },
  { label: "منقضی شده", value: "EXPIRED" },
];

const parsePositiveInt = (val: unknown): number | null => {
  const num = Number(val);
  return Number.isInteger(num) && num > 0 ? num : null;
};

const VALID_STATUSES = ["ALL", "PENDING", "APPROVED", "REJECTED", "CANCELED", "EXPIRED"];
const parseStatus = (val: unknown): string => {
  if (typeof val === "string" && VALID_STATUSES.includes(val)) return val;
  return "PENDING";
};

const filters = reactive({
  status: parseStatus(route.query.status),
  seasonId: parsePositiveInt(route.query.seasonId),
  seriesId: parsePositiveInt(route.query.seriesId),
  editionId: parsePositiveInt(route.query.editionId),
  organizationId: parsePositiveInt(route.query.organizationId),
  search: typeof route.query.search === "string" ? route.query.search : "",
});

const page = ref<number>(parsePositiveInt(route.query.page) ?? 1);
const pageSize = ref<number>(parsePositiveInt(route.query.pageSize) ?? 10);

const hasActiveFilters = computed(
  () =>
    filters.status !== "PENDING" ||
    filters.seasonId !== null ||
    filters.seriesId !== null ||
    filters.editionId !== null ||
    filters.organizationId !== null ||
    Boolean(filters.search?.trim()),
);

let lastLoadedOptionsKey = "";

const hasBlockerLock = (item: any): boolean =>
  (item.issues ?? []).some((i: any) => i.severity === "BLOCKER") ||
  (item.status === "PENDING" && Boolean(item.approveLock || item.rejectLock));

const hasWarningsOrLocks = (item: any): boolean =>
  (item.issues?.length ?? 0) > 0 ||
  (item.status === "PENDING" && Boolean(item.approveLock || item.rejectLock));

const hasMenuEntries = (item: any): boolean =>
  hasWarningsOrLocks(item) ||
  Boolean(item.note) ||
  (item.status !== "PENDING" && Boolean(item.reviewedBy || item.responseNote));

const statusLabel = (status: string) => {
  switch (status) {
    case "PENDING":
      return "در انتظار بررسی";
    case "APPROVED":
      return "تایید شده";
    case "REJECTED":
      return "رد شده";
    case "CANCELED":
      return "لغو شده";
    case "EXPIRED":
      return "منقضی شده";
    default:
      return status;
  }
};

const statusColor = (status: string) => {
  switch (status) {
    case "PENDING":
      return "warning";
    case "APPROVED":
      return "success";
    case "REJECTED":
      return "error";
    case "CANCELED":
      return "default";
    case "EXPIRED":
      return "secondary";
    default:
      return "default";
  }
};

const formatDate = (iso: string) => {
  if (!iso) return "—";
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
};

const syncQuery = () => {
  const query: Record<string, string> = {};
  if (filters.status) query.status = filters.status;
  if (filters.seasonId) query.seasonId = String(filters.seasonId);
  if (filters.seriesId) query.seriesId = String(filters.seriesId);
  if (filters.editionId) query.editionId = String(filters.editionId);
  if (filters.organizationId) query.organizationId = String(filters.organizationId);
  if (filters.search?.trim()) query.search = filters.search.trim();
  if (page.value > 1) query.page = String(page.value);
  router.replace({ query });
};

const loadRequests = () => {
  if (!hasPermission("league-registrations.view")) return;
  lastLoadedOptionsKey = `${page.value}:${pageSize.value}`;
  const params: Record<string, any> = {
    page: page.value,
    pageSize: pageSize.value,
  };
  if (filters.status && filters.status !== "ALL") {
    params.status = filters.status;
  }
  if (filters.seasonId) params.seasonId = filters.seasonId;
  if (filters.seriesId) params.seriesId = filters.seriesId;
  if (filters.editionId) params.editionId = filters.editionId;
  if (filters.organizationId) params.organizationId = filters.organizationId;
  if (filters.search?.trim()) params.search = filters.search.trim();

  requestStore.getRequests(params);
};

const onFilterChange = () => {
  page.value = 1;
  syncQuery();
  loadRequests();
};

const onSeasonChange = () => {
  filters.editionId = null;
  dropdownStore.getLeagueDropdown({
    page: 1,
    pageSize: 100,
    ...(filters.seasonId ? { seasonId: filters.seasonId } : {}),
    ...(filters.seriesId ? { seriesId: filters.seriesId } : {}),
  });
  onFilterChange();
};

const onSeriesChange = () => {
  filters.editionId = null;
  dropdownStore.getLeagueDropdown({
    page: 1,
    pageSize: 100,
    ...(filters.seasonId ? { seasonId: filters.seasonId } : {}),
    ...(filters.seriesId ? { seriesId: filters.seriesId } : {}),
  });
  onFilterChange();
};

let searchTimer: ReturnType<typeof setTimeout> | null = null;
const onSearchChange = () => {
  if (searchTimer) clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    onFilterChange();
  }, 350);
};

const resetFilters = () => {
  filters.status = "PENDING";
  filters.seasonId = null;
  filters.seriesId = null;
  filters.editionId = null;
  filters.organizationId = null;
  filters.search = "";
  page.value = 1;
  dropdownStore.getLeagueDropdown({ page: 1, pageSize: 100 });
  syncQuery();
  loadRequests();
};

const onOptionsChange = (options: { page: number; itemsPerPage: number }) => {
  const key = `${options.page}:${options.itemsPerPage}`;
  if (key === lastLoadedOptionsKey) return;

  const sizeChanged = options.itemsPerPage !== pageSize.value;
  page.value = sizeChanged ? 1 : options.page;
  pageSize.value = options.itemsPerPage;
  syncQuery();
  loadRequests();
};

watch(pageSize, () => {
  const key = `1:${pageSize.value}`;
  if (key === lastLoadedOptionsKey) return;
  page.value = 1;
  syncQuery();
  loadRequests();
});

// ─── Approve / Reject ──
const approveDialogOpen = ref(false);
const rejectDialogOpen = ref(false);
const actionTarget = ref<any>(null);
const rejectReason = ref("");

const openApproveDialog = (item: any) => {
  if (item.approveLock) return;
  actionTarget.value = item;
  approveDialogOpen.value = true;
};

const confirmApprove = async () => {
  if (!actionTarget.value) return;
  const ok = await requestStore.approveRequest(actionTarget.value.id);
  if (!ok) return;
  approveDialogOpen.value = false;
  actionTarget.value = null;
  loadRequests();
  requestStore.getSummary();
};

const openRejectDialog = (item: any) => {
  if (item.rejectLock) return;
  actionTarget.value = item;
  rejectReason.value = "";
  rejectDialogOpen.value = true;
};

const confirmReject = async () => {
  if (!actionTarget.value) return;
  const ok = await requestStore.rejectRequest(
    actionTarget.value.id,
    rejectReason.value,
  );
  if (!ok) return;
  rejectDialogOpen.value = false;
  actionTarget.value = null;
  rejectReason.value = "";
  loadRequests();
  requestStore.getSummary();
};

watch(
  () => route.query,
  (q) => {
    filters.status = parseStatus(q.status);
    filters.seasonId = parsePositiveInt(q.seasonId);
    filters.seriesId = parsePositiveInt(q.seriesId);
    filters.editionId = parsePositiveInt(q.editionId);
    filters.organizationId = parsePositiveInt(q.organizationId);
    filters.search = typeof q.search === "string" ? q.search : "";
    page.value = parsePositiveInt(q.page) ?? 1;
    loadRequests();
  },
);

onMounted(() => {
  if (!hasPermission("league-registrations.view")) return;
  dropdownStore.getSeasons({ page: 1, pageSize: 100 });
  dropdownStore.getLeagueSeriesDropdown({ page: 1, pageSize: 100 });
  dropdownStore.getLeagueDropdown({
    page: 1,
    pageSize: 100,
    ...(filters.seasonId ? { seasonId: filters.seasonId } : {}),
    ...(filters.seriesId ? { seriesId: filters.seriesId } : {}),
  });
  dropdownStore.getOrganizationDropdown({ page: 1, pageSize: 100 });
  loadRequests();
  requestStore.getSummary();
});
</script>
