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
      <!-- ── Filters toolbar ── -->
      <v-col cols="12">
        <v-card class="tw:rounded-xl!">
          <v-card-text>
            <div class="tw:flex tw:flex-wrap tw:items-center tw:gap-3">
              <v-text-field
                v-model="filters.search"
                class="tw:flex-1 tw:min-w-52"
                variant="outlined"
                density="compact"
                hide-details
                clearable
                dir="rtl"
                @update:model-value="onSearchChange"
              >
                <template #label>
                  <span class="tw:text-[12px]">جستجو (تیم، سازمان یا درخواست‌کننده)</span>
                </template>
                <template #prepend-inner>
                  <icon-magnify class="tw:text-[18px] tw:text-color-lighter" />
                </template>
              </v-text-field>

              <v-select
                v-model="filters.status"
                :items="statusOptions"
                item-title="label"
                item-value="value"
                class="tw:min-w-44 tw:max-w-52"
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

              <v-select
                v-model="filters.seasonId"
                :items="dropdownStore.seasonsResult"
                item-title="label"
                item-value="value"
                class="tw:min-w-40 tw:max-w-48"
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

              <v-select
                v-model="filters.seriesId"
                :items="dropdownStore.leagueSeriesResult"
                item-title="label"
                item-value="value"
                class="tw:min-w-44 tw:max-w-56"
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

              <v-select
                v-model="filters.editionId"
                :items="dropdownStore.leaguesResult"
                item-title="label"
                item-value="value"
                class="tw:min-w-48 tw:max-w-64"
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

              <v-select
                v-model="filters.organizationId"
                :items="dropdownStore.organizationsResult"
                item-title="label"
                item-value="value"
                class="tw:min-w-44 tw:max-w-56"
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

              <v-btn
                v-if="hasActiveFilters"
                variant="text"
                size="small"
                color="secondary"
                @click="resetFilters"
              >
                <icon-refresh class="tw:text-[16px]" />
                <span class="tw:mr-1!">پاک‌کردن فیلتر</span>
              </v-btn>
            </div>

            <div
              v-if="filters.status === 'PENDING'"
              class="tw:text-[11px] tw:text-color-lighter tw:mt-2! tw:flex tw:items-center tw:gap-1"
            >
              <icon-info-circle class="tw:text-[14px]" />
              <span>درخواست‌های در انتظار بررسی به ترتیب اولویت زمان ثبت (قدیمی‌ترین در ابتدا) نمایش داده می‌شوند.</span>
            </div>
          </v-card-text>
        </v-card>
      </v-col>

      <!-- ── List ── -->
      <v-col cols="12">
        <div
          v-if="requestStore.loading"
          class="tw:flex tw:justify-center tw:py-16"
        >
          <v-progress-circular indeterminate color="primary" />
        </div>

        <v-card v-else-if="requestStore.list.length === 0" class="tw:rounded-xl!">
          <v-card-text
            class="tw:flex tw:justify-center tw:items-center tw:gap-2 tw:py-16!"
          >
            <icon-row-chart class="tw:text-color-lighter tw:text-[35px]" />
            <div class="tw:text-color-lighter tw:text-[14px]">
              درخواست ثبت‌نامی با این شرایط یافت نشد.
            </div>
          </v-card-text>
        </v-card>

        <v-row v-else dense>
          <v-col
            v-for="item in requestStore.list"
            :key="item.id"
            cols="12"
            xl="6"
          >
            <v-card
              rounded="lg"
              class="tw:px-4! tw:py-4! tw:h-full! tw:flex! tw:flex-col! tw:justify-between!"
            >
              <div>
                <!-- Header: Team + Status -->
                <div class="tw:flex tw:items-start tw:justify-between tw:gap-3">
                  <div class="tw:flex tw:items-center tw:gap-3 tw:min-w-0">
                    <v-avatar
                      size="48"
                      class="tw:bg-gray-100! tw:dark:bg-gray-700! tw:shrink-0!"
                    >
                      <v-img
                        v-if="item.team?.logoUrl"
                        :src="item.team.logoUrl"
                        cover
                      />
                      <icon-check-shield
                        v-else
                        class="tw:text-[20px] tw:text-color-lighter"
                      />
                    </v-avatar>
                    <div class="tw:min-w-0">
                      <div class="tw:flex tw:flex-wrap tw:items-center tw:gap-1.5">
                        <span class="tw:text-[15px] tw:font-bold tw:truncate">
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
                      <div class="tw:text-[12px] tw:text-color-lighter tw:truncate tw:mt-0.5!">
                        سازمان: {{ item.organization?.name ?? "—" }}
                      </div>
                    </div>
                  </div>

                  <v-chip
                    size="x-small"
                    variant="tonal"
                    :color="statusColor(item.status)"
                    class="tw:shrink-0!"
                  >
                    {{ statusLabel(item.status) }}
                  </v-chip>
                </div>

                <!-- Edition info + Capacity -->
                <div
                  class="tw:mt-3! tw:p-2.5! tw:rounded-lg tw:bg-black/5 tw:dark:bg-white/5 tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-2"
                >
                  <div class="tw:text-[12px]">
                    <span class="tw:font-semibold">{{ item.edition?.series?.name ?? "—" }}</span>
                    <span class="tw:text-color-lighter tw:mx-1.5!">|</span>
                    <span>فصل {{ item.edition?.season?.name ?? "—" }}</span>
                    <span v-if="item.edition?.ageCategory?.name" class="tw:text-color-lighter tw:mx-1.5!">|</span>
                    <span v-if="item.edition?.ageCategory?.name">{{ item.edition.ageCategory.name }}</span>
                  </div>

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

                <!-- Meta: Requester, Dates, Eligible players -->
                <div
                  class="tw:flex tw:flex-wrap tw:items-center tw:gap-x-3 tw:gap-y-1 tw:text-[12px] tw:text-color-lighter tw:mt-3!"
                >
                  <span>
                    درخواست‌کننده:
                    <strong class="tw:text-color-reverse">{{ item.requestedBy?.fullName ?? "—" }}</strong>
                    <template v-if="item.requestedBy?.phone">
                      ({{ item.requestedBy.phone }})
                    </template>
                  </span>
                  <span>|</span>
                  <span>ثبت: {{ formatDate(item.createdAt) }}</span>
                </div>

                <div class="tw:flex tw:flex-wrap tw:items-center tw:gap-2 tw:mt-2!">
                  <v-chip
                    size="x-small"
                    variant="tonal"
                    :color="item.eligiblePlayersCount > 0 ? 'success' : 'warning'"
                  >
                    {{ item.eligiblePlayersCount ?? 0 }} بازیکن واجد شرایط از
                    {{ item.activeMembersCount ?? 0 }} عضو فعال
                  </v-chip>

                  <AdvisoryChip
                    v-for="issue in item.issues ?? []"
                    :key="issue.code"
                    :advisory="issue"
                  />
                </div>

                <!-- Manager Note -->
                <div
                  v-if="item.note"
                  class="tw:mt-2.5! tw:text-[12px] tw:rounded-md tw:border tw:border-gray-200 tw:dark:border-gray-700 tw:p-2!"
                >
                  <span class="tw:text-color-lighter">یادداشت مدیر تیم: </span>
                  <span>{{ item.note }}</span>
                </div>

                <!-- Review details -->
                <div
                  v-if="item.status !== 'PENDING' && (item.reviewedBy || item.responseNote)"
                  class="tw:mt-2.5! tw:text-[12px] tw:rounded-md tw:bg-black/5 tw:dark:bg-white/5 tw:p-2!"
                >
                  <div v-if="item.reviewedBy" class="tw:text-color-lighter">
                    بررسی توسط {{ item.reviewedBy.fullName }}
                    <span v-if="item.reviewedAt">در {{ formatDate(item.reviewedAt) }}</span>
                  </div>
                  <div v-if="item.responseNote" class="tw:mt-1!">
                    <span>پاسخ ادمین: </span>
                    <span class="tw:font-medium">{{ item.responseNote }}</span>
                  </div>
                </div>
              </div>

              <!-- Footer Actions -->
              <div
                class="tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-2 tw:mt-4! tw:pt-3! tw:border-t tw:border-gray-200 tw:dark:border-gray-700"
              >
                <v-btn
                  v-if="hasPermission('league-teams.view') && item.edition?.id"
                  size="x-small"
                  variant="text"
                  color="primary"
                  @click="navigateTo(`/leagues/${item.edition.id}/teams`)"
                >
                  <icon-users class="tw:text-[15px]" />
                  <span class="tw:mr-1!">تیم‌های دوره</span>
                </v-btn>
                <span v-else />

                <div
                  v-if="item.status === 'PENDING' && hasPermission('league-registrations.review')"
                  class="tw:flex tw:items-center tw:gap-2"
                >
                  <v-tooltip location="top" :disabled="!item.rejectLock">
                    <template #activator="{ props }">
                      <span v-bind="props">
                        <v-btn
                          size="small"
                          variant="outlined"
                          color="error"
                          :disabled="!!item.rejectLock || requestStore.actionLoadingId !== null"
                          :loading="requestStore.actionLoadingId === item.id"
                          @click="openRejectDialog(item)"
                        >
                          <icon-close class="tw:text-[16px]" />
                          <span class="tw:mr-1!">رد</span>
                        </v-btn>
                      </span>
                    </template>
                    <span class="tw:text-xs tw:p-2">{{ item.rejectLock?.message }}</span>
                  </v-tooltip>

                  <v-tooltip location="top" :disabled="!item.approveLock">
                    <template #activator="{ props }">
                      <span v-bind="props">
                        <v-btn
                          size="small"
                          variant="flat"
                          color="success"
                          :disabled="!!item.approveLock || requestStore.actionLoadingId !== null"
                          :loading="requestStore.actionLoadingId === item.id"
                          @click="openApproveDialog(item)"
                        >
                          <icon-check class="tw:text-[16px]" />
                          <span class="tw:mr-1!">تایید و ثبت در لیگ</span>
                        </v-btn>
                      </span>
                    </template>
                    <span class="tw:text-xs tw:p-2">{{ item.approveLock?.message }}</span>
                  </v-tooltip>
                </div>
              </div>
            </v-card>
          </v-col>
        </v-row>

        <div
          v-if="requestStore.meta && requestStore.meta.total > pageSize"
          class="tw:mt-4!"
        >
          <v-card class="tw:rounded-xl!">
            <Pagination
              v-model:page="page"
              v-model:items-per-page="pageSize"
              :items-length="requestStore.meta.total"
              @update-options="onOptionsChange"
            />
          </v-card>
        </div>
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
import { useRegistrationRequestStore } from "~/store/registrationRequest";
import { useDropdownStore } from "~/store/dropdown";

const { setPageTitle } = usePageTitle();
setPageTitle("درخواست‌های ثبت‌نام لیگ");

const { hasPermission } = usePermission();
const requestStore = useRegistrationRequestStore();
const dropdownStore = useDropdownStore();
const route = useRoute();
const router = useRouter();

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
const pageSize = ref<number>(parsePositiveInt(route.query.pageSize) ?? 12);

const hasActiveFilters = computed(
  () =>
    filters.status !== "PENDING" ||
    filters.seasonId !== null ||
    filters.seriesId !== null ||
    filters.editionId !== null ||
    filters.organizationId !== null ||
    Boolean(filters.search?.trim()),
);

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
  page.value = options.page;
  pageSize.value = options.itemsPerPage;
  syncQuery();
  loadRequests();
};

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
