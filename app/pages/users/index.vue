<template>
  <div dir="rtl">
    <v-row v-if="!hasPermission('users.view')">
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
      <v-col>
        <!-- ── Top Bar ── -->
        <div class="tw:flex tw:items-center tw:justify-between tw:gap-2 tw:mb-3!">
          <v-btn
            v-if="hasPermission('users.create')"
            class="tw:bg-secondary-dark! tw:text-white! tw:rounded-md!"
            @click="openCreateDialog"
          >
            <icon-plus class="tw:text-[20px]" />
            <span class="tw:mr-1!">افزودن کاربر</span>
          </v-btn>
          <span v-else />
          <BackBtn />
        </div>

        <!-- ── Filters Card ── -->
        <v-card class="tw:rounded-xl! tw:mb-4!">
          <v-card-text>
            <v-row density="comfortable" class="align-center justify-space-between">
              <v-col cols="12" md="6" lg="5" xl="4">
                <v-text-field v-model="query" variant="outlined" density="compact" hide-details dir="rtl"
                  @update:model-value="onSearchChange">
                  <template #label>
                    <span class="tw:text-[12px]">جستجو</span>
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
              <v-col cols="6" md="3" lg="2" xl="2">
                <v-autocomplete v-model="selectedRole" :items="dropdownStore.roles" item-title="label" item-value="value"
                  variant="outlined" density="compact" hide-details clearable dir="rtl" no-data-text="موردی یافت نشد"
                  @update:model-value="onFilterChange">
                  <template #label>
                    <span class="tw:text-[12px]">نقش</span>
                  </template>
                </v-autocomplete>
              </v-col>
              <v-col cols="6" md="3" lg="2" xl="2">
                <v-autocomplete v-model="selectedStatus" :items="dropdownStore.userStatuses" item-title="label" item-value="value" variant="outlined" density="compact" hide-details clearable dir="rtl" no-data-text="موردی یافت نشد"
                  @update:model-value="onFilterChange">
                  <template #label>
                    <span class="tw:text-[12px]">وضعیت</span>
                  </template>
                </v-autocomplete>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>

        <!-- ─── Table ── -->
        <v-row>
          <v-col :cols="permissionsDrawerOpen && !isMobile ? 9 : 12">
            <v-card class="tw:rounded-xl!">
              <GeneralDataTable v-model:page="page" v-model:items-per-page="pageSize" :items="userStore.userList"
                :headers="tableHeaders" :items-length="totalItems" :loading="userStore.loading"
                @update-options="onOptionsChange">
                <template #item="{ item, index }">
                  <tr>
                    <td>
                      <div class="tw:flex tw:justify-center tw:text-nowrap!">
                        {{ (page - 1) * pageSize + index + 1 }}
                      </div>
                    </td>
                    <td>
                      <div class="tw:flex tw:items-center tw:justify-center tw:gap-2 tw:text-nowrap!">
                        <v-avatar size="28" color="grey-lighten-2">
                          <v-img v-if="item.avatarUrl" :src="item.avatarUrl" cover />
                          <icon-user v-else class="tw:text-[16px]" />
                        </v-avatar>
                        <span>{{ item.fullName }}</span>
                      </div>
                    </td>
                    <td>
                      <div class="tw:flex tw:justify-center tw:text-nowrap!">
                        <span v-if="item.status !== 'DELETED'">{{ item.phone || "—" }}</span>
                        <span v-else class="tw:text-color-lighter">
                          {{ item.archivedPhone ? `${item.archivedPhone} (آرشیو)` : "—" }}
                        </span>
                      </div>
                    </td>
                    <td>
                      <div class="tw:flex tw:justify-center tw:text-nowrap!">
                        <span v-if="item.status !== 'DELETED'">{{ item.email || "—" }}</span>
                        <span v-else class="tw:text-color-lighter">
                          {{ item.archivedEmail ? `${item.archivedEmail} (آرشیو)` : "—" }}
                        </span>
                      </div>
                    </td>
                    <td>
                      <div class="tw:flex tw:justify-center tw:text-nowrap!">
                        <span v-if="item.status !== 'DELETED'">{{ item.nationalId || "—" }}</span>
                        <span v-else class="tw:text-color-lighter">
                          {{ item.archivedNationalId ? `${item.archivedNationalId} (آرشیو)` : "—" }}
                        </span>
                      </div>
                    </td>
                    <td>
                      <div class="tw:flex tw:justify-center tw:text-nowrap!">
                        {{ item.birthDate }}
                      </div>
                    </td>

                    <td>
                      <div class="tw:flex tw:items-center tw:justify-center tw:text-nowrap! tw:flex-wrap tw:gap-1">
                        <v-chip v-for="role in getRoleLabels(item.roles)" :key="role" size="x-small" variant="tonal"
                          color="primary">
                          {{ role }}
                        </v-chip>
                        <v-chip v-if="getAdminLevelLabel(item)" size="x-small" variant="tonal" color="info">
                          {{ getAdminLevelLabel(item) }}
                        </v-chip>
                      </div>
                    </td>
                    <td>
                      <div class="tw:flex tw:justify-center tw:text-nowrap!">
                        <v-chip size="x-small" variant="tonal" :color="getUserStatusLabel(item.status).color">
                          {{ getUserStatusLabel(item.status).label }}
                        </v-chip>
                      </div>
                    </td>
                    <td>
                      <div class="tw:flex tw:justify-center tw:items-center">
                        <template v-if="item.status !== 'DELETED'">
                          <!-- Admin Toggle (SUPER_ADMIN only, hidden for SUPER_ADMIN targets) -->
                          <v-tooltip v-if="isSuperAdmin && item.adminLevel !== 'SUPER_ADMIN'" location="top">
                            <template #activator="{ props }">
                              <v-btn v-bind="props" size="x-small" variant="plain" rounded="pill"
                                @click="openToggleAdminDialog(item)">
                                <icon-user-circle class="tw:text-color-lighter tw:text-[21px]" />
                              </v-btn>
                            </template>
                            <span class="tw:text-xs tw:p-2">
                              {{
                                item.adminLevel
                                  ? "لغو دسترسی ادمین"
                                  : "تبدیل به ادمین"
                              }}
                            </span>
                          </v-tooltip>

                          <!-- Permissions (SUPER_ADMIN only, hidden for SUPER_ADMIN targets) -->
                          <v-tooltip v-if="isSuperAdmin && item.adminLevel === 'ADMIN'" location="top">
                            <template #activator="{ props }">
                              <v-btn v-bind="props" size="x-small" variant="plain" rounded="pill"
                                :loading="permissionsLoading && activePermissionsUser?.id === item.id"
                                :disabled="permissionsLoading || handlerStore.loadingBtn"
                                @click="openPermissionsDrawer(item)">
                                <icon-key class="tw:text-color-lighter tw:text-[21px]" />
                              </v-btn>
                            </template>
                            <span class="tw:text-xs tw:p-2">مدیریت دسترسی‌ها</span>
                          </v-tooltip>

                          <v-tooltip v-if="hasPermission('users.update')" location="top">
                            <template #activator="{ props }">
                              <v-btn v-bind="props" size="x-small" variant="plain" rounded="pill"
                                :loading="loadingEditId === item.id"
                                :disabled="loadingEditId !== null || handlerStore.loadingBtn"
                                @click="openEditDialog(item.id)">
                                <icon-edit-box class="tw:text-color-lighter tw:text-[21px]" />
                              </v-btn>
                            </template>
                            <span class="tw:text-xs tw:p-2">ویرایش</span>
                          </v-tooltip>

                          <v-tooltip v-if="hasPermission('users.reset_password')" location="top">
                            <template #activator="{ props }">
                              <v-btn v-bind="props" size="x-small" variant="plain" rounded="pill"
                                @click="openResetPasswordDialog(item)">
                                <icon-lock class="tw:text-color-lighter tw:text-[21px]" />
                              </v-btn>
                            </template>
                            <span class="tw:text-xs tw:p-2">بازنشانی رمز عبور</span>
                          </v-tooltip>

                          <v-tooltip v-if="hasPermission('users.delete')" location="top">
                            <template #activator="{ props }">
                              <span v-bind="props">
                                <v-btn size="x-small" variant="plain" rounded="pill"
                                  :disabled="!!item.lock" @click="confirmDelete(item)">
                                  <icon-trash class="tw:text-color-lighter tw:text-[21px]" />
                                </v-btn>
                              </span>
                            </template>
                            <span class="tw:text-xs tw:p-2">{{ item.lock?.message ?? "حذف" }}</span>
                          </v-tooltip>
                        </template>
                        <template v-else>
                          <v-tooltip v-if="hasPermission('users.restore')" location="top">
                            <template #activator="{ props }">
                              <v-btn v-bind="props" size="x-small" variant="plain" rounded="pill"
                                :loading="restoreLoading && restoreTarget?.id === item.id"
                                :disabled="restoreLoading || handlerStore.loadingBtn"
                                @click="openRestoreDialog(item)">
                                <icon-refresh class="tw:text-color-lighter tw:text-[21px]" />
                              </v-btn>
                            </template>
                            <span class="tw:text-xs tw:p-2">بازیابی کاربر</span>
                          </v-tooltip>
                          <span v-else class="tw:text-color-lighter tw:text-[12px]">—</span>
                        </template>
                      </div>
                    </td>
                  </tr>
                </template>
              </GeneralDataTable>
            </v-card>
          </v-col>
          <v-col v-if="permissionsDrawerOpen && !isMobile" cols="3">
            <v-card class="tw:rounded-lg!">
              <div class="">
                <div class="tw:flex tw:justify-between tw:items-center tw:mb-4! tw:p-4!">
                  <div class="tw:flex tw:items-center tw:gap-1">
                    <icon-user class="tw:text-[18px] tw:text-gray-700! tw:dark:text-gray-300!"/>
                    <div class="tw:text-[14px] tw:text-gray-700! tw:dark:text-gray-300! tw:font-medium!">
                      دسترسی‌های {{ activePermissionsUser?.fullName }}
                    </div>
                  </div>

                  <button @click="permissionsDrawerOpen = false">
                    <icon-close class="tw:text-[22px] tw:text-gray-600! tw:dark:text-gray-300!" />
                  </button>
                </div>

                <div v-if="permissionsLoading" class="tw:flex tw:justify-center tw:py-8">
                  <v-progress-circular indeterminate color="primary" />
                </div>

                <div v-else class="tw:max-h-[70vh]! tw:overflow-y-auto!">
                  <v-expansion-panels variant="accordion" multiple>
                    <v-expansion-panel v-for="group in permissionCatalog" :key="group.title" :title="group.title">
                      <v-expansion-panel-text>
                        <div class="tw:flex tw:flex-col tw:gap-2">
                          <div v-for="perm in group.permissions" :key="perm.code">
                            <v-tooltip location="top" :disabled="!isPermissionLocked(perm.code)">
                              <template #activator="{ props }">
                                <div v-bind="props">
                                  <v-checkbox :model-value="checkedPermissions.includes(perm.code)"
                                    :disabled="isPermissionLocked(perm.code)" density="compact" hide-details
                                    @update:model-value="togglePermission(perm.code)">
                                    <template #label>
                                      <span class="tw:text-[13px]">{{ perm.label }}</span>
                                    </template>
                                  </v-checkbox>
                                </div>
                              </template>
                              <span class="tw:text-xs tw:p-2">{{ lockHint(perm.code) }}</span>
                            </v-tooltip>
                          </div>
                        </div>
                      </v-expansion-panel-text>
                    </v-expansion-panel>
                  </v-expansion-panels>
                </div>

                <div v-if="!permissionsLoading" class="tw:mt-4! tw:p-4!">
                  <v-btn block class="tw:bg-secondary-dark! tw:text-white! tw:rounded-md!"
                    :loading="handlerStore.loadingBtn" :disabled="handlerStore.loadingBtn" @click="onPermissionsSubmit">
                    <icon-check class="tw:text-[18px]" />
                    <span class="tw:mr-1!">ذخیره</span>
                  </v-btn>
                </div>
              </div>
            </v-card>
          </v-col>
        </v-row>

      </v-col>

      <!-- ─── Permissions Panel (desktop inline) ── -->

    </v-row>

    <!-- ─── Delete Confirm Dialog ── -->
    <v-dialog v-model="deleteDialogOpen" max-width="400" dir="rtl" class="blur-dialog">
      <v-card rounded="lg">
        <v-card-title class="tw:bg-secondary-dark tw:dark:bg-primary-dark! tw:mb-3!">
          <div class="tw:flex tw:justify-between tw:items-center">
            <div class="tw:invisible">
              <v-btn icon variant="plain" size="x-small" @click="deleteDialogOpen = false">
                <icon-close class="tw:text-[18px] tw:text-white!" />
              </v-btn>
            </div>
            <div class="tw:text-[14px]! tw:text-white">حذف کاربر</div>
            <div>
              <v-btn icon variant="plain" size="x-small" @click="deleteDialogOpen = false">
                <icon-close class="tw:text-[18px] tw:text-white!" />
              </v-btn>
            </div>
          </div>
        </v-card-title>
        <v-card-text class="tw:text-[16px]! tw:text-center!">
          آیا از حذف «{{ deleteTarget?.fullName }}» مطمئن هستید؟
        </v-card-text>
        <v-card-actions class="tw:justify-end!">
          <v-btn variant="text" @click="deleteDialogOpen = false" class="tw:text-[12px]!">
            انصراف
          </v-btn>
          <v-btn class="tw:bg-secondary-dark! tw:text-white! tw:rounded-md!" :loading="handlerStore.loadingBtn"
            :disabled="handlerStore.loadingBtn" @click="onDeleteConfirm">
            <icon-trash class="tw:text-[18px]" />
            <span class="tw:mr-1! tw:text-[12px]! tw:px-2!">حذف</span>
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- ─── Restore User Dialog ── -->
    <v-dialog v-model="restoreDialogOpen" max-width="560" dir="rtl" class="blur-dialog">
      <v-card rounded="lg">
        <v-card-title class="tw:bg-secondary-dark tw:dark:bg-primary-dark! tw:mb-3!">
          <div class="tw:flex tw:justify-between tw:items-center">
            <div class="tw:invisible">
              <v-btn icon variant="plain" size="x-small" @click="restoreDialogOpen = false">
                <icon-close class="tw:text-[18px] tw:text-white!" />
              </v-btn>
            </div>
            <div class="tw:text-[14px]! tw:text-white">بازیابی کاربر</div>
            <div>
              <v-btn icon variant="plain" size="x-small" @click="restoreDialogOpen = false">
                <icon-close class="tw:text-[18px] tw:text-white!" />
              </v-btn>
            </div>
          </div>
        </v-card-title>

        <v-card-text>
          <div v-if="restoreLoading" class="tw:flex tw:justify-center tw:py-8">
            <v-progress-circular indeterminate color="primary" />
          </div>

          <div v-else class="tw:flex tw:flex-col tw:gap-4">
            <div class="tw:text-[14px]">
              بازیابی حساب کاربری «<span class="tw:font-bold">{{ restoreTarget?.fullName }}</span>»
            </div>

            <v-alert
              v-if="!hasRestoreConflicts && !hasMissingRestoreFields"
              type="info"
              variant="tonal"
              density="compact"
            >
              <span class="tw:text-[12px]">
                هیچ تداخلی وجود ندارد؛ کاربر با اطلاعات قبلی خود بازیابی می‌شود.
              </span>
            </v-alert>

            <v-alert
              v-else
              type="warning"
              variant="tonal"
              density="compact"
            >
              <span class="tw:text-[12px]">
                برخی از اطلاعات قبلی این کاربر در حال حاضر در اختیار کاربر دیگری است یا ثبت نشده است. لطفاً برای موارد مشخص‌شده مقدار جدید وارد کنید.
              </span>
            </v-alert>

            <div class="tw:flex tw:flex-col tw:gap-1">
              <v-text-field v-model="restoreForm.phone" variant="outlined" density="compact" hide-details
                :rules="[(v: string) => !!v || '']">
                <template #label>
                  <span class="tw:text-[12px]">شماره موبایل</span>
                  <span class="tw:text-red-900 tw:dark:text-red-400 tw:text-[10px]">(الزامی)</span>
                </template>
              </v-text-field>
              <div v-if="restoreDetail?.restoreConflicts?.phone" class="tw:text-[11px] tw:text-red-600 tw:dark:text-red-400">
                مقدار قبلی ({{ restoreDetail.archivedPhone }}) الان در اختیار «{{ restoreDetail.restoreConflicts.phone.fullName }}» (شناسه #{{ restoreDetail.restoreConflicts.phone.userId }}) است — مقدار جدید وارد کنید.
              </div>
            </div>

            <div class="tw:flex tw:flex-col tw:gap-1">
              <v-text-field v-model="restoreForm.email" variant="outlined" density="compact" hide-details
                :rules="[(v: string) => !!v || '']">
                <template #label>
                  <span class="tw:text-[12px]">ایمیل</span>
                  <span class="tw:text-red-900 tw:dark:text-red-400 tw:text-[10px]">(الزامی)</span>
                </template>
              </v-text-field>
              <div v-if="restoreDetail?.restoreConflicts?.email" class="tw:text-[11px] tw:text-red-600 tw:dark:text-red-400">
                مقدار قبلی ({{ restoreDetail.archivedEmail }}) الان در اختیار «{{ restoreDetail.restoreConflicts.email.fullName }}» (شناسه #{{ restoreDetail.restoreConflicts.email.userId }}) است — مقدار جدید وارد کنید.
              </div>
            </div>

            <div class="tw:flex tw:flex-col tw:gap-1">
              <v-text-field v-model="restoreForm.nationalId" maxlength="10" variant="outlined" density="compact" hide-details
                :rules="[(v: string) => !!v || '']">
                <template #label>
                  <span class="tw:text-[12px]">کد ملی</span>
                  <span class="tw:text-red-900 tw:dark:text-red-400 tw:text-[10px]">(الزامی)</span>
                </template>
              </v-text-field>
              <div v-if="restoreDetail?.restoreConflicts?.nationalId" class="tw:text-[11px] tw:text-red-600 tw:dark:text-red-400">
                مقدار قبلی ({{ restoreDetail.archivedNationalId }}) الان در اختیار «{{ restoreDetail.restoreConflicts.nationalId.fullName }}» (شناسه #{{ restoreDetail.restoreConflicts.nationalId.userId }}) است — مقدار جدید وارد کنید.
              </div>
              <div v-else-if="!restoreDetail?.archivedNationalId" class="tw:text-[11px] tw:text-amber-600 tw:dark:text-amber-400">
                برای این کاربر کد ملی قبلی ثبت نشده بود؛ وارد کردن کد ملی ۱۰ رقمی الزامی است.
              </div>
            </div>
          </div>
        </v-card-text>

        <v-card-actions class="tw:justify-end! tw:px-4! tw:pb-4!">
          <v-btn variant="text" @click="restoreDialogOpen = false" class="tw:text-[12px]!">
            انصراف
          </v-btn>
          <v-btn class="tw:bg-secondary-dark! tw:text-white! tw:rounded-md! tw:px-4!"
            :loading="handlerStore.loadingBtn" :disabled="handlerStore.loadingBtn || restoreLoading"
            @click="onRestoreConfirm">
            <icon-refresh class="tw:text-[18px]" />
            <span class="tw:mr-1! tw:text-[12px]! tw:px-2!">بازیابی</span>
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- ─── Reset Password Dialog ── -->
    <v-dialog v-model="resetPasswordDialogOpen" max-width="400" dir="rtl" class="blur-dialog">
      <v-card rounded="lg">
        <v-card-title class="tw:bg-secondary-dark tw:dark:bg-primary-dark! tw:mb-3!">
          <div class="tw:flex tw:justify-between tw:items-center">
            <div class="tw:invisible">
              <v-btn icon variant="plain" size="x-small" @click="resetPasswordDialogOpen = false">
                <icon-close class="tw:text-[18px] tw:text-white!" />
              </v-btn>
            </div>
            <div class="tw:text-[14px]! tw:text-white">بازنشانی رمز عبور</div>
            <div>
              <v-btn icon variant="plain" size="x-small" @click="resetPasswordDialogOpen = false">
                <icon-close class="tw:text-[18px] tw:text-white!" />
              </v-btn>
            </div>
          </div>
        </v-card-title>
        <v-card-text>
          <div class="tw:text-[14px]! tw:text-center! tw:mb-5!">
            بازنشانی رمز عبور برای «{{ resetPasswordTarget?.fullName }}»
          </div>
          <v-text-field v-model="newPassword" variant="outlined" density="compact"
            :type="showNewPassword ? 'text' : 'password'"
            :append-inner-icon="showNewPassword ? 'mdi-eye-off' : 'mdi-eye'"
            @click:append-inner="showNewPassword = !showNewPassword" hide-details dir="rtl">
            <template #label>
              <span class="tw:text-[12px]">رمز عبور جدید</span>
              <span class="tw:text-red-900 tw:dark:text-red-400 tw:text-[10px]">
                (الزامی)
              </span>
            </template>
          </v-text-field>
        </v-card-text>
        <v-card-actions class="tw:justify-end!">
          <v-btn variant="text" @click="resetPasswordDialogOpen = false" class="tw:text-[12px]!">
            انصراف
          </v-btn>
          <v-btn class="tw:bg-secondary-dark! tw:text-white! tw:rounded-md!" :loading="handlerStore.loadingBtn"
            :disabled="handlerStore.loadingBtn || !newPassword" @click="onResetPasswordConfirm">
            <icon-lock class="tw:text-[18px]" />
            <span class="tw:mr-1! tw:text-[12px]! tw:px-2!">بازنشانی</span>
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- ─── Admin Toggle Confirm Dialog ── -->
    <v-dialog v-model="toggleAdminDialogOpen" max-width="400" dir="rtl" class="blur-dialog">
      <v-card rounded="lg">
        <v-card-title class="tw:bg-secondary-dark tw:dark:bg-primary-dark! tw:mb-3!">
          <div class="tw:flex tw:justify-between tw:items-center">
            <div class="tw:invisible">
              <v-btn icon variant="plain" size="x-small" @click="toggleAdminDialogOpen = false">
                <icon-close class="tw:text-[18px] tw:text-white!" />
              </v-btn>
            </div>
            <div class="tw:text-[14px]! tw:text-white">
              {{
                toggleAdminTarget?.adminLevel
                  ? "لغو دسترسی ادمین"
                  : "تبدیل به ادمین"
              }}
            </div>
            <div>
              <v-btn icon variant="plain" size="x-small" @click="toggleAdminDialogOpen = false">
                <icon-close class="tw:text-[18px] tw:text-white!" />
              </v-btn>
            </div>
          </div>
        </v-card-title>
        <v-card-text class="tw:text-[16px]! tw:text-center!">
          آیا مطمئنید می‌خواهید {{ toggleAdminTarget?.fullName }} را
          {{
            toggleAdminTarget?.adminLevel
              ? "از حالت ادمین خارج کنید"
              : "ادمین کنید"
          }}؟
        </v-card-text>
        <v-card-actions class="tw:justify-end!">
          <v-btn variant="text" @click="toggleAdminDialogOpen = false" class="tw:text-[12px]!">
            انصراف
          </v-btn>
          <v-btn class="tw:bg-secondary-dark! tw:text-white! tw:rounded-md!" :loading="handlerStore.loadingBtn"
            :disabled="handlerStore.loadingBtn" @click="onToggleAdminConfirm">
            <icon-check class="tw:text-[18px]" />
            <span class="tw:mr-1! tw:text-[12px]! tw:px-2!">تایید</span>
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- ─── Add / Edit Dialog ── -->
    <v-dialog v-model="dialogOpen" max-width="1200" dir="rtl" class="blur-dialog">
      <v-card rounded="lg">
        <v-card-title class="tw:bg-secondary-dark tw:dark:bg-primary-dark! tw:mb-3!">
          <div class="tw:flex tw:justify-between tw:items-center">
            <div class="tw:invisible">
              <v-btn icon variant="plain" size="x-small" @click="dialogOpen = false">
                <icon-close class="tw:text-[18px] tw:text-white!" />
              </v-btn>
            </div>
            <div class="tw:text-[14px]! tw:text-white">
              {{ dialogMode === "create" ? "افزودن کاربر" : "ویرایش کاربر" }}
            </div>
            <div>
              <v-btn icon variant="plain" size="x-small" @click="dialogOpen = false">
                <icon-close class="tw:text-[18px] tw:text-white!" />
              </v-btn>
            </div>
          </div>
        </v-card-title>

        <v-card-text>
          <div v-if="dialogMode === 'edit' && userStore.loading" class="tw:flex tw:justify-center tw:py-8">
            <v-progress-circular indeterminate color="primary" />
          </div>

          <v-form v-else ref="formRef">
            <v-row>
              <v-col cols="12" md="6" lg="4" xl="3">
                <v-text-field v-model="form.fullName" variant="outlined" density="compact" hide-details
                  :rules="[(v: string) => !!v || '']">
                  <template #label>
                    <span class="tw:text-[12px]">نام کامل</span>
                    <span class="tw:text-red-900 tw:dark:text-red-400 tw:text-[10px]">
                      (الزامی)
                    </span>
                  </template>
                </v-text-field>
              </v-col>
              <v-col cols="12" md="6" lg="4" xl="3">
                <v-text-field v-model="form.phone" variant="outlined" density="compact" hide-details
                  :rules="[(v: string) => !!v || '']">
                  <template #label>
                    <span class="tw:text-[12px]">موبایل</span>
                    <span class="tw:text-red-900 tw:dark:text-red-400 tw:text-[10px]">
                      (الزامی)
                    </span>
                  </template>
                </v-text-field>
              </v-col>
              <v-col cols="12" md="6" lg="4" xl="3">
                <v-text-field v-model="form.email" variant="outlined" density="compact" hide-details
                  :rules="[(v: string) => !!v || '']">
                  <template #label>
                    <span class="tw:text-[12px]">ایمیل</span>
                    <span class="tw:text-red-900 tw:dark:text-red-400 tw:text-[10px]">
                      (الزامی)
                    </span>
                  </template>
                </v-text-field>
              </v-col>
              <v-col cols="12" md="6" lg="4" xl="3">
                <div class="tw:relative!">
                  <label v-if="form.birthDate" for="birthDate"
                    class="tw:text-[11px] tw:absolute! tw:bg-white! tw:dark:bg-primary-dark! tw:start-3 tw:-top-1.75 tw:z-10! tw-text-color-reverse">تاریخ
                    تولد</label>
                  <date-picker v-model="form.birthDate" id="birthDate" simple placeholder="تاریخ تولد"
                    format="jYYYY/jMM/jDD" display-format="jYYYY/jMM/jDD"
                    class="default-scroll tw:text-gray-300! tw:text-[14px]! tw:text-center!" color="#1d202e" />
                </div>
              </v-col>
              <v-col cols="12" md="6" lg="4" xl="3">
                <v-text-field v-model="form.nationalId" maxlength="10" variant="outlined" density="compact" hide-details
                  :rules="[(v: string) => !!v || '']">
                  <template #label>
                    <span class="tw:text-[12px]">کد ملی</span>
                    <span class="tw:text-red-900 tw:dark:text-red-400 tw:text-[10px]">
                      (الزامی)
                    </span>
                  </template>
                </v-text-field>
              </v-col>
              <v-col cols="12" md="6" lg="4" xl="3" v-if="dialogMode === 'create'">
                <v-text-field v-model="form.password" variant="outlined" density="compact"
                  :type="showCreatePassword ? 'text' : 'password'" :append-inner-icon="showCreatePassword ? 'mdi-eye-off' : 'mdi-eye'
                    " @click:append-inner="showCreatePassword = !showCreatePassword" hide-details
                  :rules="[(v: string) => !!v || '']">
                  <template #label>
                    <span class="tw:text-[12px]">رمز عبور</span>
                    <span class="tw:text-red-900 tw:dark:text-red-400 tw:text-[10px]">
                      (الزامی)
                    </span>
                  </template>
                </v-text-field>
              </v-col>
              <v-col cols="12" md="6" lg="4" xl="3">
                <v-autocomplete v-model="form.roles" :items="dropdownStore.roles" item-title="label" item-value="value"
                  multiple chips closable-chips variant="outlined" density="compact" hide-details
                  >
                  <template #label>
                    <span class="tw:text-[12px]">نقش‌ها</span>
                  </template>
                </v-autocomplete>
              </v-col>
            </v-row>
          </v-form>
        </v-card-text>

        <v-card-actions class="tw:justify-end! tw:px-4! tw:pb-4!">
          <v-btn variant="text" @click="dialogOpen = false" class="tw:text-[12px]!">
            انصراف
          </v-btn>
          <v-btn class="tw:bg-secondary-dark! tw:text-white! tw:rounded-md! tw:px-4!" :loading="handlerStore.loadingBtn"
            :disabled="handlerStore.loadingBtn" @click="onDialogSubmit">
            <icon-check class="tw:text-[18px]" />
            <span class="tw:mr-1! tw:text-[12px]! tw:px-2!">{{
              dialogMode === "create" ? "افزودن" : "ذخیره"
            }}</span>
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- ─── Permissions Dialog (mobile) ── -->
    <v-dialog v-if="isMobile" v-model="permissionsDrawerOpen" max-width="400" dir="rtl" class="blur-dialog" scrollable>
      <v-card rounded="lg">
        <v-card-title class="tw:bg-secondary-dark tw:dark:bg-primary-dark! tw:mb-3!">
          <div class="tw:flex tw:justify-between tw:items-center">
            <div class="tw:invisible">
              <v-btn icon variant="plain" size="x-small" @click="permissionsDrawerOpen = false">
                <icon-close class="tw:text-[18px] tw:text-white!" />
              </v-btn>
            </div>
            <div class="tw:text-[14px]! tw:text-white">
              دسترسی‌های {{ activePermissionsUser?.fullName }}
            </div>
            <div>
              <v-btn icon variant="plain" size="x-small" @click="permissionsDrawerOpen = false">
                <icon-close class="tw:text-[18px] tw:text-white!" />
              </v-btn>
            </div>
          </div>
        </v-card-title>

        <v-card-text>
          <div v-if="permissionsLoading" class="tw:flex tw:justify-center tw:py-8">
            <v-progress-circular indeterminate color="primary" />
          </div>

          <v-expansion-panels v-else variant="accordion" multiple>
            <v-expansion-panel v-for="group in permissionCatalog" :key="group.title" :title="group.title">
              <v-expansion-panel-text>
                <div class="tw:flex tw:flex-col tw:gap-2">
                  <div v-for="perm in group.permissions" :key="perm.code">
                    <v-tooltip location="top" :disabled="!isPermissionLocked(perm.code)">
                      <template #activator="{ props }">
                        <div v-bind="props">
                          <v-checkbox :model-value="checkedPermissions.includes(perm.code)"
                            :disabled="isPermissionLocked(perm.code)" density="compact" hide-details
                            @update:model-value="togglePermission(perm.code)">
                            <template #label>
                              <span class="tw:text-[13px]">{{ perm.label }}</span>
                            </template>
                          </v-checkbox>
                        </div>
                      </template>
                      <span class="tw:text-xs tw:p-2">{{ lockHint(perm.code) }}</span>
                    </v-tooltip>
                  </div>
                </div>
              </v-expansion-panel-text>
            </v-expansion-panel>
          </v-expansion-panels>
        </v-card-text>

        <v-card-actions class="tw:justify-end!">
          <v-btn variant="text" @click="permissionsDrawerOpen = false" class="tw:text-[12px]!">
            انصراف
          </v-btn>
          <v-btn class="tw:bg-secondary-dark! tw:text-white! tw:rounded-md!" :loading="handlerStore.loadingBtn"
            :disabled="handlerStore.loadingBtn" @click="onPermissionsSubmit">
            <icon-check class="tw:text-[18px]" />
            <span class="tw:mr-1! tw:text-[12px]! tw:px-2!">ذخیره</span>
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
import { useUserStore } from "~/store/user";
import { useDropdownStore } from "~/store/dropdown";
import { useHandlerStore } from "~/store/handler";
import { useDisplay } from "vuetify";

const userStore = useUserStore();
const dropdownStore = useDropdownStore();
const handlerStore = useHandlerStore();
const { mobile } = useDisplay();
const isMobile = computed(() => mobile.value);

const { setPageTitle } = usePageTitle();
watchEffect(() => {
  setPageTitle("مدیریت کاربران");
});

// ─── Permissions (in-memory session, SUPER_ADMIN bypasses via adminLevel) ──
const { hasPermission, isSuperAdmin } = usePermission();

// ─── Pagination ──
const page = ref<number>(1);
const pageSize = ref<number>(10);
const totalItems = computed(() => userStore.userListMeta?.total ?? 0);

// ─── Search & Filters ──
const query = ref<string>("");
const selectedRole = ref<string | null>(null);
const selectedStatus = ref<string | null>(null);
let searchTimeout: ReturnType<typeof setTimeout> | null = null;

const onSearchChange = () => {
  if (searchTimeout) clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    page.value = 1;
    loadUsers();
  }, 300);
};

const onPageSizeChange = () => {
  page.value = 1;
  loadUsers();
};

const onFilterChange = () => {
  page.value = 1;
  loadUsers();
};

// ─── Table Headers ──
const tableHeaders = [
  {
    title: "ردیف",
    key: "index",
    sortable: false,
    width: "60px",
    align: "center" as const,
  },
  {
    title: "نام کامل",
    key: "fullName",
    sortable: false,
    align: "center" as const,
  },
  { title: "موبایل", key: "phone", sortable: false, align: "center" as const },
  { title: "ایمیل", key: "email", sortable: false, align: "center" as const },
  { title: "کد ملی", key: "nationalId", sortable: false, align: "center" as const },
  {
    title: "تاریخ تولد",
    key: "birthDate",
    sortable: false,
    align: "center" as const,
  },
  { title: "نقش‌ها", key: "roles", sortable: false, align: "center" as const },
  { title: "وضعیت", key: "status", sortable: false, align: "center" as const },
  {
    title: "عملیات",
    key: "actions",
    sortable: false,
    align: "center" as const,
  },
];

// ─── Helpers ──
// Domain roles only — ADMIN / SUPER_ADMIN live in `adminLevel`, not `roles`.
const getRoleLabels = (roleValues: string[]): string[] => {
  if (!roleValues || !Array.isArray(roleValues)) return [];
  const map: Record<string, string> = {
    PLAYER: "بازیکن",
    COACH: "مربی",
    REFEREE: "داور"
  };
  return roleValues.map((val) => map[val] ?? val);
};

const getAdminLevelLabel = (item: any): string => {
  if (item?.adminLevel === "SUPER_ADMIN") return "مدیر کل";
  if (item?.adminLevel === "ADMIN") return "ادمین";
  return "";
};

const getUserStatusLabel = (
  status: string,
): { label: string; color: string } => {
  const map: Record<string, { label: string; color: string }> = {
    ACTIVE: { label: "فعال", color: "success" },
    INACTIVE: { label: "غیر فعال", color: "warning" },
    SUSPENDED: { label: "مسدود", color: "error" },
    DELETED: { label: "حذف شده", color: "error" },
  };
  return map[status] ?? { label: status, color: "default" };
};

const paginationMeta = (page: number, pageSize: number, totalItems: number) => {
  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, totalItems);

  return `نمایش ${start} تا ${end} از ${totalItems} مورد`;
};

// ─── Data Loading ──
const loadUsers = () => {
  const params: any = {
    page: page.value,
    pageSize: pageSize.value,
  };
  if (query.value) params.query = query.value;
  if (selectedRole.value) params.role = selectedRole.value;
  if (selectedStatus.value) params.status = selectedStatus.value;

  userStore.getUsers(params);
};

const onOptionsChange = (options: { page: number; itemsPerPage: number }) => {
  page.value = options.page;
  pageSize.value = options.itemsPerPage;
  loadUsers();
};

// ─── Delete ──
const deleteDialogOpen = ref<boolean>(false);
const deleteTarget = ref<any>(null);

const confirmDelete = (item: any) => {
  if (item.lock) return;
  deleteTarget.value = item;
  deleteDialogOpen.value = true;
};

const onDeleteConfirm = () => {
  if (!deleteTarget.value) return;
  userStore.deleteUser(deleteTarget.value.id).then((ok) => {
    if (!ok) return;
    deleteDialogOpen.value = false;
    deleteTarget.value = null;
    loadUsers();
  });
};

// ─── Restore ──
const restoreDialogOpen = ref<boolean>(false);
const restoreLoading = ref<boolean>(false);
const restoreTarget = ref<any>(null);
const restoreDetail = ref<any>(null);
const restoreForm = reactive({
  phone: "",
  email: "",
  nationalId: "",
});

const hasRestoreConflicts = computed(() => {
  const c = restoreDetail.value?.restoreConflicts;
  return Boolean(c?.phone || c?.email || c?.nationalId);
});

const hasMissingRestoreFields = computed(() => {
  const d = restoreDetail.value;
  if (!d) return false;
  return !d.archivedPhone || !d.archivedEmail || !d.archivedNationalId;
});

const openRestoreDialog = (item: any) => {
  if (restoreLoading.value) return;
  restoreTarget.value = item;
  restoreDetail.value = null;
  userStore.userDetail = null;
  restoreForm.phone = "";
  restoreForm.email = "";
  restoreForm.nationalId = "";
  restoreLoading.value = true;
  restoreDialogOpen.value = true;

  userStore
    .getUserById(item.id)
    .then(() => {
      const detail = userStore.userDetail;
      if (detail?.id !== item.id) {
        restoreDialogOpen.value = false;
        return;
      }
      restoreDetail.value = detail;
      const conflicts = detail.restoreConflicts;
      restoreForm.phone = conflicts?.phone ? "" : (detail.archivedPhone ?? "");
      restoreForm.email = conflicts?.email ? "" : (detail.archivedEmail ?? "");
      restoreForm.nationalId = conflicts?.nationalId ? "" : (detail.archivedNationalId ?? "");
    })
    .finally(() => {
      restoreLoading.value = false;
    });
};

const onRestoreConfirm = () => {
  if (!restoreTarget.value) return;
  const phone = restoreForm.phone.trim();
  const email = restoreForm.email.trim();
  const nationalId = restoreForm.nationalId.trim();

  if (!phone || !email || !nationalId) {
    handlerStore.setError("لطفا تمام فیلدهای الزامی را پر کنید.");
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    handlerStore.setError("فرمت ایمیل معتبر نیست.");
    return;
  }
  if (!/^\d{10}$/.test(nationalId)) {
    handlerStore.setError("کد ملی باید دقیقاً ۱۰ رقم عددی باشد.");
    return;
  }

  userStore
    .restoreUser(restoreTarget.value.id, { phone, email, nationalId })
    .then((ok) => {
      if (!ok) return;
      restoreDialogOpen.value = false;
      restoreTarget.value = null;
      restoreDetail.value = null;
      loadUsers();
    });
};

// ─── Reset Password ──
const resetPasswordDialogOpen = ref<boolean>(false);
const resetPasswordTarget = ref<any>(null);
const newPassword = ref<string>("");
const showNewPassword = ref<boolean>(false);

const openResetPasswordDialog = (item: any) => {
  resetPasswordTarget.value = item;
  newPassword.value = "";
  showNewPassword.value = false;
  resetPasswordDialogOpen.value = true;
};

const onResetPasswordConfirm = () => {
  if (!newPassword.value) {
    handlerStore.setError("لطفا رمز عبور جدید را وارد کنید.");
    return;
  }
  if (newPassword.value.length < 8) {
    handlerStore.setError("رمز عبور جدید باید حداقل ۸ کاراکتر باشد.");
    return;
  }

  userStore
    .resetPassword(resetPasswordTarget.value.id, newPassword.value)
    .then((ok) => {
      if (!ok) return;
      resetPasswordDialogOpen.value = false;
      resetPasswordTarget.value = null;
      newPassword.value = "";
    });
};

// ─── Admin Toggle ──
const toggleAdminDialogOpen = ref<boolean>(false);
const toggleAdminTarget = ref<any>(null);

const openToggleAdminDialog = (item: any) => {
  toggleAdminTarget.value = item;
  toggleAdminDialogOpen.value = true;
};

const onToggleAdminConfirm = () => {
  if (!toggleAdminTarget.value) return;
  const nextIsAdmin = !toggleAdminTarget.value.adminLevel;

  userStore.setAdminStatus(toggleAdminTarget.value.id, nextIsAdmin).then(() => {
    loadUsers();
    toggleAdminDialogOpen.value = false;
  });
};

// ─── Permissions Drawer ──
const permissionsDrawerOpen = ref<boolean>(false);
const permissionsLoading = ref<boolean>(false);
const activePermissionsUser = ref<{
  id: number | string;
  fullName: string;
} | null>(null);
const permissionCatalog = ref<
  {
    title: string;
    permissions: { code: string; label: string; requires: string[] }[];
  }[]
>([]);
const checkedPermissions = ref<string[]>([]);

// ─── Permission dependencies ──
type CatalogItem = { code: string; label: string; requires: string[] };

const permissionItems = computed<CatalogItem[]>(() =>
  permissionCatalog.value.flatMap((g) => g.permissions as CatalogItem[]),
);
const labelByCode = computed(
  () => new Map(permissionItems.value.map((p) => [p.code, p.label])),
);
const requiresByCode = computed(
  () => new Map(permissionItems.value.map((p) => [p.code, p.requires ?? []])),
);

// Codes plus all their transitive prerequisites (no duplicates).
const closure = (codes: string[]): string[] => {
  const result = new Set<string>();
  const queue = [...codes];
  while (queue.length) {
    const code = queue.pop()!;
    if (result.has(code)) continue;
    result.add(code);
    queue.push(...(requiresByCode.value.get(code) ?? []));
  }
  return [...result];
};

// Other checked permissions that depend on this code.
const dependentsOf = (code: string): string[] =>
  checkedPermissions.value.filter(
    (c) => c !== code && closure([c]).includes(code),
  );

const isPermissionLocked = (code: string) => dependentsOf(code).length > 0;

const lockHint = (code: string) =>
  `لازمه‌ی: ${dependentsOf(code)
    .map((c) => labelByCode.value.get(c) ?? c)
    .join("، ")}`;

const openPermissionsDrawer = (user: any) => {
  if (permissionsLoading.value) return;
  activePermissionsUser.value = { id: user.id, fullName: user.fullName };
  permissionsDrawerOpen.value = true;
  permissionsLoading.value = true;

  Promise.all([
    userStore.getPermissionCatalog(),
    userStore.getUserPermissions(user.id),
  ])
    .then(([catalogRes, userPermissions]) => {
      permissionCatalog.value = catalogRes;
      // Permissions stored without their prerequisites are effective anyway,
      // so they are shown as checked too. Must run after the catalog is set.
      checkedPermissions.value = closure(userPermissions);
    })
    .finally(() => {
      permissionsLoading.value = false;
    });
};

const togglePermission = (code: string) => {
  const idx = checkedPermissions.value.indexOf(code);
  if (idx !== -1) {
    if (isPermissionLocked(code)) return; // the checkbox is disabled in the UI too
    checkedPermissions.value.splice(idx, 1);
    return;
  }
  const needed = closure([code]).filter(
    (c) => c !== code && !checkedPermissions.value.includes(c),
  );
  checkedPermissions.value.push(code, ...needed);
  if (needed.length) {
    handlerStore.setInfo(
      `برای «${labelByCode.value.get(code) ?? code}» دسترسی‌های «${needed
        .map((c) => labelByCode.value.get(c) ?? c)
        .join("، ")}» هم لازم است و به‌صورت خودکار اضافه شد.`,
    );
  }
};

const onPermissionsSubmit = () => {
  if (!activePermissionsUser.value) return;
  userStore
    .replaceUserPermissions(activePermissionsUser.value.id, [
      ...checkedPermissions.value,
    ])
    .then(() => {
      permissionsDrawerOpen.value = false;
      activePermissionsUser.value = null;
    });
};

// ─── Add / Edit Dialog ──
const dialogOpen = ref<boolean>(false);
const dialogMode = ref<"create" | "edit">("create");
const editingId = ref<number | null>(null);
const formRef = ref<any>(null);

const defaultForm = () => ({
  fullName: null,
  phone: null,
  email: null,
  birthDate: null,
  nationalId: null,
  password: null,
  roles: [] as string[],
});

const form = reactive(defaultForm());
const showCreatePassword = ref<boolean>(false);

const openCreateDialog = () => {
  dialogMode.value = "create";
  editingId.value = null;
  Object.assign(form, defaultForm());
  showCreatePassword.value = false;
  dialogOpen.value = true;
};

const loadingEditId = ref<number | null>(null);

const openEditDialog = (id: number) => {
  if (loadingEditId.value !== null || handlerStore.loadingBtn) return;
  loadingEditId.value = id;
  dialogMode.value = "edit";
  editingId.value = id;
  userStore
    .getUserById(id)
    .then(() => {
      if (userStore.userDetail) {
        form.fullName = userStore.userDetail.fullName || null;
        form.phone = userStore.userDetail.phone || null;
        form.email = userStore.userDetail.email || null;
        form.birthDate = userStore.userDetail.birthDate || null;
        form.nationalId = userStore.userDetail.nationalId || null;
        form.roles = userStore.userDetail.roles || [];
      }
      dialogOpen.value = true;
    })
    .finally(() => {
      loadingEditId.value = null;
    });
};

const onDialogSubmit = () => {
  if (!form.fullName || !form.phone || !form.email || !form.nationalId) {
    handlerStore.setError("لطفا تمام فیلدهای الزامی را پر کنید.");
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(form.email).trim())) {
    handlerStore.setError("فرمت ایمیل معتبر نیست.");
    return;
  }
  if (!/^\d{10}$/.test(String(form.nationalId).trim())) {
    handlerStore.setError("کد ملی باید دقیقاً ۱۰ رقم عددی باشد.");
    return;
  }
  if (dialogMode.value === "create") {
    if (!form.password || String(form.password).length < 8) {
      handlerStore.setError("رمز عبور باید حداقل ۸ کاراکتر باشد.");
      return;
    }
  }
  formRef.value!.validate().then(({ valid }: { valid: boolean }) => {
    if (!valid) return;

    const payload: any = {
      fullName: form.fullName,
      phone: form.phone,
      email: form.email,
      birthDate: form.birthDate || null,
      nationalId: String(form.nationalId).trim(),
      roles: form.roles,
    };

    if (dialogMode.value === "create") {
      payload.password = form.password;
      userStore.createUser(payload).then((ok) => {
        if (!ok) return;
        dialogOpen.value = false;
        loadUsers();
      });
    } else {
      userStore.updateUser(editingId.value!, payload).then((ok) => {
        if (!ok) return;
        dialogOpen.value = false;
        loadUsers();
      });
    }
  });
};

// ─── Init ──
onMounted(() => {
  if (!hasPermission("users.view")) return;
  loadUsers();
  if (dropdownStore.roles.length === 0) {
    dropdownStore.getRoles();
  }
  if (dropdownStore.userStatuses.length === 0) {
    dropdownStore.getUserStatuses();
  }
});
</script>

<style scoped></style>
