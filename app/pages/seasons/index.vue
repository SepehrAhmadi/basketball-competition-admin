<template>
  <div dir="rtl">
    <v-row v-if="!hasPermission('seasons.view')">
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

    <v-row v-else>
      <!-- ── Cards side ── -->
      <v-col cols="12" :md="showSideForm ? 8 : 12">
        <!-- ── Toolbar card ── -->
        <v-card class="tw:rounded-xl! tw:mb-4!">
          <v-card-text>
            <v-row class="align-center">
              <v-col cols="12" sm="2">
                <BackBtn class="tw:w-full!" />
              </v-col>

              <v-col cols="12" sm="8">
                <v-select
                  v-model="selectedStatus"
                  :items="dropdownStore.seasonStatuses"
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
                    <span class="tw:text-[12px]">وضعیت فصل</span>
                  </template>
                </v-select>
              </v-col>

              <v-col cols="12" sm="2">
                <v-btn
                  v-if="hasPermission('seasons.create')"
                  class="tw:bg-secondary-dark! tw:text-white! tw:rounded-md!"
                  @click="openCreateMode"
                  block
                >
                  <icon-plus class="tw:text-[20px]" />
                  <span class="tw:mr-1!">افزودن</span>
                </v-btn>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>

        <!-- ── Card grid ── -->
        <div
          v-if="seasonStore.loading && seasonStore.seasonList.length === 0"
          class="tw:flex tw:justify-center tw:py-16"
        >
          <v-progress-circular indeterminate color="primary" />
        </div>

        <div
          v-else-if="seasonStore.seasonList.length === 0"
          class="tw:h-full! tw:flex tw:justify-center tw:items-center tw:gap-2 tw:py-16"
        >
          <icon-row-chart class="tw:text-color-lighter tw:text-[35px]" />
          <div class="tw:text-color-lighter tw:text-[14px]">
            اطلاعاتی یافت نشد
          </div>
        </div>

        <v-row v-else>
          <v-col
            v-for="item in seasonStore.seasonList"
            :key="item.id"
            cols="12"
            md="6"
          >
            <v-card
              rounded="lg"
              class="tw:relative! tw:p-4! tw:h-full! tw:flex! tw:flex-col! tw:justify-start!"
            >
              <div class="tw:flex tw:justify-between tw:items-center tw:gap-2">
                <div class="tw:text-[16px]! tw:font-bold! tw:truncate">
                  {{ item.name }}
                </div>
                <div class="tw:flex tw:items-center tw:gap-1 tw:shrink-0">
                  <v-chip
                    size="x-small"
                    variant="tonal"
                    :color="item.isActive ? 'success' : 'default'"
                  >
                    {{ item.isActive ? "فعال" : "غیرفعال" }}
                  </v-chip>
                </div>
              </div>

              <div
                class="tw:text-gray-600 tw:dark:text-gray-300 tw:text-[13px]! tw:mt-2!"
              >
                تاریخ شروع: {{ item.startDate }}
              </div>
              <div
                class="tw:text-gray-600 tw:dark:text-gray-300 tw:text-[13px]! tw:mt-2!"
              >
                تاریخ پایان: {{ item.endDate }}
              </div>

              <div class="tw:flex tw:justify-end tw:mt-auto! tw:pt-4!">
                <div
                  class="tw:inline-flex tw:items-stretch tw:overflow-hidden tw:rounded-lg tw:border tw:border-gray-300 tw:dark:border-gray-600"
                >
                  <v-tooltip
                    v-if="hasPermission('seasons.update')"
                    location="top"
                  >
                    <template #activator="{ props }">
                      <v-btn
                        v-bind="props"
                        size="small"
                        variant="text"
                        rounded="0"
                        class="tw:min-w-2!"
                        :loading="loadingEditId === item.id"
                        :disabled="loadingEditId !== null || handlerStore.loadingBtn"
                        @click="openEdit(item.id)"
                      >
                        <icon-edit-box class="tw:text-[16px]" />
                      </v-btn>
                    </template>
                    <span class="tw:text-xs tw:p-2">ویرایش</span>
                  </v-tooltip>
                  <v-tooltip
                    v-if="hasPermission('seasons.delete')"
                    location="top"
                  >
                    <template #activator="{ props }">
                      <span v-bind="props">
                        <v-btn
                          size="small"
                          variant="text"
                          rounded="0"
                          :disabled="!!item.deleteLock"
                          class="tw:min-w-2! tw:border-s! tw:border-gray-300! tw:dark:border-gray-600!"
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

        <!-- ── Pagination ── -->
        <v-card rounded="lg" class="tw:mt-4!" v-if="totalItems > pageSize">
          <Pagination
            v-model:page="page"
            v-model:items-per-page="pageSize"
            :items-length="totalItems"
            @update-options="loadSeasons"
          />
        </v-card>
      </v-col>

      <!-- ── Form side ── -->
      <v-col v-if="showSideForm" cols="12" md="4">
        <v-card class="tw:rounded-xl!">
          <v-card-title
            class="tw:flex! tw:items-center! tw:gap-1! tw:text-[14px]! tw:font-bold! tw:mb-2!"
          >
            <div>
              <icon-plus v-if="!editingId" class="tw:text-[20px]" />
              <icon-edit-box v-else class="tw:text-[20px]" />
            </div>
            <div>
              {{ editingId ? "ویرایش فصل" : "افزودن فصل" }}
            </div>
          </v-card-title>

          <v-card-text>
            <!-- Loading spinner while fetching for edit -->
            <div
              v-if="editingId && seasonStore.loading"
              class="tw:flex tw:justify-center tw:py-8"
            >
              <v-progress-circular indeterminate color="primary" />
            </div>

            <v-form v-else ref="formRef">
              <v-text-field
                v-model="form.name"
                variant="outlined"
                density="compact"
                hide-details
                :rules="nameRules"
              >
                <template #label>
                  <span class="tw:text-[12px]">نام فصل</span>
                  <span
                    class="tw:text-red-900 tw:dark:text-red-400 tw:text-[10px]"
                  >
                    (الزامی)
                  </span>
                </template>
              </v-text-field>

              <div class="tw:relative! tw:mt-4!">
                <label
                  v-if="form.startDate"
                  for="startDate"
                  class="tw:text-[11px] tw:absolute! tw:bg-white! tw:dark:bg-primary-dark! tw:start-3 tw:-top-1.75 tw:z-10! tw:text-color-reverse"
                >
                  <span class="tw:text-[12px]">تاریخ شروع</span>
                  <span
                    class="tw:text-red-900 tw:dark:text-red-400 tw:text-[10px]"
                  >
                    (الزامی)
                  </span>
                </label>
                <date-picker
                  v-model="form.startDate"
                  id="startDate"
                  simple
                  placeholder="تاریخ شروع (الزامی)"
                  format="jYYYY/jMM/jDD"
                  display-format="jYYYY/jMM/jDD"
                  class="default-scroll tw:text-gray-300! tw:text-[14px]! tw:text-center!"
                  color="#1d202e"
                />
              </div>

              <div class="tw:relative! tw:mt-4!">
                <label
                  v-if="form.endDate"
                  for="endDate"
                  class="tw:text-[11px] tw:absolute! tw:bg-white! tw:dark:bg-primary-dark! tw:start-3 tw:-top-1.75 tw:z-10! tw:text-color-reverse"
                >
                  <span class="tw:text-[12px]">تاریخ پایان</span>
                  <span
                    class="tw:text-red-900 tw:dark:text-red-400 tw:text-[10px]"
                  >
                    (الزامی)
                  </span>
                </label>
                <date-picker
                  v-model="form.endDate"
                  id="endDate"
                  simple
                  placeholder="تاریخ پایان (الزامی)"
                  format="jYYYY/jMM/jDD"
                  display-format="jYYYY/jMM/jDD"
                  class="default-scroll tw:text-gray-300! tw:text-[14px]! tw:text-center!"
                  color="#1d202e"
                />
              </div>

              <div class="tw:mt-2! tw:mr-1.5!">
                <v-tooltip
                  location="top"
                  :disabled="!editingStatusLock"
                >
                  <template #activator="{ props }">
                    <span v-bind="props" class="tw:inline-block">
                      <v-switch
                        v-model="form.isActive"
                        inset="material"
                        color="secondary"
                        hide-details
                        density="compact"
                        size="x-small"
                        :disabled="!!editingStatusLock"
                      >
                        <template #label>
                          <span class="tw:text-[14px]">فعال</span>
                        </template>
                      </v-switch>
                    </span>
                  </template>
                  <span class="tw:text-xs tw:p-2">{{
                    editingStatusLock?.message
                  }}</span>
                </v-tooltip>

                <div v-if="editingStatusLock" class="tw:mt-1!">
                  <AdvisoryChip :advisory="editingStatusLock" />
                </div>
              </div>

              <div class="tw:flex tw:items-center tw:gap-2 tw:mt-4!">
                <v-btn
                  block
                  :loading="handlerStore.loadingBtn"
                  :disabled="handlerStore.loadingBtn"
                  class="tw:bg-secondary-dark! tw:dark:bg-secondary-dark! tw:text-white! tw:rounded-md! tw:flex-1"
                  @click="onFormSubmit"
                >
                  <icon-check class="tw:text-[18px]" />
                  <span class="tw:mr-1!">{{
                    editingId ? "ذخیره" : "افزودن"
                  }}</span>
                </v-btn>
                <v-btn
                  v-if="editingId"
                  variant="outlined"
                  class="tw:rounded-md!"
                  @click="openCreateMode"
                >
                  انصراف
                </v-btn>
              </div>
            </v-form>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- ─── Delete Confirm Dialog ── -->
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
              <v-btn
                icon
                variant="plain"
                size="x-small"
                @click="deleteDialogOpen = false"
              >
                <icon-close class="tw:text-[18px] tw:text-white!" />
              </v-btn>
            </div>
            <div class="tw:text-[14px]! tw:text-white">حذف فصل</div>
            <div>
              <v-btn
                icon
                variant="plain"
                size="x-small"
                @click="deleteDialogOpen = false"
              >
                <icon-close class="tw:text-[18px] tw:text-white!" />
              </v-btn>
            </div>
          </div>
        </v-card-title>
        <v-card-text class="tw:text-[16px]! tw:text-center!">
          آیا از حذف «{{ deleteTarget?.name }}» مطمئن هستید؟
        </v-card-text>
        <v-card-actions class="tw:justify-end!">
          <v-btn
            variant="text"
            @click="deleteDialogOpen = false"
            class="tw:text-[12px]!"
          >
            انصراف
          </v-btn>
          <v-btn
            class="tw:bg-secondary-dark! tw:dark:bg-secondary-dark! tw:text-white! tw:rounded-md!"
            :loading="handlerStore.loadingBtn"
            :disabled="handlerStore.loadingBtn"
            @click="onDeleteConfirm"
          >
            <icon-trash class="tw:text-[18px]" />
            <span class="tw:mr-1! tw:text-[12px]! tw:px-2!">حذف</span>
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
import { useSeasonStore } from "~/store/season";
import { useHandlerStore } from "~/store/handler";
import { useDropdownStore } from "~/store/dropdown";

const seasonStore = useSeasonStore();
const handlerStore = useHandlerStore();
const dropdownStore = useDropdownStore();

const { hasPermission } = usePermission();

const { setPageTitle } = usePageTitle();
watchEffect(() => {
  setPageTitle("مدیریت فصل‌ها");
});

const editingId = ref<number | null>(null);
const showSideForm = computed(
  () =>
    hasPermission("seasons.create") ||
    (hasPermission("seasons.update") && editingId.value !== null),
);

const editingStatusLock = computed(() =>
  editingId.value ? seasonStore.seasonDetail?.statusLock ?? null : null,
);

// ─── Pagination ──
const page = ref<number>(1);
const pageSize = ref<number>(8);
const totalItems = computed(() => seasonStore.seasonListMeta?.total ?? 0);

// ─── Status Filter ──
const selectedStatus = ref<string | null>(null);

const onFilterChange = () => {
  page.value = 1;
  loadSeasons();
};

// ─── Data Loading ──
const loadSeasons = () => {
  if (!hasPermission("seasons.view")) return;
  const params: Record<string, any> = {
    page: page.value,
    pageSize: pageSize.value,
  };
  if (selectedStatus.value) params.status = selectedStatus.value;

  seasonStore.getSeasons(params);
};

// ─── Delete ──
const deleteDialogOpen = ref<boolean>(false);
const deleteTarget = ref<any>(null);

const confirmDelete = (item: any) => {
  if (item.deleteLock) return;
  deleteTarget.value = item;
  deleteDialogOpen.value = true;
};

const onDeleteConfirm = () => {
  if (!deleteTarget.value) return;
  seasonStore.deleteSeason(deleteTarget.value.id).then((ok) => {
    if (!ok) return;
    deleteDialogOpen.value = false;
    deleteTarget.value = null;
    loadSeasons();
  });
};

// ─── Create / Edit ──
const formRef = ref<any>(null);

const nameRules = [
  (v: string) =>
    (!!v && v.trim().length >= 2) || "نام فصل باید حداقل ۲ کاراکتر باشد",
];

const defaultForm = () => ({
  name: "",
  startDate: "",
  endDate: "",
  isActive: true,
});

const form = reactive(defaultForm());

const openCreateMode = () => {
  editingId.value = null;
  seasonStore.seasonDetail = null;
  Object.assign(form, defaultForm());
};

const loadingEditId = ref<number | null>(null);

const openEdit = (id: number) => {
  if (loadingEditId.value !== null || handlerStore.loadingBtn) return;
  loadingEditId.value = id;
  editingId.value = id;
  seasonStore
    .getSeasonById(id)
    .then(() => {
      if (seasonStore.seasonDetail) {
        form.name = seasonStore.seasonDetail.name || "";
        form.startDate = seasonStore.seasonDetail.startDate || "";
        form.endDate = seasonStore.seasonDetail.endDate || "";
        form.isActive = seasonStore.seasonDetail.isActive ?? true;
      }
    })
    .finally(() => {
      loadingEditId.value = null;
    });
};

const onFormSubmit = () => {
  const trimmedName = form.name.trim();
  if (!trimmedName || !form.startDate || !form.endDate) {
    handlerStore.setError("لطفا تمام فیلدهای الزامی را پر کنید.");
    return;
  }
  if (trimmedName.length < 2) {
    handlerStore.setError("نام فصل باید حداقل ۲ کاراکتر باشد.");
    return;
  }
  if (form.endDate < form.startDate) {
    handlerStore.setError("تاریخ پایان نمی‌تواند قبل از تاریخ شروع باشد.");
    return;
  }

  formRef.value!.validate().then(({ valid }: { valid: boolean }) => {
    if (!valid) return;

    const payload: any = {
      name: trimmedName,
      startDate: form.startDate,
      endDate: form.endDate,
      isActive: form.isActive,
    };

    if (editingId.value) {
      seasonStore.updateSeason(editingId.value, payload).then((ok) => {
        if (!ok) return;
        editingId.value = null;
        seasonStore.seasonDetail = null;
        Object.assign(form, defaultForm());
        loadSeasons();
      });
    } else {
      seasonStore.createSeason(payload).then((ok) => {
        if (!ok) return;
        Object.assign(form, defaultForm());
        loadSeasons();
      });
    }
  });
};

// ─── Init ──
onMounted(() => {
  if (!hasPermission("seasons.view")) return;
  if (dropdownStore.seasonStatuses.length === 0) {
    dropdownStore.getSeasonStatuses();
  }
  loadSeasons();
});
</script>
