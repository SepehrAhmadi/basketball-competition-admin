<template>
  <div dir="rtl">
    <v-row v-if="!hasPermission('age-categories.view')">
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
                <v-text-field
                  v-model="query"
                  variant="outlined"
                  density="compact"
                  hide-details
                  dir="rtl"
                  @update:model-value="onSearchChange"
                >
                  <template #label>
                    <span class="tw:text-[12px]">جستجو</span>
                  </template>
                  <template #prepend-inner>
                    <icon-magnify
                      class="tw:text-[18px] tw:text-color-lighter"
                    />
                  </template>
                </v-text-field>
              </v-col>
              <v-col cols="12" sm="2">
                <v-btn
                  v-if="hasPermission('age-categories.create')"
                  class="tw:bg-secondary-dark! tw:text-white! tw:rounded-md!"
                  @click="openCreateMode"
                >
                  <icon-plus class="tw:text-[20px]" />
                  <span class="tw:mr-1!">افزودن رده سنی</span>
                </v-btn>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>

        <!-- ── Card grid ── -->
        <div
          v-if="
            ageCategoryStore.loading &&
            ageCategoryStore.ageCategoryList.length === 0
          "
          class="tw:flex tw:justify-center tw:py-16"
        >
          <v-progress-circular indeterminate color="primary" />
        </div>

        <div
          v-else-if="ageCategoryStore.ageCategoryList.length === 0"
          class="tw:h-full! tw:flex tw:justify-center tw:items-center tw:gap-2 tw:py-16"
        >
          <icon-row-chart class="tw:text-color-lighter tw:text-[35px]" />
          <div class="tw:text-color-lighter tw:text-[14px]">
            اطلاعاتی یافت نشد
          </div>
        </div>

        <v-row v-else density="compact">
          <v-col
            v-for="item in ageCategoryStore.ageCategoryList"
            :key="item.id"
            cols="12"
            md="6"
          >
            <v-card
              rounded="lg"
              class="tw:relative! tw:px-4! tw:py-5! tw:h-full! tw:flex! tw:flex-col! tw:justify-start!"
            >
              <div class="tw:flex tw:items-center tw:justify-between tw:gap-2">
                <div class="tw:flex tw:items-center tw:gap-2 tw:min-w-0">
                  <div class="tw:text-[15px]! tw:font-bold! tw:truncate">
                    {{ item.name }}
                  </div>
                  <v-chip size="x-small" variant="tonal" color="primary">
                    {{ item.cutoffsCount ?? 0 }} محدوده سنی
                  </v-chip>
                </div>

                <div
                  class="tw:inline-flex tw:items-stretch tw:overflow-hidden tw:rounded-lg tw:border tw:border-gray-300 tw:dark:border-gray-600 tw:shrink-0"
                >
                  <v-tooltip
                    v-if="
                      hasPermission('age-categories.update') ||
                      hasPermission('age-categories.create')
                    "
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
                    <span class="tw:text-xs tw:p-2">{{
                      hasPermission("age-categories.update")
                        ? "ویرایش"
                        : "محدوده‌های سنی"
                    }}</span>
                  </v-tooltip>
                  <v-tooltip
                    v-if="hasPermission('age-categories.delete')"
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
            @update-options="loadAgeCategories"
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
              {{ editingId ? "ویرایش رده سنی" : "افزودن رده سنی" }}
            </div>
          </v-card-title>

          <v-card-text>
            <!-- Loading spinner while fetching for edit -->
            <div
              v-if="editingId && ageCategoryStore.loading"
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
                :disabled="!!editingId && !hasPermission('age-categories.update')"
                :rules="nameRules"
              >
                <template #label>
                  <span class="tw:text-[12px]">نام رده سنی</span>
                  <span
                    class="tw:text-red-900 tw:dark:text-red-400 tw:text-[10px]"
                  >
                    (الزامی)
                  </span>
                </template>
              </v-text-field>

              <div class="tw:flex tw:items-center tw:gap-2 tw:mt-4!">
                <v-btn
                  v-if="
                    !editingId
                      ? hasPermission('age-categories.create')
                      : hasPermission('age-categories.update')
                  "
                  :loading="handlerStore.loadingBtn"
                  :disabled="handlerStore.loadingBtn"
                  class="tw:bg-secondary-dark! tw:dark:bg-secondary-dark! tw:text-white! tw:rounded-md! tw:flex-1 tw:min-w-0!"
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
                  class="tw:rounded-md! tw:flex-1 tw:min-w-0!"
                  @click="openCreateMode"
                >
                  انصراف
                </v-btn>
              </div>
            </v-form>
          </v-card-text>
        </v-card>

        <!-- ── Cutoffs card ── -->
        <v-card v-if="editingId" class="tw:rounded-xl! tw:mt-4!">
          <v-card-title
            class="tw:flex! tw:items-center! tw:justify-between! tw:gap-1! tw:text-[14px]! tw:font-bold! tw:px-4! tw:mb-2!"
          >
            <div>محدوده‌های سنی</div>
            <v-btn
              v-if="hasPermission('age-categories.create')"
              size="small"
              variant="outlined"
              @click="addCutoffRow"
              class="tw:bg-secondary-dark! tw:dark:bg-secondary-dark! tw:text-white! tw:rounded-md!"
            >
              <icon-plus class="tw:text-[16px]" />
              <span class="tw:mr-1!">افزودن</span>
            </v-btn>
          </v-card-title>

          <v-card-text class="tw:px-4!">
            <div
              v-if="ageCategoryStore.cutoffLoading"
              class="tw:flex tw:justify-center tw:py-8"
            >
              <v-progress-circular indeterminate color="primary" />
            </div>
            <div
              v-else-if="cutoffRows.length === 0"
              class="tw:text-center tw:text-color-lighter tw:text-[13px] tw:py-4"
            >
              محدوده سنی ثبت نشده
            </div>
            <div v-else class="tw:flex tw:flex-col">
              <div
                v-for="(row, idx) in cutoffRows"
                :key="row.key"
                :class="
                  idx < cutoffRows.length - 1
                    ? 'tw:border-b tw:border-gray-200 tw:dark:border-white/10 tw:pb-3! tw:mb-3!'
                    : ''
                "
              >
                <div class="tw:grid tw:grid-cols-2 tw:gap-2">
                  <v-select
                    v-model="row.seasonId"
                    :items="dropdownStore.seasonsResult"
                    item-title="label"
                    item-value="value"
                    variant="outlined"
                    density="compact"
                    hide-details
                    dir="rtl"
                    no-data-text="موردی یافت نشد"
                    :disabled="!canEditRow(row)"
                  >
                    <template #label>
                      <span class="tw:text-[12px]">فصل</span>
                      <span
                        class="tw:text-red-900 tw:dark:text-red-400 tw:text-[10px]"
                      >
                        (الزامی)
                      </span>
                    </template>
                  </v-select>

                  <div class="tw:relative!">
                    <label
                      v-if="row.minBirthDate && !row.noAgeLimit"
                      :for="`minBirthDate-${row.key}`"
                      class="tw:text-[11px] tw:absolute! tw:bg-white! tw:dark:bg-primary-dark! tw:start-3 tw:-top-1.75 tw:z-10! tw:text-color-reverse"
                    >
                      <span class="tw:text-[12px]">حداقل تاریخ تولد</span>
                      <span
                        class="tw:text-red-900 tw:dark:text-red-400 tw:text-[10px]"
                      >
                        (الزامی)
                      </span>
                    </label>
                    <date-picker
                      v-model="row.minBirthDate"
                      :id="`minBirthDate-${row.key}`"
                      simple
                      :placeholder="
                        row.noAgeLimit
                          ? 'بدون محدودیت سنی'
                          : 'حداقل تاریخ تولد (الزامی)'
                      "
                      format="jYYYY/jMM/jDD"
                      display-format="jYYYY/jMM/jDD"
                      :disabled="!canEditRow(row) || row.noAgeLimit"
                      class="default-scroll tw:text-gray-300! tw:text-[14px]! tw:text-center!"
                      color="#1d202e"
                    />
                  </div>
                </div>

                <div class="tw:mt-1! tw:mr-1!">
                  <v-switch
                    v-model="row.noAgeLimit"
                    inset="material"
                    color="secondary"
                    hide-details
                    density="compact"
                    size="x-small"
                    :disabled="!canEditRow(row)"
                    @update:model-value="onNoAgeLimitChange(row)"
                  >
                    <template #label>
                      <span class="tw:text-[14px]">بدون محدودیت سنی</span>
                    </template>
                  </v-switch>
                </div>

                <div v-if="row.lock" class="tw:mt-1!">
                  <AdvisoryChip :advisory="row.lock" />
                </div>

                <div class="tw:flex tw:items-center tw:justify-end tw:gap-2 tw:mt-1!">
                  <v-btn
                    v-if="canEditRow(row)"
                    size="x-small"
                    variant="outlined"
                    :loading="row.saving"
                    :disabled="row.saving || !!row.lock"
                    @click="onCutoffSubmit(row)"
                  >
                    <icon-check class="tw:text-[16px]" />
                    <span class="tw:mr-1!">{{
                      row.id === null ? "ثبت" : "ویرایش"
                    }}</span>
                  </v-btn>
                  <v-tooltip
                    v-if="
                      row.id === null || hasPermission('age-categories.delete')
                    "
                    location="top"
                    :disabled="!row.lock"
                  >
                    <template #activator="{ props }">
                      <span v-bind="props">
                        <v-btn
                          size="x-small"
                          variant="outlined"
                          :disabled="row.saving || !!row.lock"
                          @click="onCutoffDelete(row)"
                        >
                          <icon-trash class="tw:text-[16px]" />
                          <span class="tw:mr-1!">حذف</span>
                        </v-btn>
                      </span>
                    </template>
                    <span class="tw:text-xs tw:p-2">{{
                      row.lock?.message
                    }}</span>
                  </v-tooltip>
                </div>
              </div>
            </div>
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
            <div class="tw:text-[14px]! tw:text-white">حذف رده سنی</div>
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

    <!-- ─── Cutoff Delete Confirm Dialog ── -->
    <v-dialog
      v-model="cutoffDeleteDialogOpen"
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
              <v-btn icon variant="plain" size="x-small">
                <icon-close class="tw:text-[18px] tw:text-white!" />
              </v-btn>
            </div>
            <div class="tw:text-[14px]! tw:text-white">حذف محدوده سنی</div>
            <div>
              <v-btn
                icon
                variant="plain"
                size="x-small"
                @click="cutoffDeleteDialogOpen = false"
              >
                <icon-close class="tw:text-[18px] tw:text-white!" />
              </v-btn>
            </div>
          </div>
        </v-card-title>
        <v-card-text class="tw:text-[16px]! tw:text-center!">
          آیا از حذف این محدوده سنی مطمئن هستید؟
        </v-card-text>
        <v-card-actions class="tw:justify-end!">
          <v-btn
            variant="text"
            @click="cutoffDeleteDialogOpen = false"
            class="tw:text-[12px]!"
          >
            انصراف
          </v-btn>
          <v-btn
            class="tw:bg-secondary-dark! tw:dark:bg-secondary-dark! tw:text-white! tw:rounded-md!"
            :loading="handlerStore.loadingBtn"
            :disabled="handlerStore.loadingBtn"
            @click="onCutoffDeleteConfirm"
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
import { useAgeCategoryStore } from "~/store/ageCategory";
import { useHandlerStore } from "~/store/handler";
import { useDropdownStore } from "~/store/dropdown";

interface CutoffRow {
  key: string;
  id: number | null;
  seasonId: number | string | null;
  minBirthDate: string;
  noAgeLimit: boolean;
  lock?: any;
  saving?: boolean;
}

const ageCategoryStore = useAgeCategoryStore();
const handlerStore = useHandlerStore();
const dropdownStore = useDropdownStore();

// ─── Permissions ──
const { hasPermission } = usePermission();

const editingId = ref<number | null>(null);
const showSideForm = computed(
  () =>
    hasPermission("age-categories.create") ||
    (hasPermission("age-categories.update") && editingId.value !== null),
);

const nameRules = [
  (v: string) =>
    (!!v && v.trim().length >= 2 && v.trim().length <= 100) ||
    "نام رده سنی باید بین ۲ تا ۱۰۰ کاراکتر باشد",
];

const { setPageTitle } = usePageTitle();
watchEffect(() => {
  setPageTitle("مدیریت رده‌های سنی");
});

// ─── Pagination ──
const page = ref<number>(1);
const pageSize = ref<number>(10);
const totalItems = computed(
  () => ageCategoryStore.ageCategoryListMeta?.total ?? 0,
);

// ─── Search ──
const query = ref<string>("");
let searchTimeout: ReturnType<typeof setTimeout> | null = null;

const onSearchChange = () => {
  if (searchTimeout) clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    page.value = 1;
    loadAgeCategories();
  }, 300);
};

// ─── Data Loading ──
const loadAgeCategories = () => {
  const params: any = {
    page: page.value,
    pageSize: pageSize.value,
  };
  if (query.value) params.search = query.value;

  ageCategoryStore.getAgeCategories(params);
};

// ─── Delete ──
const deleteDialogOpen = ref<boolean>(false);
const deleteTarget = ref<any>(null);

const confirmDelete = (item: any) => {
  deleteTarget.value = item;
  deleteDialogOpen.value = true;
};

const onDeleteConfirm = () => {
  if (!deleteTarget.value) return;
  ageCategoryStore.deleteAgeCategory(deleteTarget.value.id).then((ok) => {
    if (!ok) return;
    deleteDialogOpen.value = false;
    deleteTarget.value = null;
    loadAgeCategories();
  });
};

// ─── Create / Edit ──
const formRef = ref<any>(null);

const defaultForm = () => ({
  name: "",
});

const form = reactive(defaultForm());

// ─── Cutoffs ──
const cutoffRows = ref<CutoffRow[]>([]);
const cutoffDeleteDialogOpen = ref<boolean>(false);
const cutoffDeleteTarget = ref<CutoffRow | null>(null);

const newRowKey = () =>
  globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;

const loadCutoffs = async (categoryId: number) => {
  const items = await ageCategoryStore.getCutoffs({
    ageCategoryId: categoryId,
    page: 1,
    pageSize: 100,
  });
  // Ignore stale responses if the user switched category meanwhile.
  if (editingId.value !== categoryId) return;
  cutoffRows.value = (items ?? []).map((c: any) => ({
    key: newRowKey(),
    id: c.id,
    seasonId: c.seasonId,
    minBirthDate: c.minBirthDate ?? "",
    noAgeLimit: c.minBirthDate === null || c.minBirthDate === undefined,
    lock: c.lock ?? null,
  }));
};

const canEditRow = (row: CutoffRow) =>
  !row.lock &&
  hasPermission(
    row.id === null ? "age-categories.create" : "age-categories.update",
  );

const addCutoffRow = () => {
  cutoffRows.value.push({
    key: newRowKey(),
    id: null,
    seasonId: null,
    minBirthDate: "",
    noAgeLimit: false,
  });
};

const onNoAgeLimitChange = (row: CutoffRow) => {
  if (row.noAgeLimit) {
    row.minBirthDate = "";
  }
};

const onCutoffSubmit = async (row: CutoffRow) => {
  if (!editingId.value) return;
  if (row.seasonId === null || row.seasonId === "") {
    handlerStore.setError("لطفا فصل را انتخاب کنید.");
    return;
  }
  if (
    !row.noAgeLimit &&
    !/^\d{4}\/\d{1,2}\/\d{1,2}$/.test(row.minBirthDate || "")
  ) {
    handlerStore.setError(
      "لطفا تاریخ تولد معتبر را وارد کنید یا گزینه «بدون محدودیت سنی» را فعال کنید.",
    );
    return;
  }

  const nextMinBirthDate = row.noAgeLimit ? null : row.minBirthDate;

  row.saving = true;
  try {
    if (row.id === null) {
      const created = await ageCategoryStore.createCutoff({
        ageCategoryId: editingId.value,
        seasonId: row.seasonId,
        minBirthDate: nextMinBirthDate,
      });
      if (created) {
        row.id = created.id;
        loadAgeCategories();
      }
    } else {
      const updated = await ageCategoryStore.updateCutoff(row.id, {
        seasonId: row.seasonId,
        minBirthDate: nextMinBirthDate,
      });
      if (!updated && editingId.value) {
        await loadCutoffs(editingId.value);
      }
    }
  } finally {
    row.saving = false;
  }
};

const onCutoffDelete = (row: CutoffRow) => {
  if (row.lock) return;
  if (row.id === null) {
    cutoffRows.value = cutoffRows.value.filter((r) => r.key !== row.key);
    return;
  }
  cutoffDeleteTarget.value = row;
  cutoffDeleteDialogOpen.value = true;
};

const onCutoffDeleteConfirm = async () => {
  const target = cutoffDeleteTarget.value;
  if (!target || target.id === null) return;
  const ok = await ageCategoryStore.deleteCutoff(target.id);
  if (!ok) return;
  cutoffRows.value = cutoffRows.value.filter((r) => r.key !== target.key);
  cutoffDeleteDialogOpen.value = false;
  cutoffDeleteTarget.value = null;
  loadAgeCategories();
};

const openCreateMode = () => {
  editingId.value = null;
  cutoffRows.value = [];
  Object.assign(form, defaultForm());
};

const loadingEditId = ref<number | null>(null);

const openEdit = (id: number) => {
  if (loadingEditId.value !== null || handlerStore.loadingBtn) return;
  loadingEditId.value = id;
  editingId.value = id;
  cutoffRows.value = [];
  Promise.all([
    ageCategoryStore.getAgeCategoryById(id).then(() => {
      if (ageCategoryStore.ageCategoryDetail) {
        form.name = ageCategoryStore.ageCategoryDetail.name || "";
      }
    }),
    loadCutoffs(id),
  ]).finally(() => {
    loadingEditId.value = null;
  });
};

const onFormSubmit = () => {
  const trimmedName = form.name.trim();
  if (trimmedName.length < 2 || trimmedName.length > 100) {
    handlerStore.setError("نام رده سنی باید بین ۲ تا ۱۰۰ کاراکتر باشد.");
    return;
  }

  formRef.value!.validate().then(({ valid }: { valid: boolean }) => {
    if (!valid) return;

    const payload: any = {
      name: trimmedName,
    };

    if (editingId.value) {
      ageCategoryStore.updateAgeCategory(editingId.value, payload).then((updated) => {
        if (!updated) return;
        editingId.value = null;
        cutoffRows.value = [];
        Object.assign(form, defaultForm());
        loadAgeCategories();
      });
    } else {
      ageCategoryStore.createAgeCategory(payload).then((created: any) => {
        if (!created) return;
        editingId.value = created.id;
        cutoffRows.value = [];
        loadAgeCategories();
      });
    }
  });
};

// ─── Init ──
onMounted(() => {
  if (!hasPermission("age-categories.view")) return;
  loadAgeCategories();
  if (dropdownStore.seasonsResult.length === 0) {
    dropdownStore.getSeasons({ page: 1, pageSize: 100 });
  }
});
</script>
