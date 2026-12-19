<template>
  <div dir="rtl">
    <v-row>
      <v-col>
        <!-- ── Top Bar ── -->
        <div class="tw:flex tw:justify-end tw:mb-3!">
          <BackBtn />
        </div>

        <!-- ── Toolbar card ── -->
        <v-card class="tw:rounded-xl! tw:mb-4!">
          <v-card-text>
            <v-row density="comfortable" class="align-center justify-end">
              <v-col cols="6" sm="3" md="1">
                <TablePageSize v-model="pageSize" />
              </v-col>
            </v-row>

            <v-row density="comfortable" class="align-center">
              <v-col cols="6" sm="4" md="3" lg="2">
                <v-autocomplete
                  v-model="filterMode"
                  :items="filterOptions"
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
                    <span class="tw:text-[12px]">وضعیت خواندن</span>
                  </template>
                </v-autocomplete>
              </v-col>

              <v-col cols="12" sm="6" md="2" lg="2">
                <div class="tw:relative!">
                  <label
                    v-if="fromDate"
                    for="notifFromDate"
                    class="tw:text-[11px] tw:absolute! tw:bg-white! tw:dark:bg-primary-dark! tw:start-3 tw:-top-1.75 tw:z-10! tw:text-color-reverse"
                  >
                    <span class="tw:text-[11px]">از تاریخ</span>
                  </label>
                  <date-picker
                    v-model="fromDate"
                    id="notifFromDate"
                    simple
                    clearable
                    placeholder="از تاریخ"
                    format="jYYYY/jMM/jDD"
                    display-format="jYYYY/jMM/jDD"
                    class="default-scroll tw:text-[13px]! tw:text-center!"
                    color="#1d202e"
                  />
                </div>
              </v-col>

              <v-col cols="12" sm="6" md="2" lg="2">
                <div class="tw:relative!">
                  <label
                    v-if="toDate"
                    for="notifToDate"
                    class="tw:text-[11px] tw:absolute! tw:bg-white! tw:dark:bg-primary-dark! tw:start-3 tw:-top-1.75 tw:z-10! tw:text-color-reverse"
                  >
                    <span class="tw:text-[11px]">تا تاریخ</span>
                  </label>
                  <date-picker
                    v-model="toDate"
                    id="notifToDate"
                    simple
                    clearable
                    placeholder="تا تاریخ"
                    format="jYYYY/jMM/jDD"
                    display-format="jYYYY/jMM/jDD"
                    class="default-scroll tw:text-[13px]! tw:text-center!"
                    color="#1d202e"
                  />
                </div>
              </v-col>

              <v-col cols="12" md="12" lg="6" class="tw:flex tw:items-center tw:justify-end tw:gap-2">
                <v-btn
                  v-if="hasActiveFilters"
                  variant="flat"
                  size="small"
                  class="tw:bg-secondary-dark! tw:text-white! tw:rounded-md!"
                  :disabled="notificationStore.loading || notificationStore.markingAll"
                  @click="resetFilters"
                >
                  پاک کردن فیلتر
                </v-btn>

                <v-btn
                  v-if="notificationStore.unreadCount > 0"
                  size="small"
                  class="tw:bg-secondary-dark! tw:text-white! tw:rounded-md!"
                  :loading="notificationStore.markingAll"
                  :disabled="notificationStore.markingAll || notificationStore.loading"
                  @click="onMarkAllRead"
                >
                  <icon-check-double class="tw:text-[17px]" />
                  <span class="tw:mr-1!">خواندن همه ({{ notificationStore.unreadCount }})</span>
                </v-btn>

                <v-btn
                  variant="outlined"
                  size="small"
                  class="tw:rounded-md!"
                  :loading="notificationStore.loading"
                  :disabled="notificationStore.loading || notificationStore.markingAll"
                  @click="loadNotifications"
                >
                  <icon-refresh class="tw:text-[17px]" />
                </v-btn>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>

        <!-- ── Data Table ── -->
        <v-row>
          <v-col cols="12">
            <GeneralDataTable
              v-model:page="page"
              v-model:items-per-page="pageSize"
              :items="notificationStore.items"
              :headers="tableHeaders"
              :items-length="notificationStore.total"
              :loading="notificationStore.loading"
              @update-options="onOptionsChange"
            >
              <template #item="{ item, index }">
                <tr
                  :class="
                    !item.isRead
                      ? 'tw:bg-blue-50/50! tw:dark:bg-secondary-dark/30!'
                      : ''
                  "
                >
                  <td>
                    <div class="tw:flex tw:justify-center tw:text-nowrap!">
                      {{ (page - 1) * pageSize + index + 1 }}
                    </div>
                  </td>

                  <td>
                    <div class="tw:flex tw:justify-center">
                      <v-chip
                        size="x-small"
                        variant="tonal"
                        :color="item.isRead ? 'default' : 'primary'"
                      >
                        {{ item.isRead ? "خوانده‌شده" : "خوانده‌نشده" }}
                      </v-chip>
                    </div>
                  </td>

                  <td>
                    <div class="tw:py-2! tw:min-w-60">
                      <div class="tw:font-bold tw:text-[13px] tw:flex tw:items-center tw:gap-1.5">
                        <span
                          v-if="!item.isRead"
                          class="tw:w-2 tw:h-2 tw:rounded-full tw:bg-info tw:shrink-0"
                        />
                        <span>{{ item.title }}</span>
                      </div>
                      <div class="tw:text-[12px] tw:text-gray-600 tw:dark:text-gray-300 tw:mt-0.5!">
                        {{ item.message }}
                      </div>
                    </div>
                  </td>

                  <td>
                    <div class="tw:flex tw:justify-center tw:text-nowrap!">
                      <v-chip
                        size="x-small"
                        variant="tonal"
                        :color="getActionColor(item.action)"
                      >
                        {{ getActionLabel(item.action) }}
                      </v-chip>
                    </div>
                  </td>

                  <td>
                    <div class="tw:flex tw:justify-center tw:text-nowrap! tw:text-[12px]">
                      {{ item.actorName || "سیستم" }}
                    </div>
                  </td>

                  <td>
                    <div class="tw:flex tw:justify-center tw:text-nowrap! tw:text-[12px] tw:text-color-lighter">
                      {{ formatDate(item.createdAt) }}
                    </div>
                  </td>

                  <td>
                    <div class="tw:flex tw:items-center tw:justify-center tw:gap-1">
                      <v-tooltip v-if="!item.isRead" text="علامت به عنوان خوانده‌شده" location="top">
                        <template #activator="{ props }">
                          <v-btn
                            v-bind="props"
                            icon
                            size="x-small"
                            variant="tonal"
                            color="success"
                            :loading="notificationStore.markingIds.includes(item.id)"
                            :disabled="
                              notificationStore.markingAll ||
                              notificationStore.markingIds.includes(item.id)
                            "
                            @click="notificationStore.markRead(item.id)"
                          >
                            <icon-check class="tw:text-[16px]" />
                          </v-btn>
                        </template>
                      </v-tooltip>

                      <v-tooltip
                        v-if="getEntityRoute(item)"
                        text="مشاهده بخش مرتبط"
                        location="top"
                      >
                        <template #activator="{ props }">
                          <v-btn
                            v-bind="props"
                            icon
                            size="x-small"
                            variant="tonal"
                            color="primary"
                            :loading="
                              openingEntityId === item.id ||
                              (!item.isRead &&
                                notificationStore.markingIds.includes(item.id))
                            "
                            :disabled="
                              openingEntityId !== null ||
                              notificationStore.markingAll ||
                              (!item.isRead &&
                                notificationStore.markingIds.includes(item.id))
                            "
                            @click="openEntity(item)"
                          >
                            <icon-view class="tw:text-[16px]" />
                          </v-btn>
                        </template>
                      </v-tooltip>

                      <span
                        v-if="item.isRead && !getEntityRoute(item)"
                        class="tw:text-[11px] tw:text-color-lighter"
                      >
                        —
                      </span>
                    </div>
                  </td>
                </tr>
              </template>
            </GeneralDataTable>
          </v-col>
        </v-row>
      </v-col>
    </v-row>
  </div>
</template>

<script setup lang="ts">
import { useNotificationStore } from "~/store/notification";
import type { AdminNotificationItem } from "~/store/notification/state";

const { setPageTitle } = usePageTitle();
setPageTitle("اعلان‌ها");

const router = useRouter();
const notificationStore = useNotificationStore();

const page = ref(1);
const pageSize = ref(10);
const filterMode = ref<"all" | "unread">("all");
const fromDate = ref<string>("");
const toDate = ref<string>("");
const openingEntityId = ref<number | null>(null);

const filterOptions = [
  { label: "همه اعلان‌ها", value: "all" },
  { label: "فقط خوانده‌نشده‌ها", value: "unread" },
];

const hasActiveFilters = computed(
  () => filterMode.value !== "all" || Boolean(fromDate.value) || Boolean(toDate.value),
);

const tableHeaders = [
  { title: "ردیف", key: "index", align: "center", sortable: false },
  { title: "وضعیت", key: "isRead", align: "center", sortable: false },
  { title: "عنوان و توضیحات", key: "title", align: "start", sortable: false },
  { title: "نوع عملیات", key: "action", align: "center", sortable: false },
  { title: "انجام‌دهنده", key: "actorName", align: "center", sortable: false },
  { title: "تاریخ و ساعت", key: "createdAt", align: "center", sortable: false },
  { title: "عملیات", key: "actions", align: "center", sortable: false },
];

const ACTION_LABELS: Record<string, string> = {
  create: "ایجاد",
  update: "ویرایش",
  delete: "حذف",
  restore: "بازیابی",
  status_change: "تغییر وضعیت",
  result: "ثبت نتیجه",
  permission_change: "تغییر دسترسی",
  password_reset: "بازنشانی رمز",
};

const ACTION_COLORS: Record<string, string> = {
  create: "success",
  update: "info",
  delete: "error",
  restore: "teal",
  status_change: "warning",
  result: "purple",
  permission_change: "indigo",
  password_reset: "orange",
};

const getActionLabel = (action: string) => ACTION_LABELS[action] ?? action;
const getActionColor = (action: string) => ACTION_COLORS[action] ?? "default";

const formatDate = (iso: string) => {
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

const getEntityRoute = (item: AdminNotificationItem): string | null => {
  switch (item.entityType) {
    case "USER":
      return "/users";
    case "ORGANIZATION":
      return "/organizations";
    case "TEAM":
      return "/teams";
    case "SEASON":
      return "/seasons";
    case "AGE_CATEGORY":
    case "AGE_CATEGORY_CUTOFF":
      return "/age-categories";
    case "LEAGUE_SERIES":
      return "/league-series";
    case "LEAGUE_REGISTRATION_REQUEST": {
      const editionId = item.metadata?.editionId;
      return editionId
        ? `/registration-requests?editionId=${editionId}&status=PENDING`
        : "/registration-requests";
    }
    case "LEAGUE_EDITION":
      if (item.metadata?.incompleteCount != null && item.metadata?.editionId) {
        return `/leagues/${item.metadata.editionId}/teams`;
      }
      return "/leagues";
    case "LEAGUE_TEAM":
    case "GROUP":
    case "GAME":
    case "BRACKET":
      return "/leagues";
    default:
      return null;
  }
};

const openEntity = async (item: AdminNotificationItem) => {
  if (openingEntityId.value !== null || notificationStore.markingAll) return;
  openingEntityId.value = item.id;
  try {
    if (!item.isRead) {
      await notificationStore.markRead(item.id);
    }
    const route = getEntityRoute(item);
    if (route) {
      await router.push(route);
    }
  } finally {
    openingEntityId.value = null;
  }
};

const loadNotifications = () => {
  notificationStore.fetchList({
    page: page.value,
    pageSize: pageSize.value,
    unreadOnly: filterMode.value === "unread" ? true : undefined,
    fromDate: fromDate.value || undefined,
    toDate: toDate.value || undefined,
  });
};

const onFilterChange = () => {
  page.value = 1;
  loadNotifications();
};

const resetFilters = () => {
  filterMode.value = "all";
  fromDate.value = "";
  toDate.value = "";
  page.value = 1;
  loadNotifications();
};

const onOptionsChange = (options: { page: number; itemsPerPage: number }) => {
  page.value = options.page;
  pageSize.value = options.itemsPerPage;
  loadNotifications();
};

const onMarkAllRead = async () => {
  await notificationStore.markAllRead();
  if (filterMode.value === "unread") {
    loadNotifications();
  }
};

watch([fromDate, toDate], () => {
  page.value = 1;
  loadNotifications();
});

watch(pageSize, () => {
  page.value = 1;
  loadNotifications();
});

onMounted(() => {
  loadNotifications();
});
</script>
