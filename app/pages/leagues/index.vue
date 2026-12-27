<template>
  <div dir="rtl">
    <v-row v-if="!hasPermission('leagues.view')">
      <v-col cols="12">
        <v-card class="tw:rounded-xl!">
          <v-card-text class="tw:flex tw:flex-col tw:items-center tw:justify-center tw:gap-2 tw:py-16!">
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
            <v-row density="comfortable" class="align-center">
              <v-col cols="12" sm="4" md="4" lg="12" xl="6">
                <v-text-field
                  v-model="query"
                  variant="outlined"
                  density="compact"
                  hide-details
                  dir="rtl"
                  @update:model-value="onSearchChange"
                >
                  <template #label>
                    <span class="tw:text-[12px]">جستجوی نام لیگ</span>
                  </template>
                  <template #prepend-inner>
                    <icon-magnify
                      class="tw:text-[18px] tw:text-color-lighter"
                    />
                  </template>
                </v-text-field>
              </v-col>

              <v-col cols="6" sm="2" lg="3" xl="3">
                <v-autocomplete
                  v-model="selectedStatus"
                  :items="leagueStatusItems"
                  item-title="label"
                  item-value="value"
                  variant="outlined"
                  density="compact"
                  hide-details
                  dir="rtl"
                  clearable
                  no-data-text="موردی یافت نشد"
                  @update:model-value="onFilterChange"
                >
                  <template #label>
                    <span class="tw:text-[12px]">وضعیت</span>
                  </template>
                </v-autocomplete>
              </v-col>

              <v-col cols="6" sm="2" lg="3" xl="3">
                <v-autocomplete
                  v-model="selectedSeasonId"
                  :items="dropdownStore.seasonsResult"
                  item-title="label"
                  item-value="value"
                  variant="outlined"
                  density="compact"
                  hide-details
                  dir="rtl"
                  clearable
                  no-data-text="موردی یافت نشد"
                  @update:model-value="onFilterChange"
                >
                  <template #label>
                    <span class="tw:text-[12px]">فصل</span>
                  </template>
                </v-autocomplete>
              </v-col>

              <v-col cols="6" sm="2" lg="3" xl="3">
                <v-autocomplete
                  v-model="selectedSeriesId"
                  :items="leagueSeriesFilterItems"
                  item-title="label"
                  item-value="value"
                  variant="outlined"
                  density="compact"
                  hide-details
                  dir="rtl"
                  clearable
                  no-data-text="موردی یافت نشد"
                  @update:model-value="onFilterChange"
                >
                  <template #label>
                    <span class="tw:text-[12px]">لیگ (سری)</span>
                  </template>
                </v-autocomplete>
              </v-col>

              <v-col cols="12" sm="3" md="2" lg="3" xl="3">
                <v-autocomplete
                  v-model="selectedAgeCategoryId"
                  :items="dropdownStore.ageCategoriesResult"
                  item-title="label"
                  item-value="value"
                  variant="outlined"
                  density="compact"
                  hide-details
                  dir="rtl"
                  clearable
                  no-data-text="موردی یافت نشد"
                  @update:model-value="onFilterChange"
                >
                  <template #label>
                    <span class="tw:text-[12px]">رده سنی</span>
                  </template>
                </v-autocomplete>
              </v-col>

              <v-col cols="12" sm="2" lg="" xl="2">
                <v-btn
                  v-if="hasPermission('leagues.create')"
                  class="tw:bg-secondary-dark! tw:text-white! tw:rounded-md!"
                  @click="openCreateMode"
                  block
                >
                  <icon-plus class="tw:text-[20px]" />
                  <span class="tw:mr-1!">افزودن دوره</span>
                </v-btn>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
        <!-- ── Card grid ── -->
        <div
          v-if="leagueStore.loading && leagueStore.leagueList.length === 0"
          class="tw:flex tw:justify-center tw:py-16"
        >
          <v-progress-circular indeterminate color="primary" />
        </div>

        <div
          v-else-if="leagueStore.leagueList.length === 0"
          class="tw:h-full! tw:flex tw:justify-center tw:items-center tw:gap-2 tw:py-16"
        >
          <icon-row-chart class="tw:text-color-lighter tw:text-[35px]" />
          <div class="tw:text-color-lighter tw:text-[14px]">
            اطلاعاتی یافت نشد
          </div>
        </div>

        <v-row v-else density="compact">
          <v-col
            v-for="item in leagueStore.leagueList"
            :key="item.id"
            cols="12"
            :lg="showSideForm ? 12 : 6"
            xl="6"
          >
            <v-card
              rounded="lg"
              class="tw:relative! tw:p-4! tw:h-full! tw:flex! tw:flex-col! tw:justify-between!"
            >
              <!-- ── 1. Header ── -->
              <div class="tw:flex tw:items-center tw:gap-3">
                <v-avatar
                  size="42"
                  class="tw:bg-gray-100! tw:dark:bg-white/10! tw:shrink-0!"
                >
                  <v-img
                    v-if="item.series?.logoUrl"
                    :src="item.series.logoUrl"
                    alt="لوگوی لیگ"
                    cover
                  />
                  <icon-cup v-else class="tw:text-[18px] tw:text-color-lighter" />
                </v-avatar>

                <div class="tw:flex-1 tw:min-w-0">
                  <div class="tw:flex tw:items-center tw:justify-between tw:gap-2">
                    <div
                      class="tw:text-[14px]! tw:font-bold! tw:text-secondary-dark tw:dark:text-white tw:truncate"
                    >
                      {{ item.series?.name ?? "—" }}
                    </div>
                    <v-chip
                      size="x-small"
                      variant="tonal"
                      :color="leagueStatusColor(item.status)"
                      class="tw:shrink-0!"
                    >
                      {{ leagueStatusLabel(item.status, leagueStatusItems) }}
                    </v-chip>
                  </div>

                  <div
                    class="tw:flex tw:items-center tw:gap-1.5 tw:mt-1! tw:text-[12px]! tw:text-gray-500 tw:dark:text-gray-400 tw:truncate"
                  >
                    <span class="tw:truncate">{{ item.season?.name ?? "—" }}</span>
                    <span class="tw:opacity-50">•</span>
                    <span class="tw:truncate">{{ item.ageCategory?.name ?? "—" }}</span>
                  </div>
                </div>
              </div>

              <!-- ── 2. Key Info Strip ── -->
              <div
                class="tw:grid tw:grid-cols-2 tw:sm:grid-cols-[0.75fr_1.55fr_0.9fr_0.8fr] tw:gap-x-3 tw:gap-y-2 tw:rounded-lg tw:bg-gray-50 tw:dark:bg-white/5 tw:px-3! tw:py-2.5! tw:mt-3!"
              >
                <div class="tw:min-w-0">
                  <div class="tw:text-[11px] tw:text-gray-500 tw:dark:text-gray-400">
                    تیم‌ها
                  </div>
                  <v-tooltip location="top" :disabled="!item.isFull">
                    <template #activator="{ props }">
                      <div
                        v-bind="props"
                        class="tw:text-[12.5px] tw:font-medium tw:mt-0.5! tw:truncate"
                        :class="
                          item.isFull
                            ? 'tw:text-red-600 tw:dark:text-red-400'
                            : 'tw:text-gray-800 tw:dark:text-gray-100'
                        "
                      >
                        {{
                          item.maxTeams
                            ? `${item.teamsCount ?? 0} از ${item.maxTeams}`
                            : `${item.teamsCount ?? 0} تیم`
                        }}
                      </div>
                    </template>
                    <span class="tw:text-xs tw:p-2">تکمیل ظرفیت</span>
                  </v-tooltip>
                </div>

                <div class="tw:min-w-0">
                  <div class="tw:text-[11px] tw:text-gray-500 tw:dark:text-gray-400">
                    بازه برگزاری
                  </div>
                  <div
                    class="tw:text-[12px] tw:font-medium tw:text-gray-800 tw:dark:text-gray-100 tw:mt-0.5! tw:truncate"
                  >
                    {{ dateRangeText(item) }}
                  </div>
                </div>

                <div class="tw:min-w-0">
                  <div class="tw:text-[11px] tw:text-gray-500 tw:dark:text-gray-400">
                    مهلت ترکیب
                  </div>
                  <div
                    class="tw:text-[12px] tw:font-medium tw:text-gray-800 tw:dark:text-gray-100 tw:mt-0.5! tw:truncate"
                  >
                    {{ item.rosterDeadline ?? "—" }}
                  </div>
                </div>

                <div class="tw:min-w-0">
                  <div class="tw:text-[11px] tw:text-gray-500 tw:dark:text-gray-400">
                    ساختار
                  </div>
                  <div
                    class="tw:text-[12px] tw:font-medium tw:text-gray-800 tw:dark:text-gray-100 tw:mt-0.5! tw:truncate"
                  >
                    {{ item.format ? formatLabel(item.format) : "—" }}
                  </div>
                </div>
              </div>

              <!-- ── 3. Actions Footer ── -->
              <div
                class="tw:flex tw:items-center tw:justify-between tw:gap-2 tw:flex-wrap tw:mt-3! tw:pt-3! tw:border-t tw:border-gray-100 tw:dark:border-white/10"
              >
                <!-- Primary operational actions -->
                <div class="tw:flex tw:items-center tw:gap-1.5 tw:flex-wrap">
                  <v-btn
                    v-if="hasPermission('league-teams.view')"
                    size="small"
                    variant="tonal"
                    density="comfortable"
                    class="tw:rounded-md! tw:px-2.5! tw:text-[12px]!"
                    @click="navigateTo(`/leagues/${item.id}/teams`)"
                  >
                    <icon-users class="tw:text-[15px] tw:ml-1!" />
                    <span>تیم‌ها</span>
                  </v-btn>

                  <v-btn
                    v-if="hasPermission('competition.view')"
                    size="small"
                    variant="tonal"
                    density="comfortable"
                    class="tw:rounded-md! tw:px-2.5! tw:text-[12px]!"
                    @click="navigateTo(`/competition?leagueId=${item.id}`)"
                  >
                    <icon-cup class="tw:text-[15px] tw:ml-1!" />
                    <span>مسابقات</span>
                  </v-btn>

                  <v-tooltip
                    v-if="hasPermission('league-registrations.view')"
                    location="top"
                    :disabled="item.registrationMode !== 'APPROVAL_REQUIRED'"
                  >
                    <template #activator="{ props }">
                      <v-btn
                        v-bind="props"
                        size="small"
                        variant="tonal"
                        density="comfortable"
                        class="tw:roundedmd! tw:px-2.5! tw:text-[12px]!"
                        @click="
                          navigateTo(
                            `/registration-requests?editionId=${item.id}&seriesId=${item.series?.id ?? ''}&seasonId=${item.season?.id ?? ''}&status=PENDING`,
                          )
                        "
                      >
                        <icon-clipboard class="tw:text-[15px] tw:ml-1!" />
                        <span>درخواست‌ها</span>
                        <span
                          v-if="(item.pendingRequestsCount ?? 0) > 0"
                          class="tw:mr-1.5! tw:px-1.5! tw:py-0.5! tw:rounded-full tw:bg-red-500 tw:text-white tw:text-[10px] tw:font-bold tw:leading-none"
                        >
                          {{ item.pendingRequestsCount }}
                        </span>
                        <span
                          v-else-if="item.registrationMode === 'APPROVAL_REQUIRED'"
                          class="tw:mr-1.5! tw:w-1.5 tw:h-1.5 tw:rounded-full tw:bg-amber-500"
                        />
                      </v-btn>
                    </template>
                    <span class="tw:text-xs tw:p-2">ثبت‌نام نیازمند تایید</span>
                  </v-tooltip>
                </div>

                <!-- Secondary / management actions -->
                <div class="tw:flex tw:items-center tw:gap-1 tw:mr-auto!">
                  <v-menu
                    v-if="hasExtraDetails(item)"
                    location="top end"
                    open-on-hover
                    :close-on-content-click="false"
                  >
                    <template #activator="{ props }">
                      <v-btn
                        v-bind="props"
                        icon
                        size="small"
                        variant="text"
                        density="comfortable"
                        aria-label="اطلاعات بیشتر"
                        class="tw:text-gray-500! tw:dark:text-gray-400!"
                      >
                        <icon-info-circle class="tw:text-[17px]" />
                      </v-btn>
                    </template>
                    <v-card
                      dir="rtl"
                      class="tw:rounded-xl! tw:p-3! tw:min-w-[230px] tw:max-w-[300px]"
                    >
                      <div class="tw:flex tw:flex-col tw:gap-2 tw:text-[12px]">
                        <div
                          v-if="item.minBirthDate !== undefined"
                          class="tw:flex tw:items-center tw:justify-between tw:gap-3"
                        >
                          <span class="tw:text-gray-500 tw:dark:text-gray-400">
                            {{ item.minBirthDate ? "حداقل تاریخ تولد:" : "محدودیت سنی:" }}
                          </span>
                          <span class="tw:font-medium">
                            {{ item.minBirthDate ?? "بدون محدودیت سنی" }}
                          </span>
                        </div>

                        <div
                          v-if="playerLimitText(item)"
                          class="tw:flex tw:items-center tw:justify-between tw:gap-3"
                        >
                          <span class="tw:text-gray-500 tw:dark:text-gray-400">
                            تعداد بازیکن:
                          </span>
                          <span class="tw:font-medium">{{ playerLimitText(item) }}</span>
                        </div>

                        <div
                          v-if="item.registrationMode === 'APPROVAL_REQUIRED'"
                          class="tw:flex tw:items-center tw:justify-between tw:gap-3"
                        >
                          <span class="tw:text-gray-500 tw:dark:text-gray-400">
                            نحوه ثبت‌نام:
                          </span>
                          <span class="tw:font-medium tw:text-amber-600 tw:dark:text-amber-400">
                            نیازمند تایید
                          </span>
                        </div>

                        <div
                          v-if="item.isFull"
                          class="tw:flex tw:items-center tw:justify-between tw:gap-3"
                        >
                          <span class="tw:text-gray-500 tw:dark:text-gray-400">
                            ظرفیت:
                          </span>
                          <span class="tw:font-medium tw:text-red-600 tw:dark:text-red-400">
                            تکمیل شده
                          </span>
                        </div>

                        <div
                          v-if="item.description"
                          class="tw:pt-2! tw:border-t tw:border-gray-100 tw:dark:border-white/10"
                        >
                          <div class="tw:text-gray-500 tw:dark:text-gray-400 tw:mb-1!">
                            توضیحات:
                          </div>
                          <div class="tw:leading-relaxed tw:text-gray-700 tw:dark:text-gray-200">
                            {{ item.description }}
                          </div>
                        </div>
                      </div>
                    </v-card>
                  </v-menu>

                  <v-btn
                    v-if="hasPermission('leagues.update') || hasPermission('leagues.view')"
                    size="small"
                    variant="text"
                    density="comfortable"
                    class="tw:rounded-lg! tw:px-2! tw:text-[12px]!"
                    :loading="loadingEditId === item.id"
                    :disabled="loadingEditId !== null || handlerStore.loadingBtn"
                    @click="openEdit(item.id)"
                  >
                    <icon-edit-box
                      v-if="hasPermission('leagues.update')"
                      class="tw:text-[15px] tw:ml-1!"
                    />
                    <icon-view v-else class="tw:text-[15px] tw:ml-1!" />
                    <span>{{ hasPermission("leagues.update") ? "ویرایش" : "مشاهده" }}</span>
                  </v-btn>

                  <v-menu
                    v-if="hasPermission('leagues.update') || hasPermission('leagues.delete')"
                    location="bottom end"
                  >
                    <template #activator="{ props }">
                      <v-btn
                        v-bind="props"
                        icon
                        size="small"
                        variant="text"
                        density="comfortable"
                        aria-label="عملیات بیشتر"
                        :loading="loadingStatusId === item.id"
                        :disabled="loadingStatusId !== null || handlerStore.loadingBtn"
                      >
                        <icon-more-vertical class="tw:text-[17px]" />
                      </v-btn>
                    </template>
                    <v-list
                      dir="rtl"
                      density="compact"
                      class="tw:rounded-lg! tw:py-1! tw:min-w-[160px]"
                    >
                      <v-list-item
                        v-if="hasPermission('leagues.update')"
                        @click="openStatusDialog(item)"
                      >
                        <template #prepend>
                          <icon-refresh class="tw:text-[16px] tw:ml-2!" />
                        </template>
                        <v-list-item-title class="tw:text-[12.5px]!">
                          تغییر وضعیت
                        </v-list-item-title>
                      </v-list-item>

                      <v-tooltip
                        v-if="hasPermission('leagues.delete')"
                        location="start"
                        :disabled="!item.deleteLock"
                      >
                        <template #activator="{ props }">
                          <div v-bind="props">
                            <v-list-item
                              :disabled="!!item.deleteLock"
                              @click="confirmDelete(item)"
                            >
                              <template #prepend>
                                <icon-trash
                                  class="tw:text-[16px] tw:ml-2! tw:text-red-600 tw:dark:text-red-400"
                                />
                              </template>
                              <v-list-item-title
                                class="tw:text-[12.5px]! tw:text-red-600! tw:dark:text-red-400!"
                              >
                                حذف
                              </v-list-item-title>
                            </v-list-item>
                          </div>
                        </template>
                        <span class="tw:text-xs tw:p-2">{{ item.deleteLock?.message }}</span>
                      </v-tooltip>
                    </v-list>
                  </v-menu>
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
                  @update-options="onPaginationUpdate"
          />
        </v-card>
      </v-col>
      <!-- ── Form side (4 cols) ── -->
      <v-col
        cols="12"
        md="4"
        v-if="showSideForm"
      >
        <v-card class="tw:rounded-xl!">
          <v-card-title
            dir="rtl"
            class="tw:flex! tw:items-center! tw:gap-3! tw:flex-wrap! tw:text-[14px]! tw:font-bold! tw:mb-2!"
          >
            <div class="tw:flex tw:items-center tw:gap-1">
              <icon-plus v-if="!editingId" class="tw:text-[20px]" />
              <icon-edit-box v-else-if="hasPermission('leagues.update')" class="tw:text-[20px]" />
              <icon-view v-else class="tw:text-[20px]" />
              <span>{{
                !editingId
                  ? "افزودن دوره"
                  : hasPermission("leagues.update")
                    ? "ویرایش دوره"
                    : "مشاهده دوره"
              }}</span>
            </div>

            <v-btn-toggle
              v-if="editingId"
              v-model="activeSideTab"
              mandatory
              divided
              density="compact"
              variant="outlined"
              class="tw:mr-auto!"
              @update:model-value="onSideTabChange"
            >
              <v-btn value="league" size="small" class="tw:text-[12px]!">
                اطلاعات دوره
              </v-btn>
              <v-btn value="format" size="small" class="tw:text-[12px]!">
                ساختار مسابقات
              </v-btn>
            </v-btn-toggle>
          </v-card-title>

          <v-card-text>
            <template v-if="activeSideTab === 'league'">
            <!-- Loading spinner while fetching for edit -->
            <div
              v-if="editingId && leagueStore.loading"
              class="tw:flex tw:justify-center tw:py-8"
            >
              <v-progress-circular indeterminate color="primary" />
            </div>

            <v-form v-else ref="formRef">
              <v-alert
                v-if="editingId"
                type="info"
                variant="tonal"
                density="compact"
                class="tw:text-[11px]! tw:mb-4!"
              >
                اطلاعات پایه‌ی دوره پس از ثبت قابل تغییر نیستند و فقط برای مشاهده نمایش داده می‌شوند.
              </v-alert>
              <v-alert
                v-else
                type="info"
                variant="tonal"
                density="compact"
                class="tw:text-[11px]! tw:mb-4!"
              >
                در صورت تعیین مهلت ثبت ترکیب معتبر (امروز یا آینده)، وضعیت دوره خودکار «در حال ثبت‌نام» می‌شود؛ در غیر این صورت «غیرفعال» ثبت خواهد شد.
              </v-alert>
              <v-text-field
                v-if="editingId"
                :model-value="leagueStore.leagueDetail?.ageCategory?.name ?? '—'"
                label="رده سنی"
                variant="outlined"
                density="compact"
                hide-details
                dir="rtl"
                readonly
                class="tw:mt-4!"
              />
              <v-select
                v-else
                v-model="form.ageCategoryId"
                :items="dropdownStore.ageCategoriesResult"
                item-title="label"
                item-value="value"
                variant="outlined"
                density="compact"
                hide-details
                dir="rtl"
                class="tw:mt-4!"
                no-data-text="موردی یافت نشد"
                @update:model-value="onCategoryChange"
              >
                <template #label>
                  <span class="tw:text-[12px]">رده سنی</span>
                  <span class="tw:text-red-900 tw:dark:text-red-400 tw:text-[10px]"> (الزامی)</span>
                </template>
              </v-select>
              <v-text-field
                v-if="editingId"
                :model-value="leagueStore.leagueDetail?.series?.name ?? '—'"
                label="لیگ (سری)"
                variant="outlined"
                density="compact"
                hide-details
                dir="rtl"
                readonly
                class="tw:mt-4!"
              />
              <v-select
                v-else
                v-model="form.seriesId"
                :items="dropdownStore.leagueSeriesResult"
                item-title="label"
                item-value="value"
                variant="outlined"
                density="compact"
                hide-details
                dir="rtl"
                class="tw:mt-4!"
                :disabled="!form.ageCategoryId"
                no-data-text="موردی یافت نشد"
                @update:menu="onSeriesMenuOpen"
              >
                <template #label>
                  <span class="tw:text-[12px]">لیگ (سری)</span>
                  <span class="tw:text-red-900 tw:dark:text-red-400 tw:text-[10px]"> (الزامی)</span>
                </template>
              </v-select>
              <v-text-field
                v-if="editingId"
                :model-value="leagueStore.leagueDetail?.season?.name ?? '—'"
                label="فصل"
                variant="outlined"
                density="compact"
                hide-details
                dir="rtl"
                readonly
                class="tw:mt-4!"
              />
              <v-select
                v-else
                v-model="form.seasonId"
                :items="dropdownStore.seasonsResult"
                item-title="label"
                item-value="value"
                variant="outlined"
                density="compact"
                hide-details
                dir="rtl"
                class="tw:mt-4!"
                no-data-text="موردی یافت نشد"
                @update:model-value="loadCutoffPreview"
              >
                <template #label>
                  <span class="tw:text-[12px]">فصل</span>
                  <span class="tw:text-red-900 tw:dark:text-red-400 tw:text-[10px]"> (الزامی)</span>
                </template>
              </v-select>
                <v-alert v-if="!editingId && cutoffPreview" type="info" variant="tonal" density="compact" class="tw:mt-4! tw:text-[11px]!">
                  {{
                    cutoffPreview.minBirthDate
                      ? `حداقل تاریخ تولد برای این رده و فصل: ${cutoffPreview.minBirthDate}`
                      : "محدودیت سنی برای این رده و فصل: بدون محدودیت سنی"
                  }}
                </v-alert>
                <v-alert v-else-if="!editingId && showCutoffMissing" type="warning" variant="tonal" density="compact" class="tw:mt-4! tw:text-[11px]!">
                  <div>برای این رده سنی و فصل، حدنصاب سنی تعریف نشده است.</div>
                </v-alert>
              <v-text-field
                v-if="editingId"
                :model-value="leagueStore.leagueDetail?.minBirthDate ?? 'بدون محدودیت سنی'"
                :label="leagueStore.leagueDetail?.minBirthDate ? 'حداقل تاریخ تولد' : 'محدودیت سنی'"
                variant="outlined"
                density="compact"
                hide-details
                dir="rtl"
                readonly
                class="tw:mt-4! tw:[&_.v-field__input]:text-center! tw:[&_.v-field__input]:mr-9!"
              />

              <div class="tw:relative! tw:mt-4!">
                <label
                  v-if="form.startDate"
                  for="startDate"
                  class="tw:text-[11px] tw:absolute! tw:bg-white! tw:dark:bg-primary-dark! tw:start-3 tw:-top-1.75 tw:z-10! tw:text-color-reverse"
                >
                  <span class="tw:text-[12px]">تاریخ شروع</span>
                </label>
                <date-picker
                  v-model="form.startDate"
                  id="startDate"
                  simple
                  placeholder="تاریخ شروع"
                  format="jYYYY/jMM/jDD"
                  display-format="jYYYY/jMM/jDD"
                  class="default-scroll tw:text-gray-300! tw:text-[14px]! tw:text-center!"
                  color="#1d202e"
                  clearable
                />
              </div>

              <div class="tw:relative! tw:mt-4!">
                <label
                  v-if="form.endDate"
                  for="endDate"
                  class="tw:text-[11px] tw:absolute! tw:bg-white! tw:dark:bg-primary-dark! tw:start-3 tw:-top-1.75 tw:z-10! tw:text-color-reverse"
                >
                  <span class="tw:text-[12px]">تاریخ پایان</span>
                </label>
                <date-picker
                  v-model="form.endDate"
                  id="endDate"
                  simple
                  placeholder="تاریخ پایان"
                  format="jYYYY/jMM/jDD"
                  display-format="jYYYY/jMM/jDD"
                  class="default-scroll tw:text-gray-300! tw:text-[14px]! tw:text-center!"
                  color="#1d202e"
                  clearable
                />
              </div>

              <div class="tw:relative! tw:mt-4!">
                <label
                  v-if="form.rosterDeadline"
                  for="rosterDeadline"
                  class="tw:text-[11px] tw:absolute! tw:bg-white! tw:dark:bg-primary-dark! tw:start-3 tw:-top-1.75 tw:z-10! tw:text-color-reverse"
                >
                  <span class="tw:text-[12px]">مهلت ثبت ترکیب</span>
                </label>
                <date-picker
                  v-model="form.rosterDeadline"
                  id="rosterDeadline"
                  simple
                  placeholder="مهلت ثبت ترکیب"
                  format="jYYYY/jMM/jDD"
                  display-format="jYYYY/jMM/jDD"
                  class="default-scroll tw:text-gray-300! tw:text-[14px]! tw:text-center!"
                  color="#1d202e"
                  clearable
                />
              </div>

              <v-tooltip
                location="top"
                :disabled="!editingId || !editingRegistrationModeLock"
              >
                <template #activator="{ props }">
                  <div v-bind="props" class="tw:mt-4!">
                    <v-select
                      v-model="form.registrationMode"
                      :items="registrationModeOptions"
                      item-title="label"
                      item-value="value"
                      variant="outlined"
                      density="compact"
                      hide-details
                      dir="rtl"
                      :disabled="Boolean(editingId && editingRegistrationModeLock)"
                    >
                      <template #label>
                        <span class="tw:text-[12px]">نحوه ثبت‌نام</span>
                      </template>
                    </v-select>
                  </div>
                </template>
                <span class="tw:text-xs tw:p-2">{{
                  editingRegistrationModeLock?.message
                }}</span>
              </v-tooltip>

              <v-text-field
                v-model="form.maxTeams"
                type="number"
                :min="2"
                variant="outlined"
                density="compact"
                hide-details
                clearable
                dir="rtl"
                class="tw:mt-4!"
                placeholder="نامحدود"
              >
                <template #label>
                  <span class="tw:text-[12px]">ظرفیت دوره (حداکثر تیم)</span>
                </template>
              </v-text-field>

              <div class="tw:grid tw:grid-cols-2 tw:gap-2 tw:mt-4!">
                <v-text-field
                  v-model="form.minPlayersPerTeam"
                  type="number"
                  :min="1"
                  variant="outlined"
                  density="compact"
                  hide-details
                  clearable
                  dir="rtl"
                  placeholder="پیش‌فرض ۱"
                >
                  <template #label>
                    <span class="tw:text-[12px]">حداقل بازیکن</span>
                  </template>
                </v-text-field>

                <v-text-field
                  v-model="form.maxPlayersPerTeam"
                  type="number"
                  :min="1"
                  variant="outlined"
                  density="compact"
                  hide-details
                  clearable
                  dir="rtl"
                  placeholder="نامحدود"
                >
                  <template #label>
                    <span class="tw:text-[12px]">حداکثر بازیکن</span>
                  </template>
                </v-text-field>
              </div>

              <v-textarea
                v-model="form.description"
                variant="outlined"
                density="compact"
                hide-details
                rows="3"
                class="tw:mt-4!"
              >
                <template #label>
                  <span class="tw:text-[12px]">توضیحات</span>
                </template>
              </v-textarea>

              <div class="tw:mt-4! tw:flex tw:gap-2">
                <v-btn
                  v-if="
                    !editingId
                      ? hasPermission('leagues.create')
                      : hasPermission('leagues.update')
                  "
                  block
                  :loading="handlerStore.loadingBtn"
                  :disabled="handlerStore.loadingBtn"
                  :class="[
                    'tw:bg-secondary-dark! tw:dark:bg-secondary-dark! tw:text-white! tw:rounded-md!',
                    editingId ? 'tw:w-1/2! tw:min-w-0! tw:flex-1!' : 'tw:w-full!',
                  ]"
                  @click="onFormSubmit"
                >
                  <icon-check class="tw:text-[18px]" />
                  <span class="tw:mr-1!">{{
                    editingId ? "ذخیره" : "افزودن"
                  }}</span>
                </v-btn>
                <v-btn
                  v-if="editingId"
                  block
                  variant="outlined"
                  class="tw:w-1/2! tw:min-w-0! tw:flex-1!"
                  @click="openCreateMode"
                >
                  انصراف
                </v-btn>
              </div>
            </v-form>
            </template>

            <template v-else>
              <v-alert
                v-if="!editingId"
                type="info"
                variant="tonal"
                density="compact"
                class="tw:text-[12px]!"
              >
                  برای تنظیم ساختار مسابقات، ابتدا اطلاعات دوره را ذخیره کنید.
              </v-alert>

              <div
                v-else-if="leagueStore.formatLoading"
                class="tw:flex tw:justify-center tw:py-8"
              >
                <v-progress-circular indeterminate color="primary" />
              </div>

              <v-form v-else>
                <v-alert
                  v-if="formatLockMessage"
                  type="warning"
                  variant="tonal"
                  density="compact"
                  class="tw:text-[12px]! tw:mb-4!"
                >
                  {{ formatLockMessage }}
                </v-alert>

                <v-select
                  v-model="formatForm.format"
                  :items="dropdownStore.leagueFormats"
                  item-title="label"
                  item-value="value"
                  variant="outlined"
                  density="compact"
                  hide-details
                  dir="rtl"
                  :disabled="isFormatLocked"
                  no-data-text="موردی یافت نشد"
                >
                  <template #label>
                    <span class="tw:text-[12px]">ساختار مسابقات</span>
                    <span
                      class="tw:text-red-900 tw:dark:text-red-400 tw:text-[10px]"
                    >
                      (الزامی)
                    </span>
                  </template>
                </v-select>

                <v-row density="compact" class="tw:mt-3!">
                  <v-col cols="6">
                    <v-text-field
                      v-model="formatForm.winPoints"
                      type="number"
                      min="0"
                      max="10"
                      step="1"
                      variant="outlined"
                      density="compact"
                      hide-details
                      :disabled="isFormatLocked"
                    >
                      <template #label>
                        <span class="tw:text-[12px]">امتیاز برد</span>
                        <span
                          class="tw:text-red-900 tw:dark:text-red-400 tw:text-[10px]"
                        >
                          (الزامی)
                        </span>
                      </template>
                    </v-text-field>
                  </v-col>
                  <v-col cols="6">
                    <v-text-field
                      v-model="formatForm.lossPoints"
                      type="number"
                      min="0"
                      max="10"
                      step="1"
                      variant="outlined"
                      density="compact"
                      hide-details
                      :disabled="isFormatLocked"
                    >
                      <template #label>
                        <span class="tw:text-[12px]">امتیاز باخت</span>
                        <span
                          class="tw:text-red-900 tw:dark:text-red-400 tw:text-[10px]"
                        >
                          (الزامی)
                        </span>
                      </template>
                    </v-text-field>
                  </v-col>
                </v-row>

                <template v-if="isGroupFormat">
                  <v-select
                    v-model="formatForm.groupRoundType"
                    :items="dropdownStore.groupRoundTypes"
                    item-title="label"
                    item-value="value"
                    variant="outlined"
                    density="compact"
                    hide-details
                    dir="rtl"
                    :disabled="isFormatLocked"
                    no-data-text="موردی یافت نشد"
                    class="tw:mt-4!"
                  >
                    <template #label>
                      <span class="tw:text-[12px]">نوع دور مسابقات گروهی</span>
                      <span
                        class="tw:text-red-900 tw:dark:text-red-400 tw:text-[10px]"
                      >
                        (الزامی)
                      </span>
                    </template>
                  </v-select>

                  <v-text-field
                    v-model="formatForm.defaultQualifiersPerGroup"
                    type="number"
                    min="1"
                    max="64"
                    step="1"
                    variant="outlined"
                    density="compact"
                    hide-details
                    :disabled="isFormatLocked || !hasPermission('leagues.update')"
                    class="tw:mt-4!"
                  >
                    <template #label>
                      <span class="tw:text-[12px]">
                        {{
                          formatForm.format === "SINGLE_GROUP_KNOCKOUT"
                            ? "تعداد کل صعودکننده‌ها"
                            : "تعداد صعود‌کننده‌ی هر گروه"
                        }}
                      </span>
                      <span
                        class="tw:text-red-900 tw:dark:text-red-400 tw:text-[10px]"
                      >
                        (الزامی)
                      </span>
                    </template>
                  </v-text-field>
                </template>

                <v-btn
                  v-if="hasPermission('leagues.update')"
                  block
                  :loading="handlerStore.loadingBtn"
                  :disabled="handlerStore.loadingBtn || isFormatLocked"
                  class="tw:bg-secondary-dark! tw:dark:bg-secondary-dark! tw:text-white! tw:rounded-md! tw:mt-4!"
                  @click="onFormatSubmit"
                >
                  <icon-check class="tw:text-[18px]" />
                  <span class="tw:mr-1!">ذخیره ساختار</span>
                </v-btn>
              </v-form>
            </template>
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
            <div class="tw:text-[14px]! tw:text-white">حذف دوره‌ی لیگ</div>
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
          آیا از حذف «{{ deleteTarget?.series?.name }} - {{ deleteTarget?.season?.name }}» مطمئن هستید؟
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

    <!-- ─── Status Change Confirm Dialog ── -->
    <v-dialog
      v-model="statusDialogOpen"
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
                @click="statusDialogOpen = false"
              >
                <icon-close class="tw:text-[18px] tw:text-white!" />
              </v-btn>
            </div>
            <div class="tw:text-[14px]! tw:text-white">تغییر وضعیت دوره</div>
            <div>
              <v-btn
                icon
                variant="plain"
                size="x-small"
                @click="statusDialogOpen = false"
              >
                <icon-close class="tw:text-[18px] tw:text-white!" />
              </v-btn>
            </div>
          </div>
        </v-card-title>
        <v-card-text>
          <div v-if="statusDialogLoading" class="tw:flex tw:justify-center tw:py-6">
            <v-progress-circular indeterminate color="primary" />
          </div>
          <template v-else>
            <div class="tw:text-center tw:text-[14px]! tw:mb-3!">
              وضعیت فعلی: <span class="tw:font-bold!">{{ leagueStatusLabel(statusTarget?.status, leagueStatusItems) }}</span>
            </div>

            <v-select
              v-model="statusFormValue"
              :items="statusOptions"
              item-title="title"
              item-value="value"
              item-props="props"
              variant="outlined"
              density="compact"
              hide-details
              dir="rtl"
              no-data-text="موردی یافت نشد"
            >
              <template #label>
                <span class="tw:text-[12px]">وضعیت جدید</span>
              </template>
            </v-select>
            <div class="tw:text-[12px] tw:mt-3!">
              در وضعیت در حال ثبت‌نام، پس از پایان مهلت، دوره به‌صورت خودکار فعال می‌شود، اگر حداقل دو تیم با حداقل یک بازیکن ثبت شده باشند.
            </div>
          </template>
        </v-card-text>
        <v-card-actions class="tw:justify-end!">
          <v-btn
            variant="text"
            @click="statusDialogOpen = false"
            class="tw:text-[12px]!"
          >
            انصراف
          </v-btn>
          <v-btn
            class="tw:bg-secondary-dark! tw:dark:bg-secondary-dark! tw:text-white! tw:rounded-md!"
            :loading="handlerStore.loadingBtn"
            :disabled="
              handlerStore.loadingBtn ||
              !statusFormValue ||
              statusFormValue === statusTarget?.status
            "
            @click="onStatusConfirm"
          >
            <icon-check class="tw:text-[18px]" />
            <span class="tw:mr-1! tw:text-[12px]! tw:px-2!">تایید</span>
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
import { useLeagueStore } from "~/store/league";
import { useHandlerStore } from "~/store/handler";
import { useDropdownStore } from "~/store/dropdown";
import { useAgeCategoryStore } from "~/store/ageCategory";
import {
  LEAGUE_STATUS_OPTIONS,
  leagueStatusColor,
  leagueStatusLabel,
} from "~/utils/league/status";

const leagueStore = useLeagueStore();
const handlerStore = useHandlerStore();
const dropdownStore = useDropdownStore();
const ageCategoryStore = useAgeCategoryStore();

const leagueStatusItems = computed(() =>
  dropdownStore.leagueStatuses.length > 0
    ? dropdownStore.leagueStatuses
    : LEAGUE_STATUS_OPTIONS,
);

const formatLabel = (code: string | null | undefined) =>
  dropdownStore.leagueFormats.find((f) => f.value === code)?.label ?? code ?? "—";

const dateRangeText = (item: any) => {
  if (item.startDate && item.endDate) return `${item.startDate} تا ${item.endDate}`;
  return item.startDate ?? item.endDate ?? "—";
};

const playerLimitText = (item: any) => {
  if (item.minPlayersPerTeam && item.maxPlayersPerTeam) {
    return `${item.minPlayersPerTeam} تا ${item.maxPlayersPerTeam}`;
  }
  if (item.minPlayersPerTeam) return `حداقل ${item.minPlayersPerTeam}`;
  if (item.maxPlayersPerTeam) return `حداکثر ${item.maxPlayersPerTeam}`;
  return null;
};

const hasExtraDetails = (item: any) =>
  Boolean(
    item.minBirthDate !== undefined ||
      item.minPlayersPerTeam ||
      item.maxPlayersPerTeam ||
      item.description ||
      item.registrationMode === "APPROVAL_REQUIRED" ||
      item.isFull,
  );

// ─── Permissions (in-memory session, SUPER_ADMIN bypasses via adminLevel) ──
const { hasPermission } = usePermission();

const { setPageTitle } = usePageTitle();
watchEffect(() => setPageTitle("مدیریت دوره‌های لیگ"));

// ─── Pagination ──
const page = ref<number>(1);
const pageSize = ref<number>(8);
const totalItems = computed(() => leagueStore.leagueListMeta?.total ?? 0);


// ─── Filters ──
const query = ref<string>("");
const selectedStatus = ref<string | null>(null);
const selectedSeasonId = ref<number | string | null>(null);
const selectedAgeCategoryId = ref<number | null>(null);
const selectedSeriesId = ref<number | null>(null);
const leagueSeriesFilterItems = ref<{ value: number; label: string }[]>([]);
let lastLoadedKey = "";
let searchTimeout: ReturnType<typeof setTimeout> | null = null;

const onSearchChange = () => {
  if (searchTimeout) clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    page.value = 1;
    loadLeagues();
  }, 300);
};

const onFilterChange = () => {
  page.value = 1;
  loadLeagues();
};

const onPaginationUpdate = (options: { page: number; itemsPerPage: number }) => {
  page.value = options.page;
  pageSize.value = options.itemsPerPage;
  const key = JSON.stringify({
    page: page.value,
    pageSize: pageSize.value,
    search: query.value || undefined,
    status: selectedStatus.value || undefined,
    seasonId: selectedSeasonId.value || undefined,
    ageCategoryId: selectedAgeCategoryId.value || undefined,
    seriesId: selectedSeriesId.value || undefined,
  });
  if (key === lastLoadedKey) return;
  loadLeagues();
};

// ─── Data Loading ──
const loadLeagues = () => {
  const params: any = {
    page: page.value,
    pageSize: pageSize.value,
  };
  if (query.value) params.search = query.value;
  if (selectedStatus.value) params.status = selectedStatus.value;
  if (selectedSeasonId.value) params.seasonId = selectedSeasonId.value;
  if (selectedAgeCategoryId.value)
    params.ageCategoryId = selectedAgeCategoryId.value;
  if (selectedSeriesId.value) params.seriesId = selectedSeriesId.value;
  lastLoadedKey = JSON.stringify(params);
  return leagueStore.getLeagues(params);
};

// ─── Status change dialog ──
const statusDialogOpen = ref<boolean>(false);
const statusDialogLoading = ref<boolean>(false);
const statusTarget = ref<any>(null);
const statusFormValue = ref<string | null>(null);
const statusOptions = computed(() =>
  (statusTarget.value?.statusOptions ?? []).map((option: any) => ({
    title: leagueStatusLabel(option.status, leagueStatusItems.value),
    value: option.status,
    props: {
      subtitle: option.lock?.message ?? undefined,
      disabled: !!option.lock || option.status === statusTarget.value?.status,
    },
  })),
);

const loadingStatusId = ref<number | null>(null);

const openStatusDialog = (item: any) => {
  if (loadingStatusId.value !== null || statusDialogLoading.value) return;
  loadingStatusId.value = item.id;
  statusDialogOpen.value = true;
  statusDialogLoading.value = true;
  statusTarget.value = null;
  statusFormValue.value = null;
  leagueStore
    .getLeagueById(item.id, { silent: true })
    .then((detail) => {
      if (!detail) return;
      statusTarget.value = detail;
      statusFormValue.value = null;
    })
    .finally(() => {
      statusDialogLoading.value = false;
      loadingStatusId.value = null;
    });
};

const onStatusConfirm = () => {
  if (!statusTarget.value || !statusFormValue.value) return;
  if (statusFormValue.value === statusTarget.value.status) return;

  leagueStore
    .updateLeagueStatus(statusTarget.value.id, statusFormValue.value)
    .then((success) => {
      if (!success) return;
      statusDialogOpen.value = false;
      statusTarget.value = null;
      statusFormValue.value = null;
      loadLeagues();
    });
};

// ─── Delete ──
const deleteDialogOpen = ref<boolean>(false);
const deleteTarget = ref<any>(null);

const confirmDelete = (item: any) => {
  deleteTarget.value = item;
  deleteDialogOpen.value = true;
};

const onDeleteConfirm = () => {
  leagueStore.deleteLeague(deleteTarget.value.id).then((success) => {
    if (!success) return;
    deleteDialogOpen.value = false;
    deleteTarget.value = null;
    loadLeagues();
  });
};

// ─── Create / Edit ──
const editingId = ref<number | null>(null);
const showSideForm = computed(
  () =>
    hasPermission("leagues.create") ||
    (editingId.value !== null &&
      (hasPermission("leagues.update") || hasPermission("leagues.view"))),
);
const formRef = ref<any>(null);
const cutoffPreview = ref<any>(null);
const showCutoffMissing = ref(false);

const editingRegistrationModeLock = ref<any>(null);

const registrationModeOptions = [
  { label: "نیازمند تایید ادمین", value: "APPROVAL_REQUIRED" },
  { label: "ثبت‌نام آزاد", value: "OPEN" },
];

const parseOptionalPositiveInt = (val: unknown): number | null => {
  if (val === "" || val === null || val === undefined) return null;
  const num = Number(val);
  return Number.isFinite(num) ? num : NaN;
};

const defaultForm = () => ({
  ageCategoryId: null as number | null,
  seriesId: null as number | null,
  seasonId: null as number | string | null,
  startDate: "",
  endDate: "",
  rosterDeadline: "",
  registrationMode: "APPROVAL_REQUIRED" as "OPEN" | "APPROVAL_REQUIRED",
  maxTeams: null as number | string | null,
  minPlayersPerTeam: null as number | string | null,
  maxPlayersPerTeam: null as number | string | null,
  description: "",
});

const form = reactive(defaultForm());

// ─── Side form tabs + league format ──
const activeSideTab = ref<"league" | "format">("league");
const formatLoadedId = ref<number | null>(null);

const defaultFormatForm = () => ({
  format: null as string | null,
  winPoints: 2 as number | string,
  lossPoints: 1 as number | string,
  groupRoundType: null as string | null,
  defaultQualifiersPerGroup: null as number | string | null,
});

const formatForm = reactive(defaultFormatForm());

const isGroupFormat = computed(
  () =>
    formatForm.format === "GROUPS_KNOCKOUT" ||
    formatForm.format === "SINGLE_GROUP_KNOCKOUT",
);

const isFormatLocked = computed(
  () =>
    !!editingId.value &&
    (leagueStore.formatDetail?.lock != null || !hasPermission("leagues.update")),
);

const formatLockMessage = computed(
  () => leagueStore.formatDetail?.lock?.message ?? "",
);

const fillFormatForm = (detail: any) => {
  formatForm.format = detail?.format ?? null;
  formatForm.winPoints = detail?.winPoints ?? 2;
  formatForm.lossPoints = detail?.lossPoints ?? 1;
  formatForm.groupRoundType = detail?.groupRoundType ?? null;
  formatForm.defaultQualifiersPerGroup =
    detail?.defaultQualifiersPerGroup ?? null;
};

const resetFormatForm = () => {
  Object.assign(formatForm, defaultFormatForm());
  formatLoadedId.value = null;
  leagueStore.formatDetail = null;
};

const loadFormat = (id: number) => {
  leagueStore.getLeagueFormat(id).then((detail) => {
    if (!detail) return;
    fillFormatForm(detail.edition);
    formatLoadedId.value = id;
  });
};

const onSideTabChange = (value: "league" | "format") => {
  if (value === "format" && editingId.value && formatLoadedId.value !== editingId.value) {
    loadFormat(editingId.value);
  }
};

const onFormatSubmit = () => {
  if (!editingId.value) return;

  if (!formatForm.format) {
    handlerStore.setError("ساختار مسابقات را انتخاب کنید.");
    return;
  }

  if (
    formatForm.winPoints === "" ||
    formatForm.winPoints === null ||
    formatForm.lossPoints === "" ||
    formatForm.lossPoints === null
  ) {
    handlerStore.setError("امتیاز برد و باخت الزامی است.");
    return;
  }

  const winPoints = Number(formatForm.winPoints);
  const lossPoints = Number(formatForm.lossPoints);

  if (
    !Number.isInteger(winPoints) ||
    !Number.isInteger(lossPoints) ||
    winPoints < 0 ||
    lossPoints < 0 ||
    winPoints > 10 ||
    lossPoints > 10
  ) {
    handlerStore.setError("امتیازها باید عددی بین ۰ تا ۱۰ باشند.");
    return;
  }

  if (winPoints <= lossPoints) {
    handlerStore.setError("امتیاز برد باید بیشتر از امتیاز باخت باشد.");
    return;
  }

  const payload: any = {
    format: formatForm.format,
    winPoints,
    lossPoints,
  };

  if (isGroupFormat.value) {
    if (!formatForm.groupRoundType) {
      handlerStore.setError("نوع دور مسابقات گروهی را انتخاب کنید.");
      return;
    }

    const qualifiers = Number(formatForm.defaultQualifiersPerGroup);
    if (
      formatForm.defaultQualifiersPerGroup === "" ||
      formatForm.defaultQualifiersPerGroup === null ||
      !Number.isInteger(qualifiers) ||
      qualifiers < 1 ||
      qualifiers > 64
    ) {
      handlerStore.setError(
        "تعداد صعود‌کننده‌ی هر گروه باید بین ۱ تا ۶۴ باشد.",
      );
      return;
    }

    payload.groupRoundType = formatForm.groupRoundType;
    payload.defaultQualifiersPerGroup = qualifiers;
  }

  leagueStore.updateLeagueFormat(editingId.value, payload).then((ok) => {
    if (!ok) return;
    if (leagueStore.formatDetail?.edition)
      fillFormatForm(leagueStore.formatDetail.edition);
    formatLoadedId.value = editingId.value;
    loadLeagues();
  });
};

const loadCutoffPreview = () => {
  cutoffPreview.value = null;
  showCutoffMissing.value = false;
  if (
    (!hasPermission("age-categories.view") && !hasPermission("leagues.view")) ||
    !form.ageCategoryId ||
    !form.seasonId
  ) return;

  ageCategoryStore
    .getCutoffBySeason(form.ageCategoryId, form.seasonId)
    .then((cutoff) => {
      cutoffPreview.value = cutoff;
      showCutoffMissing.value = !cutoff;
    });
};

const onCategoryChange = (value: number | null) => {
  form.ageCategoryId = value;
  form.seriesId = null;
  cutoffPreview.value = null;
  showCutoffMissing.value = false;
  dropdownStore.leagueSeriesResult = [];
  if (value) {
    dropdownStore
      .getLeagueSeriesDropdown({
        ageCategoryId: value,
        status: "ACTIVE",
        page: 1,
        pageSize: 100,
      })
      .then(() => loadCutoffPreview());
  }
};

const onSeriesMenuOpen = (isOpen: boolean) => {
  if (isOpen && form.ageCategoryId && !dropdownStore.leagueSeriesResult.length) {
    dropdownStore.getLeagueSeriesDropdown({
      ageCategoryId: form.ageCategoryId,
      status: "ACTIVE",
      page: 1,
      pageSize: 100,
    });
  }
};

const openCreateMode = () => {
  editingId.value = null;
  editingRegistrationModeLock.value = null;
  activeSideTab.value = "league";
  resetFormatForm();
  cutoffPreview.value = null;
  showCutoffMissing.value = false;
  Object.assign(form, defaultForm());
};

const loadingEditId = ref<number | null>(null);

const openEdit = (id: number) => {
  if (loadingEditId.value !== null || handlerStore.loadingBtn) return;
  loadingEditId.value = id;
  editingId.value = id;
  editingRegistrationModeLock.value = null;
  activeSideTab.value = "league";
  resetFormatForm();
  leagueStore
    .getLeagueById(id)
    .then((detail) => {
      if (!detail) return;
      form.ageCategoryId = detail.ageCategory?.id ?? null;
      form.seriesId = detail.series?.id ?? null;
      form.seasonId = detail.season?.id ?? null;
      form.startDate = detail.startDate || "";
      form.endDate = detail.endDate || "";
      form.rosterDeadline = detail.rosterDeadline || "";
      form.registrationMode = detail.registrationMode ?? "OPEN";
      form.maxTeams = detail.maxTeams ?? null;
      form.minPlayersPerTeam = detail.minPlayersPerTeam ?? null;
      form.maxPlayersPerTeam = detail.maxPlayersPerTeam ?? null;
      form.description = detail.description || "";
      editingRegistrationModeLock.value = detail.registrationModeLock ?? null;
    })
    .finally(() => {
      loadingEditId.value = null;
    });
};

const onFormSubmit = () => {
  formRef.value!.validate().then(({ valid }: { valid: boolean }) => {
    if (!valid) return;
    if (form.startDate && form.endDate && form.endDate < form.startDate) {
      handlerStore.setError("تاریخ پایان نمی‌تواند قبل از تاریخ شروع باشد.");
      return;
    }

    const maxTeams = parseOptionalPositiveInt(form.maxTeams);
    if (maxTeams !== null && (!Number.isInteger(maxTeams) || maxTeams < 2)) {
      handlerStore.setError("ظرفیت دوره (حداکثر تیم) باید حداقل ۲ تیم باشد.");
      return;
    }

    const minPlayersPerTeam = parseOptionalPositiveInt(form.minPlayersPerTeam);
    if (
      minPlayersPerTeam !== null &&
      (!Number.isInteger(minPlayersPerTeam) || minPlayersPerTeam < 1)
    ) {
      handlerStore.setError("حداقل تعداد بازیکن باید حداقل ۱ باشد.");
      return;
    }

    const maxPlayersPerTeam = parseOptionalPositiveInt(form.maxPlayersPerTeam);
    if (
      maxPlayersPerTeam !== null &&
      (!Number.isInteger(maxPlayersPerTeam) || maxPlayersPerTeam < 1)
    ) {
      handlerStore.setError("حداکثر تعداد بازیکن باید حداقل ۱ باشد.");
      return;
    }

    if (maxPlayersPerTeam !== null && maxPlayersPerTeam < (minPlayersPerTeam ?? 1)) {
      handlerStore.setError("حداکثر تعداد بازیکن نمی‌تواند کمتر از حداقل بازیکن باشد.");
      return;
    }

    if (editingId.value) {
      const payload: Record<string, any> = {
        startDate: form.startDate || null,
        endDate: form.endDate || null,
        rosterDeadline: form.rosterDeadline || null,
        maxTeams,
        minPlayersPerTeam,
        maxPlayersPerTeam,
        description: form.description || null,
      };
      if (!editingRegistrationModeLock.value) {
        payload.registrationMode = form.registrationMode;
      }
      leagueStore.updateLeague(editingId.value, payload).then((success) => {
        if (!success) return;
        editingId.value = null;
        editingRegistrationModeLock.value = null;
        activeSideTab.value = "league";
        resetFormatForm();
        Object.assign(form, defaultForm());
        loadLeagues();
      });
    } else {
      if (!form.ageCategoryId || !form.seriesId || !form.seasonId) {
        handlerStore.setError("لطفا تمام فیلدهای الزامی را پر کنید.");
        return;
      }
      const payload = {
        seriesId: form.seriesId,
        seasonId: form.seasonId,
        startDate: form.startDate || null,
        endDate: form.endDate || null,
        rosterDeadline: form.rosterDeadline || null,
        registrationMode: form.registrationMode,
        maxTeams,
        minPlayersPerTeam,
        maxPlayersPerTeam,
        description: form.description || null,
      };
      leagueStore.createLeague(payload).then((success) => {
        if (!success) return;
        editingRegistrationModeLock.value = null;
        activeSideTab.value = "league";
        resetFormatForm();
        Object.assign(form, defaultForm());
        loadLeagues();
      });
    }
  });
};

// ─── Init ──
const route = useRoute();
const router = useRouter();

onMounted(() => {
  if (!hasPermission("leagues.view")) return;

  const querySeriesId = Number(route.query.seriesId);
  if (Number.isInteger(querySeriesId) && querySeriesId > 0) {
    selectedSeriesId.value = querySeriesId;
  }
  if (route.query.seasonId) {
    const querySeasonId = Number(route.query.seasonId);
    if (Number.isInteger(querySeasonId) && querySeasonId > 0) {
      selectedSeasonId.value = querySeasonId;
    }
  }

  const loadInitialLeagues = () => loadLeagues();
  if (dropdownStore.seasonsResult.length === 0) {
    dropdownStore.getSeasons().then(loadInitialLeagues);
  } else {
    loadInitialLeagues();
  }
  if (dropdownStore.leagueStatuses.length === 0) {
    dropdownStore.getLeagueStatuses();
  }
  dropdownStore
    .getLeagueSeriesDropdown({ page: 1, pageSize: 100 })
    .then(() => {
      leagueSeriesFilterItems.value = [...dropdownStore.leagueSeriesResult];
    });
  if (dropdownStore.ageCategoriesResult.length === 0) {
    dropdownStore.getAgeCategoriesDropdown();
  }
  if (dropdownStore.leagueFormats.length === 0) {
    dropdownStore.getLeagueFormats();
  }
  if (dropdownStore.groupRoundTypes.length === 0) {
    dropdownStore.getGroupRoundTypes();
  }

  if (route.query.editLeagueId) {
    const editLeagueId = Number(route.query.editLeagueId);
    if (Number.isInteger(editLeagueId) && editLeagueId > 0 && hasPermission("leagues.update")) {
      openEdit(editLeagueId);
      if (route.query.tab === "format") {
        activeSideTab.value = "format";
        loadFormat(editLeagueId);
      }
    }
    const query = { ...route.query };
    delete query.editLeagueId;
    delete query.tab;
    router.replace({ query });
  }
});
</script>
