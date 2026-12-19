<template>
  <div dir="rtl">
    <v-row v-if="!hasPermission('league-series.view')">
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

    <v-row v-else dir="ltr" class="align-start">
      <v-col
        v-if="
          hasPermission('league-series.create') ||
          (hasPermission('league-series.update') && editingSeries)
        "
        cols="12"
        md="4"
        dir="rtl"
      >
        <v-card class="tw:rounded-xl!">
          <v-card-title class="tw:text-[14px]! tw:font-bold! tw:mb-2!">
            {{ editingSeries ? "ویرایش لیگ" : "افزودن لیگ" }}
          </v-card-title>
          <v-card-text>
            <v-form ref="formRef">
              <div class="tw:flex tw:justify-start tw:items-center tw:gap-4 tw:mb-4!">
                <div
                  class="tw:w-20 tw:h-20 tw:rounded-full tw:border tw:border-gray-300 tw:dark:border-gray-600 tw:overflow-hidden tw:shrink-0 tw:bg-gray-50 tw:dark:bg-gray-400"
                >
                  <img
                    :src="logoPreview"
                    alt="لوگوی لیگ"
                    class="tw:object-cover tw:w-full tw:h-full"
                    :class="hasLogo ? '' : 'tw:p-3.5!'"
                  />
                </div>
                <div>
                  <div class="tw:flex tw:flex-col tw:gap-1 tw:mb-2">
                    <div class="tw:text-gray-600 tw:dark:text-gray-400 tw:text-[11px]">
                      تصویر را در ابعاد مربعی انتخاب کنید (حداکثر ۲ مگابایت)
                    </div>
                    <div class="tw:text-gray-600 tw:dark:text-gray-400 tw:text-[11px]">
                      فرمت عکس باید PNG یا JPG باشد
                    </div>
                  </div>
                  <input
                    ref="fileInputRef"
                    type="file"
                    accept="image/png,image/jpeg"
                    class="tw:hidden"
                    aria-label="انتخاب لوگوی لیگ"
                    @change="handleLogoChange"
                  />
                  <div class="tw:flex tw:items-center tw:gap-2 tw:mt-2!">
                    <v-btn
                      size="small"
                      class="tw:bg-secondary-dark! tw:text-white! tw:rounded-md! tw:text-[12px]!"
                      :disabled="handlerStore.loadingBtn"
                      aria-label="انتخاب لوگوی لیگ"
                      @click="triggerFileInput"
                    >
                      انتخاب تصویر
                    </v-btn>
                    <v-btn
                      v-if="hasLogo"
                      size="small"
                      class="tw:bg-red-500! hover:tw:bg-red-500/90! tw:text-white! tw:rounded-md! tw:text-[12px]!"
                      :disabled="handlerStore.loadingBtn"
                      aria-label="حذف لوگوی لیگ"
                      @click="removeLogo"
                    >
                      <icon-trash class="tw:text-[16px]" />
                    </v-btn>
                  </div>
                </div>
              </div>
              <v-text-field
                v-model="form.name"
                variant="outlined"
                density="compact"
                hide-details
                dir="rtl"
                :rules="nameRules"
              >
                <template #label>
                  <span class="tw:text-[12px]">نام لیگ</span>
                  <span
                    class="tw:text-red-900 tw:dark:text-red-400 tw:text-[10px]"
                  >
                    (الزامی)</span
                  >
                </template>
              </v-text-field>
              <v-select
                v-model="form.ageCategoryId"
                :items="dropdownStore.ageCategoriesResult"
                item-title="label"
                item-value="value"
                variant="outlined"
                density="compact"
                :hide-details="!editingSeries"
                dir="rtl"
                class="tw:mt-4!"
                :disabled="!!editingSeries"
                :rules="editingSeries ? [] : categoryRules"
              >
                <template #label>
                  <span class="tw:text-[12px]">رده سنی</span>
                  <span
                    v-if="!editingSeries"
                    class="tw:text-red-900 tw:dark:text-red-400 tw:text-[10px]"
                  >
                    (الزامی)</span
                  >
                </template>
                <template v-if="editingSeries" #details>
                  <div class="tw:text-[11px] tw:px-3 tw:pt-1">
                    رده‌ی سنی بعد از ساخت قابل تغییر نیست
                  </div>
                </template>
              </v-select>
              <div class="tw:flex tw:justify-end tw:gap-2 tw:mt-4!">
                <v-btn v-if="editingSeries" variant="text" @click="resetForm"
                  >انصراف</v-btn
                >
                <v-btn
                  class="tw:bg-secondary-dark! tw:text-white! tw:rounded-md!"
                  :loading="handlerStore.loadingBtn"
                  :disabled="handlerStore.loadingBtn"
                  @click="onFormSubmit"
                >
                  {{ editingSeries ? "ذخیره" : "افزودن" }}
                </v-btn>
              </div>
            </v-form>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col
        cols="12"
        :md="
          hasPermission('league-series.create') ||
          (hasPermission('league-series.update') && editingSeries)
            ? 8
            : 12
        "
        dir="rtl"
      >
        <v-card class="tw:rounded-xl! tw:mb-4!">
          <v-card-text>
            <v-row class="align-center">
              <v-col cols="12" sm="2"><BackBtn class="tw:w-full" /></v-col>
              <v-col cols="12" sm="4">
                <v-text-field
                  v-model="query"
                  variant="outlined"
                  density="compact"
                  hide-details
                  dir="rtl"
                  @update:model-value="onSearchChange"
                >
                  <template #label
                    ><span class="tw:text-[12px]"
                      >جستجوی نام لیگ</span
                    ></template
                  >
                  <template #prepend-inner
                    ><icon-magnify class="tw:text-[18px] tw:text-color-lighter"
                  /></template>
                </v-text-field>
              </v-col>
              <v-col cols="12" sm="3">
                <v-select
                  v-model="ageCategoryFilter"
                  :items="dropdownStore.ageCategoriesResult"
                  item-title="label"
                  item-value="value"
                  variant="outlined"
                  density="compact"
                  hide-details
                  clearable
                  dir="rtl"
                  @update:model-value="onFilterChange"
                >
                  <template #label
                    ><span class="tw:text-[12px]">رده سنی</span></template
                  >
                </v-select>
              </v-col>
              <v-col cols="12" sm="3">
                <v-select
                  v-model="statusFilter"
                  :items="dropdownStore.leagueSeriesStatuses"
                  item-title="label"
                  item-value="value"
                  variant="outlined"
                  density="compact"
                  hide-details
                  clearable
                  dir="rtl"
                  @update:model-value="onFilterChange"
                >
                  <template #label
                    ><span class="tw:text-[12px]">وضعیت</span></template
                  >
                </v-select>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>

        <div
          v-if="
            leagueSeriesStore.loading && !leagueSeriesStore.seriesList.length
          "
          class="tw:flex tw:justify-center tw:py-16"
        >
          <v-progress-circular indeterminate color="primary" />
        </div>
        <div
          v-else-if="!leagueSeriesStore.seriesList.length"
          class="tw:flex tw:justify-center tw:items-center tw:gap-2 tw:py-16"
        >
          <icon-row-chart class="tw:text-color-lighter tw:text-[35px]" />
          <div class="tw:text-color-lighter tw:text-[14px]">
            اطلاعاتی یافت نشد
          </div>
        </div>
        <v-row v-else density="compact">
          <v-col
            v-for="item in leagueSeriesStore.seriesList"
            :key="item.id"
            cols="12"
            md="6"
            xl="4"
          >
            <v-card
              rounded="lg"
              class="tw:relative! tw:px-4! tw:py-5! tw:h-full! tw:flex! tw:flex-col! tw:justify-start!"
            >
              <div class="tw:flex tw:justify-start tw:items-center tw:gap-3">
                <v-avatar
                  size="53"
                  class="tw:bg-gray-100! tw:dark:bg-gray-700! tw:shrink-0!"
                >
                  <v-img
                    v-if="item.logoUrl"
                    :src="item.logoUrl"
                    alt="لوگوی لیگ"
                    cover
                  />
                  <icon-cup v-else class="tw:text-[25px] tw:text-color-lighter" />
                </v-avatar>
                <div class="tw:min-w-0 tw:flex-1">
                  <div class="tw:flex tw:items-center tw:justify-between tw:gap-2">
                    <div class="tw:text-[15px]! tw:font-bold! tw:truncate">
                      {{ item.name }}
                    </div>
                    <v-chip
                      size="x-small"
                      variant="tonal"
                      :color="item.status === 'ACTIVE' ? 'success' : 'default'"
                      class="tw:shrink-0"
                    >
                      {{ seriesStatusLabel(item.status) }}
                    </v-chip>
                  </div>
                  <div
                    class="tw:flex tw:flex-wrap tw:gap-x-2 tw:mt-1! tw:text-gray-600 tw:dark:text-gray-300 tw:text-[13px]!"
                  >
                    <span>رده سنی: {{ item.ageCategory?.name ?? "—" }}</span>
                    <span>|</span>
                    <span>{{ item.editionsCount ?? 0 }} دوره</span>
                  </div>
                </div>
              </div>
              <div class="tw:flex tw:justify-end tw:mt-auto! tw:pt-4!">
                <div
                  class="tw:inline-flex tw:items-stretch tw:overflow-hidden tw:rounded-lg tw:border tw:border-gray-300 tw:dark:border-gray-600"
                >
                  <v-tooltip
                    v-if="hasPermission('leagues.view')"
                    location="top"
                  >
                    <template #activator="{ props }">
                      <v-btn
                        v-bind="props"
                        size="small"
                        variant="text"
                        rounded="0"
                        class="tw:min-w-2!"
                        @click="navigateTo(`/leagues?seriesId=${item.id}`)"
                      >
                        <icon-list class="tw:text-[16px]" />
                      </v-btn>
                    </template>
                    <span class="tw:text-xs tw:p-2">دوره‌ها</span>
                  </v-tooltip>
                  <v-tooltip
                    v-if="hasPermission('league-series.update')"
                    location="top"
                  >
                    <template #activator="{ props }">
                      <span v-bind="props">
                        <v-btn
                          size="small"
                          variant="text"
                          rounded="0"
                          class="tw:min-w-2!"
                          :loading="busyStatusId === item.id"
                          :disabled="
                            busyStatusId === item.id ||
                            (item.status === 'ACTIVE' && !!item.statusLock)
                          "
                          @click="toggleSeriesStatus(item)"
                        >
                          <icon-exchange class="tw:text-[16px]" />
                        </v-btn>
                      </span>
                    </template>
                    <span class="tw:text-xs tw:p-2">{{
                      item.status === "ACTIVE" && item.statusLock
                        ? item.statusLock.message
                        : item.status === "ACTIVE"
                          ? "غیرفعال‌سازی لیگ"
                          : "فعال‌سازی لیگ"
                    }}</span>
                  </v-tooltip>
                  <v-tooltip
                    v-if="hasPermission('league-series.update')"
                    location="top"
                  >
                    <template #activator="{ props }">
                      <v-btn
                        v-bind="props"
                        size="small"
                        variant="text"
                        rounded="0"
                        class="tw:min-w-2!"
                        @click="openEdit(item)"
                      >
                        <icon-edit-box class="tw:text-[16px]" />
                      </v-btn>
                    </template>
                    <span class="tw:text-xs tw:p-2">ویرایش</span>
                  </v-tooltip>
                  <v-tooltip
                    v-if="hasPermission('league-series.delete')"
                    location="top"
                  >
                    <template #activator="{ props }">
                      <span v-bind="props">
                        <v-btn
                          size="small"
                          variant="text"
                          rounded="0"
                          class="tw:min-w-2!"
                          :disabled="!!item.deleteLock"
                          @click="confirmDelete(item)"
                        >
                          <icon-trash class="tw:text-[16px]" />
                        </v-btn>
                      </span>
                    </template>
                    <span class="tw:text-xs tw:p-2">{{
                      item.deleteLock?.message ?? "حذف"
                    }}</span>
                  </v-tooltip>
                </div>
              </div>
            </v-card>
          </v-col>
        </v-row>

        <v-card v-if="totalItems > pageSize" rounded="lg" class="tw:mt-4!">
          <Pagination
            v-model:page="page"
            v-model:items-per-page="pageSize"
            :items-length="totalItems"
            @update-options="onPaginationUpdate"
          />
        </v-card>
      </v-col>
    </v-row>

    <v-dialog
      v-model="deleteDialogOpen"
      max-width="400"
      dir="rtl"
      class="blur-dialog"
    >
      <v-card rounded="lg">
        <v-card-title
          class="tw:bg-secondary-dark tw:dark:bg-primary-dark! tw:mb-3!"
        >
          <div class="tw:flex tw:justify-between tw:items-center">
            <div class="tw:invisible">
              <v-btn icon variant="plain" size="x-small"
                ><icon-close class="tw:text-[18px] tw:text-white!"
              /></v-btn>
            </div>
            <div class="tw:text-[14px]! tw:text-white">حذف لیگ</div>
            <v-btn
              icon
              variant="plain"
              size="x-small"
              @click="deleteDialogOpen = false"
              ><icon-close class="tw:text-[18px] tw:text-white!"
            /></v-btn>
          </div>
        </v-card-title>
        <v-card-text class="tw:text-[16px]! tw:text-center!"
          >آیا از حذف «{{ deleteTarget?.name }}» مطمئن هستید؟</v-card-text
        >
        <v-card-actions class="tw:justify-end!">
          <v-btn variant="text" @click="deleteDialogOpen = false">انصراف</v-btn>
          <v-btn
            class="tw:bg-secondary-dark! tw:text-white! tw:rounded-md!"
            :loading="handlerStore.loadingBtn"
            :disabled="handlerStore.loadingBtn"
            @click="onDeleteConfirm"
            ><icon-trash class="tw:text-[18px]" /><span class="tw:mr-1!"
              >حذف</span
            ></v-btn
          >
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
import { useDropdownStore } from "~/store/dropdown";
import { useHandlerStore } from "~/store/handler";
import { useLeagueSeriesStore } from "~/store/leagueSeries";
import defaultLeagueLogo from "~/assets/image/league.png";

const { hasPermission } = usePermission();
const { setPageTitle } = usePageTitle();
watchEffect(() => setPageTitle("مدیریت لیگ‌ها"));

const leagueSeriesStore = useLeagueSeriesStore();
const dropdownStore = useDropdownStore();
const handlerStore = useHandlerStore();
const page = ref(1);
const pageSize = ref(8);
const query = ref("");
const ageCategoryFilter = ref<number | null>(null);
const statusFilter = ref<string | null>(null);
const busyStatusId = ref<number | null>(null);

const seriesStatusLabel = (status: string) =>
  dropdownStore.leagueSeriesStatuses.find((s) => s.value === status)?.label ??
  (status === "ACTIVE" ? "فعال" : "غیرفعال");
const totalItems = computed(() => leagueSeriesStore.seriesListMeta?.total ?? 0);
const editingSeries = ref<any>(null);
const formRef = ref<any>(null);
const form = reactive({ name: "", ageCategoryId: null as number | null });
const fileInputRef = ref<HTMLInputElement | null>(null);
const logo = ref<File | null>(null);
const logoPreview = ref<string>(defaultLeagueLogo);
const removeLogoFlag = ref(false);
const hasLogo = computed(() => logoPreview.value !== defaultLeagueLogo);
const nameRules = [
  (value: string) => !!value?.trim() || "نام لیگ الزامی است",
  (value: string) =>
    (value?.trim().length >= 2 && value.trim().length <= 100) ||
    "نام لیگ باید بین ۲ تا ۱۰۰ کاراکتر باشد",
];
const categoryRules = [
  (value: number | null) => !!value || "رده سنی الزامی است",
];
const deleteDialogOpen = ref(false);
const deleteTarget = ref<any>(null);
let searchTimeout: ReturnType<typeof setTimeout> | null = null;
let lastLoadedKey = "";

const loadSeries = () => {
  const params: Record<string, any> = {
    page: page.value,
    pageSize: pageSize.value,
  };
  if (query.value) params.search = query.value;
  if (ageCategoryFilter.value) params.ageCategoryId = ageCategoryFilter.value;
  if (statusFilter.value) params.status = statusFilter.value;
  lastLoadedKey = JSON.stringify({ ...params });
  return leagueSeriesStore.getLeagueSeries(params);
};

const onSearchChange = () => {
  if (searchTimeout) clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    page.value = 1;
    loadSeries();
  }, 300);
};

const onFilterChange = () => {
  page.value = 1;
  loadSeries();
};

const onPaginationUpdate = (options: {
  page: number;
  itemsPerPage: number;
}) => {
  page.value = options.page;
  pageSize.value = options.itemsPerPage;
  const key = JSON.stringify({
    page: page.value,
    pageSize: pageSize.value,
    search: query.value || undefined,
    ageCategoryId: ageCategoryFilter.value || undefined,
    status: statusFilter.value || undefined,
  });
  if (key === lastLoadedKey) return;
  loadSeries();
};

const triggerFileInput = () => {
  fileInputRef.value?.click();
};

const handleLogoChange = (event: Event) => {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  if (!["image/png", "image/jpeg"].includes(file.type)) {
    handlerStore.setError("فرمت تصویر باید PNG یا JPG باشد.");
    input.value = "";
    return;
  }
  if (file.size > 2 * 1024 * 1024) {
    handlerStore.setError("حجم تصویر نباید بیشتر از ۲ مگابایت باشد.");
    input.value = "";
    return;
  }
  logo.value = file;
  logoPreview.value = URL.createObjectURL(file);
  removeLogoFlag.value = false;
};

const removeLogo = () => {
  logo.value = null;
  logoPreview.value = defaultLeagueLogo;
  removeLogoFlag.value = true;
  if (fileInputRef.value) fileInputRef.value.value = "";
};

const openEdit = (series: any) => {
  editingSeries.value = series;
  form.name = series.name;
  form.ageCategoryId = series.ageCategory?.id ?? null;
  logo.value = null;
  logoPreview.value = series.logoUrl ?? defaultLeagueLogo;
  removeLogoFlag.value = false;
  if (fileInputRef.value) fileInputRef.value.value = "";
};

const resetForm = () => {
  editingSeries.value = null;
  form.name = "";
  form.ageCategoryId = null;
  logo.value = null;
  logoPreview.value = defaultLeagueLogo;
  removeLogoFlag.value = false;
  if (fileInputRef.value) fileInputRef.value.value = "";
};

const buildFormData = (withCategory: boolean) => {
  const formData = new FormData();
  formData.append("name", form.name.trim());
  if (withCategory && form.ageCategoryId) {
    formData.append("ageCategoryId", String(form.ageCategoryId));
  }
  if (logo.value) formData.append("logo", logo.value);
  if (!withCategory) {
    formData.append("removeLogo", String(removeLogoFlag.value));
  }
  return formData;
};

const toggleSeriesStatus = async (series: any) => {
  const nextStatus = series.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
  if (nextStatus === "INACTIVE" && series.statusLock) return;
  busyStatusId.value = series.id;
  try {
    const updated = await leagueSeriesStore.updateLeagueSeriesStatus(
      series.id,
      nextStatus,
    );
    if (updated) {
      loadSeries();
    }
  } finally {
    busyStatusId.value = null;
  }
};

const onFormSubmit = () => {
  formRef.value?.validate().then(({ valid }: { valid: boolean }) => {
    if (!valid) return;

    if (editingSeries.value) {
      leagueSeriesStore
        .updateLeagueSeries(editingSeries.value.id, buildFormData(false))
        .then((success) => {
          if (!success) return;
          resetForm();
          loadSeries();
        });
      return;
    }

    if (!form.ageCategoryId) return;
    leagueSeriesStore
      .createLeagueSeries(buildFormData(true))
      .then((created) => {
        if (!created) return;
        resetForm();
        loadSeries();
      });
  });
};

const confirmDelete = (series: any) => {
  deleteTarget.value = series;
  deleteDialogOpen.value = true;
};

const onDeleteConfirm = () => {
  if (!deleteTarget.value) return;
  leagueSeriesStore
    .deleteLeagueSeries(deleteTarget.value.id)
    .then((success) => {
      if (!success) return;
      deleteDialogOpen.value = false;
      deleteTarget.value = null;
      loadSeries();
    });
};

onMounted(() => {
  if (!hasPermission("league-series.view")) return;
  loadSeries();
  if (dropdownStore.ageCategoriesResult.length === 0) {
    dropdownStore.getAgeCategoriesDropdown();
  }
  if (dropdownStore.leagueSeriesStatuses.length === 0) {
    dropdownStore.getLeagueSeriesStatuses();
  }
});
</script>
