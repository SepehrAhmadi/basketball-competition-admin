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
        <!-- ── Top Bar ── -->
        <div class="tw:flex tw:justify-end tw:mb-3!">
          <BackBtn />
        </div>

        <!-- ── Filters Card ── -->
        <v-card class="tw:rounded-xl! tw:mb-4!">
          <v-card-text>
            <v-row density="comfortable" class="align-center justify-space-between">
              <v-col cols="12" md="6" lg="5" xl="4">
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

              <v-col cols="6" sm="3" md="1">
                <TablePageSize v-model="pageSize" />
              </v-col>
            </v-row>

            <v-row density="comfortable" class="align-center">
              <v-col cols="6" sm="4" md="3" xl="2">
                <v-autocomplete
                  v-model="filters.direction"
                  :items="directionOptions"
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
                    <span class="tw:text-[12px]">نوع / جهت</span>
                  </template>
                </v-autocomplete>
              </v-col>

              <v-col cols="6" sm="4" md="3" xl="2">
                <v-autocomplete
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
                </v-autocomplete>
              </v-col>

              <v-col cols="6" sm="4" md="3" xl="2">
                <v-autocomplete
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
                </v-autocomplete>
              </v-col>

              <v-col cols="6" sm="4" md="3" xl="2">
                <v-autocomplete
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
                </v-autocomplete>
              </v-col>

              <v-col cols="6" sm="6" md="3" xl="2">
                <v-autocomplete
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
                </v-autocomplete>
              </v-col>

              <v-col cols="12" sm="6" md="4" xl="2">
                <v-autocomplete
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
                </v-autocomplete>
              </v-col>

              <v-col
                v-if="hasActiveFilters"
                cols="12"
                md="auto"
                class="tw:flex tw:items-center"
              >
                <v-btn
                  variant="flat"
                  size="small"
                  class="tw:bg-secondary-dark! tw:text-white! tw:rounded-md!"
                  @click="resetFilters"
                >
                  <icon-refresh class="tw:text-[16px]" />
                  <span class="tw:mr-1!">پاک‌کردن فیلتر</span>
                </v-btn>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>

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
                <div class="tw:flex tw:items-center tw:gap-2.5 tw:py-2! tw:min-w-40">
                  <v-avatar
                    size="34"
                    class="tw:bg-gray-100! tw:dark:bg-gray-700! tw:shrink-0!"
                  >
                    <v-img v-if="item.team?.logoUrl" :src="item.team.logoUrl" cover />
                    <icon-check-shield
                      v-else
                      class="tw:text-[18px] tw:text-color-lighter"
                    />
                  </v-avatar>
                  <div class="tw:min-w-0">
                    <div class="tw:text-[13px] tw:font-bold tw:text-nowrap!">
                      {{ item.team?.name ?? "—" }}
                    </div>
                    <div class="tw:text-[11px] tw:text-color-lighter tw:text-nowrap!">
                      {{ item.organization?.name ?? "—" }}
                    </div>
                  </div>
                </div>
              </td>

              <!-- جهت -->
              <td>
                <div class="tw:flex tw:justify-center tw:text-nowrap!">
                  <v-chip
                    size="x-small"
                    variant="tonal"
                    :color="item.direction === 'ORGANIZER_INVITE' ? 'info' : 'primary'"
                  >
                    {{
                      item.direction === "ORGANIZER_INVITE"
                        ? "دعوت ما"
                        : "درخواست باشگاه"
                    }}
                  </v-chip>
                </div>
              </td>

              <!-- رده سنی -->
              <td>
                <div class="tw:flex tw:justify-center tw:text-nowrap!">
                  <v-chip
                    v-if="item.team?.ageCategory?.name"
                    size="x-small"
                    variant="tonal"
                  >
                    {{ item.team.ageCategory.name }}
                  </v-chip>
                  <span v-else class="tw:text-color-lighter">—</span>
                </div>
              </td>

              <!-- دوره لیگ -->
              <td>
                <div class="tw:flex tw:flex-col tw:items-center tw:py-2! tw:text-nowrap!">
                  <span class="tw:text-[12.5px] tw:font-medium">
                    {{ item.edition?.series?.name ?? "—" }}
                  </span>
                  <span
                    v-if="item.edition?.ageCategory?.name"
                    class="tw:text-[11px] tw:text-color-lighter"
                  >
                    رده دوره: {{ item.edition.ageCategory.name }}
                  </span>
                </div>
              </td>

              <!-- فصل -->
              <td>
                <div class="tw:flex tw:justify-center tw:text-nowrap! tw:text-[12.5px]">
                  {{ item.edition?.season?.name ?? "—" }}
                </div>
              </td>

              <!-- ظرفیت دوره -->
              <td>
                <div class="tw:flex tw:justify-center tw:text-nowrap!">
                  <v-chip
                    size="x-small"
                    variant="tonal"
                  >
                    {{
                      item.edition?.maxTeams
                        ? `${item.edition.teamsCount ?? 0} از ${item.edition.maxTeams} تیم`
                        : `${item.edition?.teamsCount ?? 0} تیم`
                    }}
                  </v-chip>
                </div>
              </td>

              <!-- درخواست‌کننده -->
              <td>
                <div class="tw:flex tw:justify-center tw:text-nowrap! tw:text-[12.5px]">
                  {{ item.requestedBy?.fullName ?? "—" }}
                </div>
              </td>

              <!-- شماره تماس -->
              <td>
                <div
                  class="tw:flex tw:justify-center tw:text-nowrap! tw:text-[12px]"
                  dir="ltr"
                >
                  {{ item.requestedBy?.phone ?? "—" }}
                </div>
              </td>

              <!-- تاریخ ثبت -->
              <td>
                <div class="tw:flex tw:justify-center tw:text-nowrap! tw:text-[12px] tw:text-color-lighter">
                  {{ formatDate(item.createdAt) }}
                </div>
              </td>

              <!-- بازیکنان واجد شرایط -->
              <td>
                <div class="tw:flex tw:justify-center tw:text-nowrap!">
                  <v-chip
                    size="x-small"
                    variant="tonal"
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

              <!-- عملیات (دکمه‌های هم‌سبک مدیریت کاربران + منوی جزئیات و هشدارها) -->
              <td>
                <div class="tw:flex tw:justify-center tw:items-center">
                  <!-- جزئیات، هشدارها و قفل‌ها در منو -->
                  <v-tooltip location="top">
                    <template #activator="{ props: tooltipProps }">
                      <span v-bind="tooltipProps">
                        <v-menu :open-on-hover="!isMobile" location="bottom end">
                          <template #activator="{ props: menuProps }">
                            <v-btn
                              v-bind="menuProps"
                              size="x-small"
                              variant="plain"
                              rounded="pill"
                              aria-label="جزئیات و هشدارها"
                            >
                              <icon-danger
                                v-if="hasWarningsOrLocks(item)"
                                class="tw:text-color-lighter tw:text-[21px]"
                              />
                              <icon-info-circle
                                v-else
                                class="tw:text-color-lighter tw:text-[21px]"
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
                              v-if="
                                item.direction === 'CLUB_REQUEST' &&
                                item.status === 'PENDING' &&
                                item.approveLock
                              "
                              class="tw:m-h-10!"
                            >
                              <div class="tw:flex tw:items-center tw:gap-2 tw:text-[12px]">
                                <icon-circle class="tw:text-[10px] tw:text-red-500 tw:shrink-0" />
                                <span>مانع تایید: {{ item.approveLock.message }}</span>
                              </div>
                            </v-list-item>

                            <v-list-item
                              v-if="
                                item.direction === 'CLUB_REQUEST' &&
                                item.status === 'PENDING' &&
                                item.rejectLock
                              "
                              class="tw:m-h-10!"
                            >
                              <div class="tw:flex tw:items-center tw:gap-2 tw:text-[12px]">
                                <icon-circle class="tw:text-[10px] tw:text-red-500 tw:shrink-0" />
                                <span>مانع رد: {{ item.rejectLock.message }}</span>
                              </div>
                            </v-list-item>

                            <v-list-item
                              v-if="
                                item.direction === 'ORGANIZER_INVITE' &&
                                item.status === 'PENDING' &&
                                item.cancelLock
                              "
                              class="tw:m-h-10!"
                            >
                              <div class="tw:flex tw:items-center tw:gap-2 tw:text-[12px]">
                                <icon-circle class="tw:text-[10px] tw:text-red-500 tw:shrink-0" />
                                <span>{{ item.cancelLock.message }}</span>
                              </div>
                            </v-list-item>

                            <v-list-item v-if="item.note" class="tw:m-h-10!">
                              <div class="tw:flex tw:items-center tw:gap-2 tw:text-[12px]">
                                <icon-circle class="tw:text-[10px] tw:text-sky-500 tw:shrink-0" />
                                <span>
                                  {{
                                    item.direction === "ORGANIZER_INVITE"
                                      ? "یادداشت برگزارکننده"
                                      : "یادداشت مدیر تیم"
                                  }}:
                                  {{ item.note }}
                                </span>
                              </div>
                            </v-list-item>

                            <v-list-item
                              v-if="item.status !== 'PENDING' && item.reviewedBy"
                              class="tw:m-h-10!"
                            >
                              <div class="tw:flex tw:items-center tw:gap-2 tw:text-[12px]">
                                <icon-circle class="tw:text-[10px] tw:text-gray-400 tw:shrink-0" />
                                <span>
                                  {{
                                    item.direction === "ORGANIZER_INVITE"
                                      ? "پاسخ"
                                      : "بررسی"
                                  }}: {{ item.reviewedBy.fullName }}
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
                                <span>
                                  {{
                                    item.direction === "ORGANIZER_INVITE"
                                      ? "پاسخ باشگاه"
                                      : "پاسخ ادمین"
                                  }}:
                                  {{ item.responseNote }}
                                </span>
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

                  <!-- اکشن تایید (فقط درخواست‌های باشگاه) -->
                  <v-tooltip
                    v-if="
                      item.direction === 'CLUB_REQUEST' &&
                      item.status === 'PENDING' &&
                      hasPermission('league-registrations.review')
                    "
                    location="top"
                  >
                    <template #activator="{ props: tipProps }">
                      <span v-bind="tipProps">
                        <v-btn
                          size="x-small"
                          variant="plain"
                          rounded="pill"
                          :disabled="
                            !!item.approveLock ||
                            requestStore.actionLoadingId !== null
                          "
                          :loading="requestStore.actionLoadingId === item.id"
                          aria-label="تایید درخواست"
                          @click="openApproveDialog(item)"
                        >
                          <icon-check-circle class="tw:text-color-lighter tw:text-[21px]" />
                        </v-btn>
                      </span>
                    </template>
                    <span class="tw:text-xs tw:p-2">
                      {{ item.approveLock?.message ?? "تایید و ثبت در لیگ" }}
                    </span>
                  </v-tooltip>

                  <!-- اکشن رد (فقط درخواست‌های باشگاه) -->
                  <v-tooltip
                    v-if="
                      item.direction === 'CLUB_REQUEST' &&
                      item.status === 'PENDING' &&
                      hasPermission('league-registrations.review')
                    "
                    location="top"
                  >
                    <template #activator="{ props: tipProps }">
                      <span v-bind="tipProps">
                        <v-btn
                          size="x-small"
                          variant="plain"
                          rounded="pill"
                          :disabled="
                            !!item.rejectLock ||
                            requestStore.actionLoadingId !== null
                          "
                          :loading="requestStore.actionLoadingId === item.id"
                          aria-label="رد درخواست"
                          @click="openRejectDialog(item)"
                        >
                          <icon-close-circle class="tw:text-color-lighter tw:text-[21px]" />
                        </v-btn>
                      </span>
                    </template>
                    <span class="tw:text-xs tw:p-2">
                      {{ item.rejectLock?.message ?? "رد درخواست" }}
                    </span>
                  </v-tooltip>

                  <!-- اکشن لغو دعوت (فقط دعوت‌های برگزارکننده) -->
                  <v-tooltip
                    v-if="
                      item.direction === 'ORGANIZER_INVITE' &&
                      item.status === 'PENDING' &&
                      canCancelInvite
                    "
                    location="top"
                  >
                    <template #activator="{ props: tipProps }">
                      <span v-bind="tipProps">
                        <v-btn
                          size="x-small"
                          variant="plain"
                          rounded="pill"
                          :disabled="
                            !!item.cancelLock ||
                            requestStore.actionLoadingId !== null
                          "
                          :loading="requestStore.actionLoadingId === item.id"
                          aria-label="لغو دعوت‌نامه"
                          @click="openCancelDialog(item)"
                        >
                          <icon-close-circle class="tw:text-red-500 tw:text-[21px]" />
                        </v-btn>
                      </span>
                    </template>
                    <span class="tw:text-xs tw:p-2">
                      {{ item.cancelLock?.message ?? "لغو دعوت‌نامه" }}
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
                          size="x-small"
                          variant="plain"
                          rounded="pill"
                          aria-label="تیم‌های دوره"
                          @click="navigateTo(`/leagues/${item.edition.id}/teams`)"
                        >
                          <icon-users class="tw:text-color-lighter tw:text-[21px]" />
                        </v-btn>
                      </span>
                    </template>
                    <span class="tw:text-xs tw:p-2">تیم‌های دوره</span>
                  </v-tooltip>
                </div>
              </td>
            </tr>
          </template>
        </GeneralDataTable>
      </v-col>
    </v-row>

    <!-- ── Approve Confirm Dialog ── -->
    <v-dialog v-model="approveDialogOpen" max-width="460" dir="rtl" class="blur-dialog">
      <v-card rounded="lg">
        <v-card-title class="tw:bg-secondary-dark tw:dark:bg-primary-dark! tw:mb-3!">
          <div class="tw:flex tw:justify-between tw:items-center">
            <div class="tw:invisible">
              <v-btn icon variant="plain" size="x-small" @click="approveDialogOpen = false">
                <icon-close class="tw:text-[18px] tw:text-white!" />
              </v-btn>
            </div>
            <div class="tw:text-[14px]! tw:text-white">تایید درخواست ثبت‌نام</div>
            <div>
              <v-btn icon variant="plain" size="x-small" @click="approveDialogOpen = false">
                <icon-close class="tw:text-[18px] tw:text-white!" />
              </v-btn>
            </div>
          </div>
        </v-card-title>

        <v-card-text class="tw:text-[15px]! tw:text-center!">
          <div>
            آیا از تایید ثبت‌نام تیم «<span class="tw:font-bold">{{ actionTarget?.team?.name }}</span>» در دوره «<span class="tw:font-bold">{{ actionTarget?.edition?.series?.name }}</span>» مطمئن هستید؟
          </div>

          <div
            v-if="(actionTarget?.issues?.length ?? 0) > 0"
            class="tw:flex tw:flex-wrap tw:justify-center tw:gap-1.5 tw:mt-3!"
          >
            <AdvisoryChip
              v-for="issue in actionTarget?.issues ?? []"
              :key="issue.code"
              :advisory="issue"
            />
          </div>
        </v-card-text>

        <v-card-actions class="tw:justify-end!">
          <v-btn
            variant="text"
            class="tw:text-[12px]!"
            :disabled="requestStore.actionLoadingId !== null"
            @click="approveDialogOpen = false"
          >
            انصراف
          </v-btn>
          <v-btn
            class="tw:bg-secondary-dark! tw:text-white! tw:rounded-md!"
            :loading="requestStore.actionLoadingId === actionTarget?.id"
            :disabled="requestStore.actionLoadingId !== null"
            @click="confirmApprove"
          >
            <icon-check class="tw:text-[18px]" />
            <span class="tw:mr-1! tw:text-[12px]! tw:px-2!">تایید نهایی</span>
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- ── Reject Dialog ── -->
    <v-dialog v-model="rejectDialogOpen" max-width="480" dir="rtl" class="blur-dialog">
      <v-card rounded="lg">
        <v-card-title class="tw:bg-secondary-dark tw:dark:bg-primary-dark! tw:mb-3!">
          <div class="tw:flex tw:justify-between tw:items-center">
            <div class="tw:invisible">
              <v-btn icon variant="plain" size="x-small" @click="rejectDialogOpen = false">
                <icon-close class="tw:text-[18px] tw:text-white!" />
              </v-btn>
            </div>
            <div class="tw:text-[14px]! tw:text-white">رد درخواست ثبت‌نام</div>
            <div>
              <v-btn icon variant="plain" size="x-small" @click="rejectDialogOpen = false">
                <icon-close class="tw:text-[18px] tw:text-white!" />
              </v-btn>
            </div>
          </div>
        </v-card-title>

        <v-card-text>
          <div class="tw:text-[14px] tw:text-center!">
            آیا از رد درخواست تیم «<span class="tw:font-bold">{{ actionTarget?.team?.name }}</span>» در دوره «<span class="tw:font-bold">{{ actionTarget?.edition?.series?.name }}</span>» مطمئن هستید؟
          </div>

          <v-textarea
            v-model="rejectReason"
            variant="outlined"
            density="compact"
            rows="3"
            hide-details
            dir="rtl"
            class="tw:mt-4!"
            placeholder="مثال: رده سنی بازیکنان تیم با این دوره مطابقت ندارد."
          >
            <template #label>
              <span class="tw:text-[12px]">دلیل رد درخواست (اختیاری)</span>
            </template>
          </v-textarea>
        </v-card-text>

        <v-card-actions class="tw:justify-end!">
          <v-btn
            variant="text"
            class="tw:text-[12px]!"
            :disabled="requestStore.actionLoadingId !== null"
            @click="rejectDialogOpen = false"
          >
            انصراف
          </v-btn>
          <v-btn
            class="tw:bg-secondary-dark! tw:text-white! tw:rounded-md!"
            :loading="requestStore.actionLoadingId === actionTarget?.id"
            :disabled="requestStore.actionLoadingId !== null"
            @click="confirmReject"
          >
            <icon-close class="tw:text-[18px]" />
            <span class="tw:mr-1! tw:text-[12px]! tw:px-2!">ثبت رد درخواست</span>
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- ── Cancel Invite Dialog ── -->
    <v-dialog v-model="cancelDialogOpen" max-width="440" dir="rtl" class="blur-dialog">
      <v-card rounded="lg">
        <v-card-title class="tw:bg-secondary-dark tw:dark:bg-primary-dark! tw:mb-3!">
          <div class="tw:flex tw:justify-between tw:items-center">
            <div class="tw:invisible">
              <v-btn icon variant="plain" size="x-small" @click="cancelDialogOpen = false">
                <icon-close class="tw:text-[18px] tw:text-white!" />
              </v-btn>
            </div>
            <div class="tw:text-[14px]! tw:text-white">لغو دعوت‌نامه لیگ</div>
            <div>
              <v-btn icon variant="plain" size="x-small" @click="cancelDialogOpen = false">
                <icon-close class="tw:text-[18px] tw:text-white!" />
              </v-btn>
            </div>
          </div>
        </v-card-title>

        <v-card-text class="tw:text-[15px]! tw:text-center!">
          آیا از لغو دعوت‌نامه ارسال‌شده برای تیم «<span class="tw:font-bold">{{ actionTarget?.team?.name }}</span>» در دوره «<span class="tw:font-bold">{{ actionTarget?.edition?.series?.name }}</span>» مطمئن هستید؟
        </v-card-text>

        <v-card-actions class="tw:justify-end!">
          <v-btn
            variant="text"
            class="tw:text-[12px]!"
            :disabled="requestStore.actionLoadingId !== null"
            @click="cancelDialogOpen = false"
          >
            انصراف
          </v-btn>
          <v-btn
            class="tw:bg-secondary-dark! tw:text-white! tw:rounded-md!"
            :loading="requestStore.actionLoadingId === actionTarget?.id"
            :disabled="requestStore.actionLoadingId !== null"
            @click="confirmCancel"
          >
            <icon-close class="tw:text-[18px]" />
            <span class="tw:mr-1! tw:text-[12px]! tw:px-2!">لغو دعوت‌نامه</span>
          </v-btn>
        </v-card-actions>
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
  { title: "جهت", key: "direction", align: "center", sortable: false },
  { title: "رده سنی", key: "ageCategory", align: "center", sortable: false },
  { title: "دوره لیگ", key: "edition", align: "center", sortable: false },
  { title: "فصل", key: "season", align: "center", sortable: false },
  { title: "ظرفیت دوره", key: "capacity", align: "center", sortable: false },
  { title: "درخواست‌کننده", key: "requester", align: "center", sortable: false },
  { title: "شماره تماس", key: "phone", align: "center", sortable: false },
  { title: "تاریخ ثبت", key: "createdAt", align: "center", sortable: false },
  { title: "بازیکنان واجد شرایط", key: "players", align: "center", sortable: false },
  { title: "وضعیت", key: "status", align: "center", sortable: false },
  { title: "عملیات", key: "actions", align: "center", sortable: false },
];

const directionOptions = [
  { label: "همه جهت‌ها", value: "ALL" },
  { label: "درخواست‌های باشگاه‌ها", value: "CLUB_REQUEST" },
  { label: "دعوت‌های ما", value: "ORGANIZER_INVITE" },
];

const canCancelInvite = computed(
  () =>
    hasPermission("league-teams.create") ||
    hasPermission("league-registrations.review"),
);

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

const VALID_DIRECTIONS = ["ALL", "CLUB_REQUEST", "ORGANIZER_INVITE"];
const parseDirection = (val: unknown): string => {
  if (typeof val === "string" && VALID_DIRECTIONS.includes(val)) return val;
  return "ALL";
};

const VALID_STATUSES = ["ALL", "PENDING", "APPROVED", "REJECTED", "CANCELED", "EXPIRED"];
const parseStatus = (val: unknown): string => {
  if (typeof val === "string" && VALID_STATUSES.includes(val)) return val;
  return "PENDING";
};

const filters = reactive({
  direction: parseDirection(route.query.direction),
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
    filters.direction !== "ALL" ||
    filters.status !== "PENDING" ||
    filters.seasonId !== null ||
    filters.seriesId !== null ||
    filters.editionId !== null ||
    filters.organizationId !== null ||
    Boolean(filters.search?.trim()),
);

let lastLoadedOptionsKey = "";

const hasWarningsOrLocks = (item: any): boolean =>
  (item.issues?.length ?? 0) > 0 ||
  (item.status === "PENDING" &&
    ((item.direction === "CLUB_REQUEST" &&
      Boolean(item.approveLock || item.rejectLock)) ||
      (item.direction === "ORGANIZER_INVITE" && Boolean(item.cancelLock))));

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
  if (filters.direction && filters.direction !== "ALL") {
    query.direction = filters.direction;
  }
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
  if (filters.direction && filters.direction !== "ALL") {
    params.direction = filters.direction;
  }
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
  filters.direction = "ALL";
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

// ─── Approve / Reject / Cancel Invite ──
const approveDialogOpen = ref(false);
const rejectDialogOpen = ref(false);
const cancelDialogOpen = ref(false);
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

const openCancelDialog = (item: any) => {
  if (item.cancelLock) return;
  actionTarget.value = item;
  cancelDialogOpen.value = true;
};

const confirmCancel = async () => {
  if (!actionTarget.value) return;
  const ok = await requestStore.cancelInvite(actionTarget.value.id);
  if (!ok) return;
  cancelDialogOpen.value = false;
  actionTarget.value = null;
  loadRequests();
  requestStore.getSummary();
};

watch(
  () => route.query,
  (q) => {
    filters.direction = parseDirection(q.direction);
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
