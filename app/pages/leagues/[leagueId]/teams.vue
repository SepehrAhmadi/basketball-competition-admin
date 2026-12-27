<template>
  <div dir="rtl">
    <!-- ── league-teams.view guard ── -->
    <v-row v-if="!hasPermission('league-teams.view')">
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
      <!-- ── header ── -->
      <v-col cols="12" md="8">
        <div class="tw:flex tw:items-center tw:gap-2">
          <icon-users class="tw:text-[20px] tw:text-color-lighter" />
          <div>
            <div class="tw:flex tw:flex-wrap tw:items-center tw:gap-2">
              <span class="tw:text-[15px] tw:font-medium">
                {{ headerTitle }}
              </span>
              <v-chip
                v-if="editionInfo?.status"
                size="x-small"
                variant="tonal"
                :color="leagueStatusColor(editionInfo.status)"
              >
                {{ leagueStatusLabel(editionInfo.status, dropdownStore.leagueStatuses) }}
              </v-chip>
            </div>
            <div class="tw:flex tw:flex-wrap tw:items-center tw:gap-x-2 tw:text-[11px] tw:text-color-lighter tw:mt-0.5">
              <span>
                {{
                  editionInfo?.maxTeams
                    ? `${leagueStore.leagueTeamMeta?.total ?? 0} از ${editionInfo.maxTeams} تیم ثبت‌شده`
                    : `${leagueStore.leagueTeamMeta?.total ?? 0} تیم ثبت‌شده`
                }}
              </span>
              <v-chip
                v-if="editionInfo?.isFull"
                size="x-small"
                color="error"
                variant="tonal"
              >
                تکمیل ظرفیت
              </v-chip>
              <template v-if="editionInfo?.minPlayersPerTeam || editionInfo?.maxPlayersPerTeam">
                <span>|</span>
                <span>
                  بازیکن مجاز:
                  {{
                    editionInfo.minPlayersPerTeam && editionInfo.maxPlayersPerTeam
                      ? `${editionInfo.minPlayersPerTeam} تا ${editionInfo.maxPlayersPerTeam}`
                      : editionInfo.minPlayersPerTeam
                        ? `حداقل ${editionInfo.minPlayersPerTeam}`
                        : `حداکثر ${editionInfo.maxPlayersPerTeam}`
                  }}
                </span>
              </template>
              <template v-if="editionInfo?.season?.name">
                <span>|</span>
                <span>فصل: {{ editionInfo.season.name }}</span>
              </template>
              <template v-if="editionInfo?.ageCategory?.name">
                <span>|</span>
                <span>رده سنی: {{ editionInfo.ageCategory.name }}</span>
              </template>
              <template v-if="editionInfo?.rosterDeadline">
                <span>|</span>
                <span>مهلت ثبت ترکیب: {{ editionInfo.rosterDeadline }}</span>
              </template>
              <template v-if="editionInfo">
                <span>|</span>
                <span>
                  محدودیت سنی:
                  {{ editionInfo.minBirthDate ?? "بدون محدودیت سنی" }}
                </span>
              </template>
            </div>
          </div>
        </div>
      </v-col>
      <v-col cols="12" md="4" class="tw:justify-end! tw:flex">
        <BackBtn />
      </v-col>

      <!-- ── toolbar (full width) ── -->
      <v-col cols="12">
        <v-card class="tw:rounded-xl!">
          <v-card-text class="tw:flex tw:flex-col tw:gap-3">
            <!-- Mode tabs (when not in add mode) -->
            <div
              v-if="mode !== 'add'"
              class="tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-2 tw:pb-2! tw:border-b tw:border-gray-100 tw:dark:border-white/10"
            >
              <div class="tw:flex tw:items-center tw:gap-1.5">
                <v-btn
                  size="small"
                  :variant="mode === 'list' ? 'flat' : 'tonal'"
                  :class="
                    mode === 'list'
                      ? 'tw:bg-secondary-dark! tw:text-white! tw:rounded-md!'
                      : 'tw:rounded-md!'
                  "
                  @click="switchMode('list')"
                >
                  <icon-users class="tw:text-[16px] tw:ml-1!" />
                  <span>تیم‌های لیگ</span>
                  <span
                    v-if="(leagueStore.leagueTeamMeta?.total ?? 0) > 0 && mode !== 'list'"
                    class="tw:mr-1.5! tw:text-[11px] tw:opacity-80"
                  >
                    ({{ leagueStore.leagueTeamMeta?.total }})
                  </span>
                </v-btn>

                <v-btn
                  size="small"
                  :variant="mode === 'invites' ? 'flat' : 'tonal'"
                  :class="
                    mode === 'invites'
                      ? 'tw:bg-secondary-dark! tw:text-white! tw:rounded-md!'
                      : 'tw:rounded-md!'
                  "
                  @click="switchMode('invites')"
                >
                  <icon-clipboard class="tw:text-[16px] tw:ml-1!" />
                  <span>دعوت‌های ارسالی</span>
                  <span
                    v-if="pendingInvitesCount > 0"
                    class="tw:mr-1.5! tw:px-1.5! tw:py-0.5! tw:rounded-full tw:bg-amber-500 tw:text-white tw:text-[10px] tw:font-bold tw:leading-none"
                  >
                    {{ pendingInvitesCount }}
                  </span>
                </v-btn>
              </div>

              <v-tooltip
                v-if="hasPermission('league-teams.create')"
                location="top"
                :disabled="!leagueStore.registerLock"
              >
                <template #activator="{ props }">
                  <span v-bind="props">
                    <v-btn
                      class="tw:bg-secondary-dark! tw:text-white! tw:rounded-md!"
                      :disabled="
                        !!leagueStore.registerLock ||
                        isLoading ||
                        addingTeamId !== null ||
                        handlerStore.loadingBtn
                      "
                      @click="switchMode('add')"
                    >
                      <icon-plus class="tw:text-[20px]" />
                      <span class="tw:mr-1!">دعوت / افزودن تیم</span>
                    </v-btn>
                  </span>
                </template>
                <span class="tw:text-xs tw:p-2">{{
                  leagueStore.registerLock?.message
                }}</span>
              </v-tooltip>
            </div>

            <div class="tw:flex tw:flex-wrap tw:items-center tw:gap-4">
              <v-text-field
                v-model="query"
                :class="
                  mode === 'add'
                    ? 'tw:w-full tw:md:flex-1 tw:md:min-w-64 tw:md:max-w-120'
                    : 'tw:flex-1 tw:min-w-50'
                "
                variant="outlined"
                density="compact"
                hide-details
                clearable
                dir="rtl"
                @update:model-value="onSearchChange"
              >
                <template #label>
                  <span class="tw:text-[12px]">
                    {{ mode === "invites" ? "جستجوی تیم یا باشگاه" : "جستجوی نام تیم" }}
                  </span>
                </template>
                <template #prepend-inner>
                  <icon-magnify class="tw:text-[18px] tw:text-color-lighter" />
                </template>
              </v-text-field>

              <v-select
                v-if="mode === 'invites'"
                v-model="inviteStatusFilter"
                :items="inviteStatusOptions"
                item-title="label"
                item-value="value"
                class="tw:min-w-44 tw:max-w-56"
                variant="outlined"
                density="compact"
                hide-details
                dir="rtl"
                @update:model-value="onInviteStatusChange"
              >
                <template #label>
                  <span class="tw:text-[12px]">وضعیت دعوت</span>
                </template>
              </v-select>

              <v-select
                v-if="mode === 'add'"
                v-model="selectedOrgId"
                :items="dropdownStore.organizationsResult"
                item-title="label"
                item-value="value"
                class="tw:min-w-50 tw:max-w-64"
                variant="outlined"
                density="compact"
                hide-details
                clearable
                dir="rtl"
                no-data-text="موردی یافت نشد"
                @update:model-value="onOrgFilterChange"
              >
                <template #label>
                  <span class="tw:text-[12px]">سازمان</span>
                </template>
              </v-select>

              <v-switch
                v-if="mode === 'add'"
                v-model="sameAgeCategoryOnly"
                color="secondary"
                density="compact"
                hide-details
                class="tw:shrink-0 tw:px-1!"
                @update:model-value="onAgeFilterChange"
              >
                <template #label>
                  <span class="tw:text-[12px]">فقط تیم‌های هم‌رده</span>
                </template>
              </v-switch>

              <v-btn
                v-if="mode === 'add'"
                variant="outlined"
                class="tw:mr-auto!"
                :disabled="isLoading || addingTeamId !== null || handlerStore.loadingBtn"
                @click="switchMode('list')"
              >
                <icon-arrow-left class="tw:text-[18px]" />
                <span class="tw:mr-1!">بازگشت به لیست تیم‌ها</span>
              </v-btn>
            </div>
          </v-card-text>
        </v-card>
      </v-col>

      <!-- ── main column ── -->
      <v-col cols="12" :md="mode === 'add' ? 8 : 12">
        <div
          v-if="isLoading && items.length === 0"
          class="tw:flex tw:justify-center tw:py-16"
        >
          <v-progress-circular indeterminate color="primary" />
        </div>

        <div
          v-else-if="items.length === 0"
          class="tw:flex tw:justify-center tw:items-center tw:gap-2 tw:py-16!"
        >
          <icon-row-chart class="tw:text-color-lighter tw:text-[35px]" />
          <div class="tw:text-color-lighter tw:text-[14px]">
            {{
              mode === "add"
                ? "تیم واجد شرایط دیگری برای دعوت یافت نشد"
                : mode === "invites"
                  ? "هنوز دعوت‌نامه‌ای برای این لیگ ارسال نشده است"
                  : "هنوز تیمی به این لیگ اضافه نشده است"
            }}
          </div>
        </div>

        <v-row v-else density="compact">
          <v-col
            v-for="item in items"
            :key="cardKey(item)"
            cols="12"
            md="6"
            lg="4"
            xl="3"
          >
            <v-card
              rounded="lg"
              class="tw:px-4! tw:py-5! tw:h-full! tw:flex! tw:flex-col! tw:items-center! tw:justify-start! tw:text-center! tw:relative"
            >
              <!-- Compact warning/details menu button (top-left) -->
              <v-menu
                v-if="hasCardMenu(item)"
                :open-on-hover="!isMobile"
                location="bottom end"
              >
                <template #activator="{ props: menuProps }">
                  <v-btn
                    v-bind="menuProps"
                    icon
                    size="x-small"
                    variant="plain"
                    class="tw:absolute! tw:top-2! tw:left-2!"
                    aria-label="هشدارها و جزئیات"
                  >
                    <icon-danger
                      v-if="(item.issues?.length ?? 0) > 0"
                      class="tw:text-amber-500 tw:text-[19px]"
                    />
                    <icon-info-circle
                      v-else
                      class="tw:text-color-lighter tw:text-[19px]"
                    />
                  </v-btn>
                </template>
                <v-list density="compact" class="tw:min-w-60! tw:max-w-80!" dir="rtl">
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

                  <v-list-item v-if="mode === 'invites' && item.note" class="tw:m-h-10!">
                    <div class="tw:flex tw:items-center tw:gap-2 tw:text-[12px]">
                      <icon-circle class="tw:text-[10px] tw:text-sky-500 tw:shrink-0" />
                      <span>یادداشت برگزارکننده: {{ item.note }}</span>
                    </div>
                  </v-list-item>

                  <v-list-item
                    v-if="mode === 'invites' && item.responseNote"
                    class="tw:m-h-10!"
                  >
                    <div class="tw:flex tw:items-center tw:gap-2 tw:text-[12px]">
                      <icon-circle class="tw:text-[10px] tw:text-gray-400 tw:shrink-0" />
                      <span>پاسخ باشگاه: {{ item.responseNote }}</span>
                    </div>
                  </v-list-item>

                  <v-list-item
                    v-if="mode === 'invites' && item.status === 'PENDING' && item.cancelLock"
                    class="tw:m-h-10!"
                  >
                    <div class="tw:flex tw:items-center tw:gap-2 tw:text-[12px]">
                      <icon-circle class="tw:text-[10px] tw:text-red-500 tw:shrink-0" />
                      <span>{{ item.cancelLock.message }}</span>
                    </div>
                  </v-list-item>
                </v-list>
              </v-menu>

              <v-avatar size="72" class="tw:bg-secondary-dark! tw:p-2!">
                <v-img
                  v-if="item.team?.logoUrl"
                  :src="item.team.logoUrl"
                  cover
                />
                <v-img v-else :src="defaultTeamLogo" cover />
              </v-avatar>

              <div
                class="tw:text-[15px]! tw:font-bold! tw:truncate tw:mt-3! tw:w-full tw:text-center"
              >
                {{ item.team?.name ?? "—" }}
              </div>
              <div
                class="tw:text-[12px]! tw:text-color-lighter tw:truncate tw:w-full tw:mt-0.5!"
              >
                {{ item.organization?.name ?? "—" }}
              </div>

              <!-- Meta line per mode -->
              <div
                v-if="mode === 'invites'"
                class="tw:flex tw:flex-wrap tw:items-center tw:justify-center tw:gap-1.5 tw:mt-2!"
              >
                <v-chip
                  size="x-small"
                  variant="tonal"
                  :color="inviteStatusColor(item.status)"
                >
                  {{ inviteStatusLabel(item.status) }}
                </v-chip>
                <span class="tw:text-[11px] tw:text-color-lighter">
                  {{ formatDate(item.createdAt) }}
                </span>
              </div>

              <div
                v-else
                class="tw:flex tw:flex-wrap tw:items-center tw:justify-center tw:gap-1 tw:mt-1!"
              >
                <span class="tw:text-gray-600 tw:dark:text-gray-300 tw:text-[13px]!">
                  {{
                    (mode === "add"
                      ? item.activeRosterCount
                      : item.membersCount) ?? 0
                  }}
                  عضو
                </span>
                <span
                  v-if="mode === 'list'"
                  class="tw:text-color-lighter tw:text-[12px]"
                >
                  ({{ item.playersCount ?? 0 }} بازیکن)
                </span>
                <v-chip
                  v-if="mode === 'add' && item.team?.ageCategory?.name"
                  size="x-small"
                  :color="item.matchesAgeCategory ? 'success' : undefined"
                  variant="tonal"
                >
                  {{ item.team.ageCategory.name }}
                  {{ item.matchesAgeCategory ? "(هم‌رده)" : "" }}
                </v-chip>
                <v-chip
                  v-if="mode === 'list' && item.teamStatus === 'DELETED'"
                  size="x-small"
                  color="error"
                  variant="tonal"
                >
                  حذف‌شده
                </v-chip>
                <v-chip
                  v-else-if="mode === 'list' && item.teamStatus === 'INACTIVE'"
                  size="x-small"
                  color="warning"
                  variant="tonal"
                >
                  غیرفعال
                </v-chip>
              </div>

              <!-- Card actions -->
              <div
                class="tw:flex tw:flex-wrap tw:items-center tw:justify-center tw:gap-2 tw:mt-4! tw:w-full"
              >
                <template v-if="mode === 'list'">
                  <v-btn
                    v-if="hasPermission('league-roster.view')"
                    size="x-small"
                    variant="outlined"
                    @click="openRoster(item)"
                  >
                    <icon-users class="tw:text-[16px]" />
                    <span class="tw:mr-1!">مدیریت تیم</span>
                  </v-btn>
                  <v-tooltip
                    v-if="hasPermission('league-teams.delete')"
                    location="top"
                    :disabled="!item.unregisterLock"
                  >
                    <template #activator="{ props }">
                      <span v-bind="props">
                        <v-btn
                          size="x-small"
                          variant="outlined"
                          :disabled="!!item.unregisterLock"
                          @click="confirmRemove(item)"
                        >
                          <icon-trash class="tw:text-[16px]" />
                          <span class="tw:mr-1!">حذف از لیگ</span>
                        </v-btn>
                      </span>
                    </template>
                    <span class="tw:text-xs tw:p-2">{{
                      item.unregisterLock?.message ?? "حذف از لیگ"
                    }}</span>
                  </v-tooltip>
                </template>

                <template v-else-if="mode === 'invites'">
                  <v-tooltip
                    v-if="item.status === 'PENDING' && canCancelInvite"
                    location="top"
                    :disabled="!item.cancelLock"
                  >
                    <template #activator="{ props }">
                      <span v-bind="props">
                        <v-btn
                          size="x-small"
                          variant="outlined"
                          color="error"
                          :disabled="!!item.cancelLock || requestStore.actionLoadingId !== null"
                          :loading="requestStore.actionLoadingId === item.id"
                          @click="confirmCancelInvite(item)"
                        >
                          <icon-close class="tw:text-[15px]" />
                          <span class="tw:mr-1!">لغو دعوت‌نامه</span>
                        </v-btn>
                      </span>
                    </template>
                    <span class="tw:text-xs tw:p-2">{{
                      item.cancelLock?.message ?? "لغو دعوت‌نامه"
                    }}</span>
                  </v-tooltip>
                  <span
                    v-else-if="item.reviewedBy"
                    class="tw:text-[11px] tw:text-color-lighter"
                  >
                    پاسخ: {{ item.reviewedBy.fullName }}
                  </span>
                </template>

                <template v-else>
                  <v-chip
                    v-if="item.alreadyRegistered"
                    size="small"
                    color="success"
                    variant="tonal"
                  >
                    ثبت‌شده در لیگ
                  </v-chip>
                  <v-chip
                    v-else-if="
                      item.registrationStatus === 'PENDING' &&
                      item.pendingDirection === 'ORGANIZER_INVITE'
                    "
                    size="small"
                    color="warning"
                    variant="tonal"
                  >
                    دعوت ارسال‌شده
                  </v-chip>
                  <template
                    v-else-if="
                      item.registrationStatus === 'PENDING' &&
                      item.pendingDirection === 'CLUB_REQUEST'
                    "
                  >
                    <v-chip size="x-small" color="info" variant="tonal">
                      درخواست باشگاه در انتظار تایید
                    </v-chip>
                    <v-btn
                      v-if="hasPermission('league-registrations.view')"
                      size="x-small"
                      variant="outlined"
                      @click="
                        navigateTo(
                          `/registration-requests?editionId=${leagueId}&direction=CLUB_REQUEST&status=PENDING`,
                        )
                      "
                    >
                      بررسی درخواست
                    </v-btn>
                  </template>
                  <v-btn
                    v-else
                    size="x-small"
                    variant="outlined"
                    :loading="addingTeamId === item.team.id"
                    :disabled="addingTeamId !== null || !!leagueStore.registerLock"
                    @click="confirmAdd(item)"
                  >
                    <icon-plus class="tw:text-[16px]" />
                    <span class="tw:mr-1!">
                      {{ item.isManagedByCaller ? "افزودن مستقیم" : "ارسال دعوت‌نامه" }}
                    </span>
                  </v-btn>
                </template>
              </div>
            </v-card>
          </v-col>
        </v-row>

        <v-card rounded="lg" class="tw:mt-4!" v-if="totalItems > pageSize">
          <Pagination
            v-model:page="page"
            v-model:items-per-page="pageSize"
            :items-length="totalItems"
            @update-options="onOptionsChange"
          />
        </v-card>
      </v-col>

      <!-- ── sidebar: already added teams (add mode) ── -->
      <v-col v-if="mode === 'add'" cols="12" md="4">
        <v-card rounded="lg" class="tw:p-4!">
          <div class="tw:text-[14px] tw:font-bold tw:mb-3!">
            تیم‌های افزوده‌شده ({{ leagueStore.leagueTeamMeta?.total ?? 0 }})
          </div>
          <div
            class="tw:max-h-[70vh] tw:overflow-y-auto tw:flex tw:flex-col tw:gap-2"
          >
            <div
              v-for="lt in leagueStore.leagueTeamList"
              :key="lt.id"
              class="tw:flex tw:justify-between tw:items-center tw:gap-2 tw:rounded-lg! tw:p-3! tw:shadow-none! tw:border! tw:border-gray-300! tw:dark:border-gray-600!"
            >
              <div class="tw:flex tw:justify-start tw:items-center tw:gap-2 tw:min-w-0">
                <v-avatar size="50" class="tw:bg-secondary-dark! tw:p-1!">
                  <v-img v-if="lt.team?.logoUrl" :src="lt.team.logoUrl" cover />
                  <v-img v-else :src="defaultTeamLogo" cover />
                </v-avatar>
                <div class="tw:min-w-0">
                  <div class="tw:text-[13px] tw:font-medium tw:truncate">
                    {{ lt.team.name }}
                  </div>
                  <div class="tw:text-[11px] tw:text-color-lighter tw:truncate">
                    {{ lt.organization?.name ?? "—" }}
                  </div>
                </div>
              </div>
              <v-tooltip
                v-if="hasPermission('league-teams.delete')"
                location="top"
              >
                <template #activator="{ props }">
                  <span v-bind="props">
                    <v-btn
                      icon
                      size="small"
                      variant="text"
                      color="error"
                      :disabled="!!lt.unregisterLock"
                      aria-label="حذف از لیگ"
                      @click="confirmRemove(lt)"
                    >
                      <icon-trash class="tw:text-[20px]" />
                    </v-btn>
                  </span>
                </template>
                <span class="tw:text-xs tw:p-2">{{
                  lt.unregisterLock?.message ?? "حذف از لیگ"
                }}</span>
              </v-tooltip>
            </div>
            <div
              v-if="leagueStore.leagueTeamList.length === 0"
              class="tw:text-center tw:text-color-lighter tw:text-[13px] tw:py-6"
            >
              هنوز تیمی اضافه نشده است
            </div>
          </div>
        </v-card>
      </v-col>
    </v-row>

    <!-- ─── Confirm dialog (invite / direct add / remove / cancel invite) ── -->
    <v-dialog
      v-model="confirmOpen"
      max-width="460"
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
            <div class="tw:text-[14px]! tw:text-white">
              {{ confirmDialogTitle }}
            </div>
            <v-btn
              icon
              variant="plain"
              size="x-small"
              aria-label="بستن"
              @click="confirmOpen = false"
            >
              <icon-close class="tw:text-[18px] tw:text-white!" />
            </v-btn>
          </div>
        </v-card-title>
        <v-card-text>
          <div class="tw:text-[15px]! tw:text-center!">
            {{ confirmDialogBody }}
          </div>

          <!-- Optional issues notice inside confirm dialog for invite/add -->
          <div
            v-if="confirmType === 'add' && (confirmTarget?.issues?.length ?? 0) > 0"
            class="tw:mt-3! tw:rounded-lg tw:border tw:border-amber-300/70 tw:bg-amber-50/70 tw:dark:bg-amber-950/30 tw:p-2.5! tw:flex tw:flex-col tw:gap-1"
          >
            <div
              v-for="(issue, i) in confirmTarget.issues"
              :key="`dlg-issue-${i}`"
              class="tw:flex tw:items-center tw:gap-2 tw:text-[12px] tw:text-amber-800 tw:dark:text-amber-200"
            >
              <icon-danger class="tw:text-[15px] tw:shrink-0" />
              <span>{{ issue.message }}</span>
            </div>
          </div>

          <v-textarea
            v-if="confirmType === 'add' && !confirmTarget?.isManagedByCaller"
            v-model="inviteNote"
            variant="outlined"
            density="compact"
            rows="3"
            hide-details
            dir="rtl"
            class="tw:mt-4!"
            placeholder="مثلاً: خوشحال می‌شویم تیم شما در این دوره حضور داشته باشد."
          >
            <template #label>
              <span class="tw:text-[12px]">یادداشت برای مدیر باشگاه (اختیاری)</span>
            </template>
          </v-textarea>
        </v-card-text>
        <v-card-actions class="tw:justify-end!">
          <v-btn
            variant="text"
            class="tw:text-[12px]!"
            @click="confirmOpen = false"
          >
            انصراف
          </v-btn>
          <v-btn
            class="tw:bg-secondary-dark! tw:dark:bg-secondary-dark! tw:text-white! tw:rounded-md!"
            :loading="handlerStore.loadingBtn"
            :disabled="handlerStore.loadingBtn"
            @click="onConfirm"
          >
            <icon-check v-if="confirmType === 'add'" class="tw:text-[18px]" />
            <icon-close v-else-if="confirmType === 'cancelInvite'" class="tw:text-[18px]" />
            <icon-trash v-else class="tw:text-[18px]" />
            <span class="tw:mr-1! tw:text-[12px]! tw:px-2!">
              {{ confirmButtonLabel }}
            </span>
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- ─── Manage Roster Dialog ── -->
    <v-dialog
      v-model="rosterOpen"
      max-width="640"
      scrollable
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
            <div class="tw:text-[14px]! tw:text-white">
              مدیریت ترکیب «{{ rosterTarget?.team?.name }}»
            </div>
            <v-btn
              icon
              variant="plain"
              size="x-small"
              aria-label="بستن"
              @click="rosterOpen = false"
            >
              <icon-close class="tw:text-[18px] tw:text-white!" />
            </v-btn>
          </div>
        </v-card-title>

        <v-card-text class="tw:max-h-[70vh]">
          <v-alert
            v-if="rosterLock"
            type="warning"
            variant="tonal"
            density="compact"
            class="tw:text-[12px]! tw:mb-3!"
          >
            {{ rosterLock.message }}
          </v-alert>
          <v-alert
            v-else-if="addPlayersLock"
            type="warning"
            variant="tonal"
            density="compact"
            class="tw:text-[12px]! tw:mb-3!"
          >
            {{ addPlayersLock.message }}
          </v-alert>

          <div
            class="tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-2 tw:mb-3! tw:p-2! tw:rounded-lg tw:bg-black/5 tw:dark:bg-white/5 tw:text-[12px]"
          >
            <div class="tw:flex tw:flex-wrap tw:items-center tw:gap-2">
              <span>
                بازیکنان انتخاب‌شده:
                <strong>{{ rosterPlayersCount }}</strong>
                <template v-if="rosterMaxPlayers !== null">
                  از {{ rosterMaxPlayers }}
                </template>
              </span>
              <span v-if="rosterMinPlayers !== null" class="tw:text-color-lighter">
                (حداقل مجاز: {{ rosterMinPlayers }})
              </span>
            </div>
            <div v-if="rosterIssues.length > 0" class="tw:flex tw:flex-wrap tw:gap-1">
              <AdvisoryChip
                v-for="issue in rosterIssues"
                :key="issue.code"
                :advisory="issue"
              />
            </div>
          </div>

          <div class="tw:flex tw:flex-wrap tw:items-center tw:gap-2 tw:mb-3!">
            <v-text-field
              v-model="rosterSearch"
              class="tw:flex-1 tw:min-w-44"
              variant="outlined"
              density="compact"
              hide-details
              dir="rtl"
              @update:model-value="onRosterSearchChange"
            >
              <template #label>
                <span class="tw:text-[12px]">جستجوی نام یا موبایل</span>
              </template>
              <template #prepend-inner>
                <icon-magnify class="tw:text-[18px] tw:text-color-lighter" />
              </template>
            </v-text-field>

            <v-select
              v-model="rosterRole"
              :items="dropdownStore.teamMemberRoles"
              item-title="label"
              item-value="value"
              class="tw:w-36"
              variant="outlined"
              density="compact"
              hide-details
              clearable
              dir="rtl"
              no-data-text="موردی یافت نشد"
              @update:model-value="onRosterFilterChange"
            >
              <template #label>
                <span class="tw:text-[12px]">نقش</span>
              </template>
            </v-select>
          </div>

          <div
            v-if="leagueStore.rosterLoading"
            class="tw:flex tw:justify-center tw:py-12"
          >
            <v-progress-circular indeterminate color="primary" />
          </div>

          <div
            v-else-if="people.length === 0"
            class="tw:flex tw:justify-center tw:items-center tw:gap-2 tw:py-12"
          >
            <icon-row-chart class="tw:text-color-lighter tw:text-[35px]" />
            <div class="tw:text-color-lighter tw:text-[14px]">
              عضوی برای این تیم یافت نشد
            </div>
          </div>

          <div v-else class="tw:flex tw:flex-col tw:gap-2">
            <div
              v-for="person in people"
              :key="personKey(person)"
              class="tw:flex tw:items-center tw:gap-3 tw:rounded-lg tw:border-2 tw:p-2! tw:transition"
              :class="[
                person.selected
                  ? 'tw:border-green-500 tw:bg-green-100 tw:dark:bg-green-900/20'
                  : 'tw:border-transparent tw:bg-black/5 tw:dark:bg-white/5',
                { 'tw:opacity-50': isLocked(person) },
              ]"
            >
              <v-avatar size="40" color="grey-lighten-2">
                <v-img v-if="person.avatarUrl" :src="person.avatarUrl" />
                <icon-user v-else class="tw:text-[20px]" />
              </v-avatar>

              <div class="tw:flex-1 tw:min-w-0">
                <div class="tw:text-[13px] tw:font-medium tw:truncate">
                  {{ person.fullName }}
                </div>
                <div
                  class="tw:flex tw:flex-wrap tw:items-center tw:gap-x-2 tw:text-[11px] tw:text-color-lighter tw:mt-0.5"
                >
                  <span v-if="person.phone">{{ person.phone }}</span>
                  <span v-if="person.birthDate">تولد: {{ person.birthDate }}</span>
                </div>
                <div
                  class="tw:flex tw:flex-wrap tw:items-center tw:gap-1! tw:mt-1!"
                >
                  <v-chip size="x-small" variant="tonal">
                    {{
                      person.isHeadCoach
                        ? "سرمربی"
                        : person.role === "COACH"
                          ? "مربی"
                          : "بازیکن"
                    }}
                  </v-chip>
                  <v-chip v-if="person.jerseyNumber != null" size="x-small">
                    شماره {{ person.jerseyNumber }}
                  </v-chip>
                  <AdvisoryChip
                    v-if="!person.eligible && !person.selected"
                    :advisory="person.ineligibility"
                  />
                </div>
              </div>

              <v-tooltip location="top">
                <template #activator="{ props }">
                  <span v-bind="props">
                    <v-btn
                      icon
                      size="small"
                      variant="text"
                      :color="person.selected ? 'success' : 'default'"
                      :loading="busyId !== null && busyId === personKey(person)"
                      :disabled="isLocked(person) || busyId !== null"
                      :aria-label="
                        person.selected ? 'حذف از ترکیب' : 'افزودن به ترکیب'
                      "
                      @click="toggle(person)"
                    >
                      <icon-check
                        v-if="person.selected"
                        class="tw:text-[20px]"
                      />
                      <icon-plus v-else class="tw:text-[20px]" />
                    </v-btn>
                  </span>
                </template>
                <span class="tw:text-xs tw:p-2">
                  {{
                    rosterLock?.message ??
                    (!person.selected && person.role !== "COACH" ? addPlayersLock?.message : null) ??
                    (person.selected ? "حذف از ترکیب" : "افزودن به ترکیب")
                  }}
                </span>
              </v-tooltip>
            </div>

            <div v-if="rosterTotal > rosterPageSize" class="tw:mt-2!">
              <Pagination
                v-model:page="rosterPage"
                v-model:items-per-page="rosterPageSize"
                :items-length="rosterTotal"
                @update-options="onRosterOptionsChange"
              />
            </div>
          </div>
        </v-card-text>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
import { useDisplay } from "vuetify";
import { useLeagueStore } from "~/store/league";
import { useRegistrationRequestStore } from "~/store/registrationRequest";
import { useHandlerStore } from "~/store/handler";
import { useDropdownStore } from "~/store/dropdown";
import { leagueStatusColor, leagueStatusLabel } from "~/utils/league/status";
import defaultTeamLogo from "~/assets/image/icon/team.png";

const { smAndDown: isMobile } = useDisplay();
const leagueStore = useLeagueStore();
const requestStore = useRegistrationRequestStore();
const handlerStore = useHandlerStore();
const dropdownStore = useDropdownStore();
const { hasPermission } = usePermission();

const route = useRoute();
const leagueId = computed(() => String(route.params.leagueId));
const editionInfo = ref<any>(null);

const { setPageTitle } = usePageTitle();
watchEffect(() => {
  setPageTitle("مدیریت تیم‌های لیگ");
});

const canCancelInvite = computed(
  () =>
    hasPermission("league-teams.create") ||
    hasPermission("league-registrations.review"),
);

const mode = ref<"list" | "invites" | "add">("list");
const query = ref<string>("");
const selectedOrgId = ref<number | null>(null);
const sameAgeCategoryOnly = ref<boolean>(false);
const inviteStatusFilter = ref<string>("ALL");
const page = ref<number>(1);
const pageSize = ref<number>(8);

const inviteItems = ref<any[]>([]);
const inviteTotal = ref<number>(0);
const inviteLoading = ref<boolean>(false);
const pendingInvitesCount = ref<number>(0);

const inviteStatusOptions = [
  { label: "همه وضعیت‌ها", value: "ALL" },
  { label: "در انتظار پاسخ", value: "PENDING" },
  { label: "تایید شده", value: "APPROVED" },
  { label: "رد شده", value: "REJECTED" },
  { label: "لغو شده", value: "CANCELED" },
  { label: "منقضی شده", value: "EXPIRED" },
];

const headerTitle = computed(() => {
  const suffix =
    mode.value === "add"
      ? "دعوت / افزودن تیم"
      : mode.value === "invites"
        ? "دعوت‌های ارسالی"
        : "تیم‌های لیگ";
  if (editionInfo.value?.series?.name) {
    return `${editionInfo.value.series.name} — ${suffix}`;
  }
  return mode.value === "add"
    ? "دعوت تیم به لیگ"
    : mode.value === "invites"
      ? "دعوت‌های ارسالی لیگ"
      : "مدیریت تیم‌های لیگ";
});

const items = computed(() => {
  if (mode.value === "add") return leagueStore.eligibleTeamList;
  if (mode.value === "invites") return inviteItems.value;
  return leagueStore.leagueTeamList;
});
const totalItems = computed(() => {
  if (mode.value === "add") return leagueStore.eligibleTeamMeta?.total ?? 0;
  if (mode.value === "invites") return inviteTotal.value;
  return leagueStore.leagueTeamMeta?.total ?? 0;
});
const isLoading = computed(() => {
  if (mode.value === "add") return leagueStore.eligibleLoading;
  if (mode.value === "invites") return inviteLoading.value;
  return leagueStore.leagueTeamLoading;
});

const cardKey = (item: any) =>
  mode.value === "add" ? `elig-${item.team.id}` : `${mode.value}-${item.id}`;

const hasCardMenu = (item: any): boolean => {
  if ((item.issues?.length ?? 0) > 0) return true;
  if (mode.value === "invites") {
    return Boolean(
      item.note || item.responseNote || (item.status === "PENDING" && item.cancelLock),
    );
  }
  return false;
};

const inviteStatusLabel = (status: string) => {
  switch (status) {
    case "PENDING":
      return "در انتظار پاسخ";
    case "APPROVED":
      return "پذیرفته‌شده";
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

const inviteStatusColor = (status: string) => {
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
    }).format(new Date(iso));
  } catch {
    return iso;
  }
};

// ─── Data loading ──
let lastLoadedKey = `${page.value}:${pageSize.value}`;

const loadLeagueTeams = () => {
  const params: Record<string, any> = {
    page: page.value,
    pageSize: pageSize.value,
  };
  if (query.value?.trim()) params.search = query.value.trim();
  return leagueStore.getLeagueTeams(leagueId.value, params);
};

const loadEligible = () => {
  const params: Record<string, any> = {
    page: page.value,
    pageSize: pageSize.value,
  };
  if (query.value?.trim()) params.search = query.value.trim();
  if (selectedOrgId.value) params.organizationId = selectedOrgId.value;
  if (sameAgeCategoryOnly.value) params.sameAgeCategoryOnly = "true";
  return leagueStore.getEligibleTeams(leagueId.value, params);
};

const loadInvites = async () => {
  inviteLoading.value = true;
  try {
    const params: Record<string, any> = {
      page: page.value,
      pageSize: pageSize.value,
    };
    if (inviteStatusFilter.value !== "ALL") {
      params.status = inviteStatusFilter.value;
    }
    if (query.value?.trim()) params.search = query.value.trim();
    const res = await requestStore.fetchEditionInvites(leagueId.value, params);
    inviteItems.value = res.items;
    inviteTotal.value = res.total;
  } finally {
    inviteLoading.value = false;
  }
};

const loadPendingInvitesCount = async () => {
  const res = await requestStore.fetchEditionInvites(leagueId.value, {
    page: 1,
    pageSize: 1,
    status: "PENDING",
  });
  pendingInvitesCount.value = res.total;
};

const loadSidebar = () =>
  leagueStore.getLeagueTeams(leagueId.value, { page: 1, pageSize: 100 });

const loadMain = () => {
  lastLoadedKey = `${page.value}:${pageSize.value}`;
  if (mode.value === "add") return loadEligible();
  if (mode.value === "invites") return loadInvites();
  return loadLeagueTeams();
};

const onOptionsChange = (options: { page: number; itemsPerPage: number }) => {
  const key = `${options.page}:${options.itemsPerPage}`;
  if (key === lastLoadedKey) return;
  page.value = options.page;
  pageSize.value = options.itemsPerPage;
  loadMain();
};

let searchTimeout: ReturnType<typeof setTimeout> | null = null;
const onSearchChange = () => {
  if (searchTimeout) clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    page.value = 1;
    loadMain();
  }, 300);
};

const onOrgFilterChange = () => {
  page.value = 1;
  loadMain();
};

const onAgeFilterChange = () => {
  page.value = 1;
  loadMain();
};

const onInviteStatusChange = () => {
  page.value = 1;
  loadMain();
};

const switchMode = (next: "list" | "invites" | "add") => {
  if (next === "add" && leagueStore.registerLock) return;
  mode.value = next;
  query.value = "";
  selectedOrgId.value = null;
  sameAgeCategoryOnly.value = false;
  page.value = 1;
  if (next === "add") {
    if (dropdownStore.organizationsResult.length === 0) {
      dropdownStore.getOrganizationDropdown();
    }
    loadSidebar();
  }
  loadMain();
};

// ─── Invite / Direct add / remove / cancel invite confirmation ──
const confirmOpen = ref<boolean>(false);
const confirmType = ref<"add" | "remove" | "cancelInvite">("remove");
const confirmTarget = ref<any>(null);
const addingTeamId = ref<number | null>(null);
const inviteNote = ref<string>("");

const confirmDialogTitle = computed(() => {
  if (confirmType.value === "remove") return "حذف تیم از لیگ";
  if (confirmType.value === "cancelInvite") return "لغو دعوت‌نامه";
  return confirmTarget.value?.isManagedByCaller
    ? "افزودن مستقیم تیم به لیگ"
    : "ارسال دعوت‌نامه حضور در لیگ";
});

const confirmDialogBody = computed(() => {
  const name = confirmTarget.value?.team?.name ?? "";
  if (confirmType.value === "remove") {
    return `آیا از حذف «${name}» از لیگ مطمئن هستید؟`;
  }
  if (confirmType.value === "cancelInvite") {
    return `آیا از لغو دعوت‌نامه ارسال‌شده برای تیم «${name}» مطمئن هستید؟`;
  }
  return confirmTarget.value?.isManagedByCaller
    ? `آیا از افزودن مستقیم «${name}» به لیگ مطمئن هستید؟`
    : `دعوت‌نامه شرکت در این دوره برای مدیران باشگاه تیم «${name}» ارسال شود؟`;
});

const confirmButtonLabel = computed(() => {
  if (confirmType.value === "remove") return "حذف";
  if (confirmType.value === "cancelInvite") return "لغو دعوت‌نامه";
  return confirmTarget.value?.isManagedByCaller ? "افزودن" : "ارسال دعوت‌نامه";
});

const confirmAdd = (item: any) => {
  confirmType.value = "add";
  confirmTarget.value = item;
  inviteNote.value = "";
  confirmOpen.value = true;
};

const confirmRemove = (item: any) => {
  if (item.unregisterLock) return;
  confirmType.value = "remove";
  confirmTarget.value = item;
  confirmOpen.value = true;
};

const confirmCancelInvite = (item: any) => {
  if (item.cancelLock) return;
  confirmType.value = "cancelInvite";
  confirmTarget.value = item;
  confirmOpen.value = true;
};

const onConfirm = async () => {
  const target = confirmTarget.value;
  if (!target) return;

  if (confirmType.value === "add") {
    addingTeamId.value = target.team.id;
    const res = await leagueStore.addTeamToLeague(
      leagueId.value,
      target.team.id,
      target.isManagedByCaller ? undefined : inviteNote.value,
    );
    addingTeamId.value = null;
    if (!res) return;
    confirmOpen.value = false;
    inviteNote.value = "";
    loadSidebar();
    loadEligible();
    loadPendingInvitesCount();
  } else if (confirmType.value === "cancelInvite") {
    const ok = await requestStore.cancelInvite(target.id);
    if (!ok) return;
    confirmOpen.value = false;
    loadInvites();
    loadPendingInvitesCount();
  } else {
    const ok = await leagueStore.removeTeamFromLeague(
      leagueId.value,
      target.id,
    );
    if (!ok) return;
    confirmOpen.value = false;
    if (mode.value === "add") {
      loadSidebar();
      loadEligible();
    } else {
      if (leagueStore.leagueTeamList.length === 1 && page.value > 1) page.value--;
      loadMain();
    }
  }
  confirmTarget.value = null;
};

// ─── Roster dialog ──
const rosterOpen = ref<boolean>(false);
const rosterTarget = ref<any>(null);
const rosterLock = ref<any>(null);
const addPlayersLock = ref<any>(null);
const rosterPlayersCount = ref<number>(0);
const rosterMinPlayers = ref<number | null>(null);
const rosterMaxPlayers = ref<number | null>(null);
const rosterIssues = ref<any[]>([]);
const rosterSearch = ref<string>("");
const rosterRole = ref<string | null>(null);
const rosterPage = ref<number>(1);
const rosterPageSize = ref<number>(20);
const rosterTotal = ref<number>(0);

const people = ref<any[]>([]);
const busyId = ref<number | null>(null);

const isFinishedLeague = computed(() => editionInfo.value?.status === "FINISHED");

const personKey = (person: any): number =>
  Number(person.teamMemberId ?? person.leagueTeamMemberId ?? person.id ?? person.userId);

const isLocked = (person: any): boolean => {
  if (isFinishedLeague.value || rosterLock.value) return true;
  if (person.selected) return !hasPermission("league-roster.delete");
  if (person.role !== "COACH" && addPlayersLock.value) return true;
  return !person.eligible || !hasPermission("league-roster.create");
};

const loadRoster = async () => {
  if (!rosterTarget.value) return;
  leagueStore.rosterLoading = true;
  try {
    if (isFinishedLeague.value) {
      const res = await leagueStore.getLeagueMembers(
        leagueId.value,
        rosterTarget.value.id,
        {
          page: 1,
          pageSize: 100,
          ...(rosterRole.value ? { role: rosterRole.value } : {}),
        },
      );
      const term = rosterSearch.value.trim().toLowerCase();
      const normalized = res.items
        .map((m: any) => ({
          ...m,
          leagueTeamMemberId: m.id,
          selected: true,
          eligible: true,
          ineligibility: null,
        }))
        .filter((m: any) => {
          if (!term) return true;
          return (
            String(m.fullName ?? "").toLowerCase().includes(term) ||
            String(m.phone ?? "").toLowerCase().includes(term)
          );
        });
      people.value = normalized;
      rosterTotal.value = normalized.length;
      rosterLock.value = res.rosterLock;
      addPlayersLock.value = res.addPlayersLock ?? null;
      rosterPlayersCount.value = res.playersCount ?? 0;
      rosterMinPlayers.value = res.minPlayersPerTeam ?? null;
      rosterMaxPlayers.value = res.maxPlayersPerTeam ?? null;
      rosterIssues.value = res.issues ?? [];
      return;
    }

    const res = await leagueStore.getRosterCandidates(
      leagueId.value,
      rosterTarget.value.id,
      {
        page: rosterPage.value,
        pageSize: rosterPageSize.value,
        ...(rosterRole.value ? { role: rosterRole.value } : {}),
        ...(rosterSearch.value ? { search: rosterSearch.value } : {}),
      },
    );
    people.value = res.items;
    rosterTotal.value = res.total;
    rosterLock.value = res.rosterLock;
    addPlayersLock.value = res.addPlayersLock ?? null;
    rosterPlayersCount.value = res.playersCount ?? 0;
    rosterMinPlayers.value = res.minPlayersPerTeam ?? null;
    rosterMaxPlayers.value = res.maxPlayersPerTeam ?? null;
    rosterIssues.value = res.issues ?? [];
  } catch {
    people.value = [];
  } finally {
    leagueStore.rosterLoading = false;
  }
};

let rosterSearchTimeout: ReturnType<typeof setTimeout> | null = null;
const onRosterSearchChange = () => {
  if (rosterSearchTimeout) clearTimeout(rosterSearchTimeout);
  rosterSearchTimeout = setTimeout(() => {
    rosterPage.value = 1;
    loadRoster();
  }, 300);
};

const onRosterFilterChange = () => {
  rosterPage.value = 1;
  loadRoster();
};

const onRosterOptionsChange = (options: { page: number; itemsPerPage: number }) => {
  rosterPage.value = options.page;
  rosterPageSize.value = options.itemsPerPage;
  loadRoster();
};

const toggle = async (person: any) => {
  if (isFinishedLeague.value || rosterLock.value) return;
  const tmId = person.teamMemberId;
  busyId.value = personKey(person);
  try {
    if (person.selected) {
      const memberId = person.leagueTeamMemberId;
      if (!memberId) return;
      const ok = await leagueStore.removeRosterMember(
        leagueId.value,
        rosterTarget.value.id,
        memberId,
      );
      if (!ok) return;
      await loadRoster();
    } else {
      if (!tmId) return;
      const created = await leagueStore.addRosterMembers(
        leagueId.value,
        rosterTarget.value.id,
        [tmId],
      );
      if (!created) return;
      await loadRoster();
    }
    loadLeagueTeams();
  } finally {
    busyId.value = null;
  }
};

const openRoster = (item: any) => {
  rosterTarget.value = item;
  rosterLock.value = null;
  addPlayersLock.value = null;
  rosterPlayersCount.value = 0;
  rosterMinPlayers.value = null;
  rosterMaxPlayers.value = null;
  rosterIssues.value = [];
  rosterSearch.value = "";
  rosterRole.value = null;
  rosterPage.value = 1;
  people.value = [];
  rosterOpen.value = true;
  if (dropdownStore.teamMemberRoles.length === 0) {
    dropdownStore.getTeamMemberRoles();
  }
  loadRoster();
};

onMounted(() => {
  if (!hasPermission("league-teams.view")) return;
  loadMain();
  loadPendingInvitesCount();
  if (dropdownStore.leagueStatuses.length === 0) {
    dropdownStore.getLeagueStatuses();
  }
  if (hasPermission("leagues.view")) {
    leagueStore.getLeagueById(leagueId.value, { silent: true }).then((detail) => {
      editionInfo.value = detail;
    });
  }
});
</script>
