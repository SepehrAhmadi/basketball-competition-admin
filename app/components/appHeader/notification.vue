<template>
  <div class="tw:relative">
    <v-menu v-model="menu" :close-on-content-click="false" class="tw:relative tw:z-9999!">
      <template #activator="{ props }">
        <div
          class="tw:relative tw:w-10 tw:h-10 tw:flex tw:justify-center tw:items-center tw:bg-gray-200! tw:dark:bg-secondary-dark! tw:rounded-full tw:hover:bg-secondary-dark/80 tw:transition tw:duration-200 tw:cursor-pointer"
          v-bind="props"
          @click="onBellClick"
        >
          <icon-bell class="tw:text-[22px] tw:text-secondary-dark tw:dark:text-white!" />
          <span
            v-if="notificationStore.unreadCount > 0"
            class="tw:absolute tw:-top-1! tw:-right-1! tw:min-w-4.5 tw:h-4.5 tw:px-1! tw:rounded-full tw:bg-error tw:text-white tw:text-[10px] tw:font-bold tw:flex tw:items-center tw:justify-center tw:leading-none"
          >
            {{ badgeText }}
          </span>
        </div>
      </template>

      <div
        dir="rtl"
        class="tw:bg-white tw:dark:bg-secondary-dark! tw:rounded-lg tw:w-80 tw:sm:w-92 tw:overflow-hidden tw:mt-3! tw:border tw:border-gray-200 tw:dark:border-gray-700 tw:shadow-md"
      >
        <!-- Header -->
        <div
          class="tw:flex tw:items-center tw:justify-between tw:px-3.5! tw:py-2.5! tw:border-b tw:border-gray-200 tw:dark:border-gray-700"
        >
          <div class="tw:flex tw:items-center tw:gap-2">
            <span class="tw:text-[13px] tw:font-bold tw:text-gray-800 tw:dark:text-gray-100">
              اعلان‌ها
            </span>
            <span
              v-if="notificationStore.unreadCount > 0"
              class="tw:text-[10px] tw:leading-none tw:px-1.5! tw:py-0.5! tw:rounded-full tw:bg-error/10 tw:text-error tw:dark:bg-error/25 tw:dark:text-red-300"
            >
              {{ notificationStore.unreadCount }} جدید
            </span>
          </div>

          <v-btn
            v-if="notificationStore.unreadCount > 0"
            variant="outlined"
            size="x-small"
            color="primary"
            class="tw:text-[10px]! tw:px-2! tw:h-6! tw:rounded-md!"
            :loading="notificationStore.markingAll"
            :disabled="notificationStore.markingAll"
            @click="notificationStore.markAllRead()"
          >
            خواندن همه
          </v-btn>
        </div>

        <!-- Body -->
        <div class="tw:max-h-76 tw:overflow-y-auto custom-scroll">
          <div
            v-if="notificationStore.widgetLoading && notificationStore.widgetItems.length === 0"
            class="tw:flex tw:justify-center tw:py-8!"
          >
            <v-progress-circular indeterminate size="22" color="primary" />
          </div>

          <div
            v-else-if="notificationStore.widgetItems.length === 0"
            class="tw:flex tw:flex-col tw:items-center tw:justify-center tw:gap-2 tw:py-8! tw:text-gray-400 tw:dark:text-gray-400"
          >
            <icon-bell class="tw:text-[26px] tw:opacity-50" />
            <span class="tw:text-[12px]">اعلانی وجود ندارد</span>
          </div>

          <div v-else class="tw:divide-y tw:divide-gray-100 tw:dark:divide-gray-700/70">
            <div
              v-for="item in notificationStore.widgetItems"
              :key="item.id"
              class="tw:px-3.5! tw:py-2.5! tw:cursor-pointer tw:transition tw:duration-150 tw:hover:bg-gray-50 tw:dark:hover:bg-primary-dark/50"
              :class="[
                !item.isRead ? 'tw:bg-blue-50/50 tw:dark:bg-primary-dark/35' : '',
                notificationStore.markingAll || notificationStore.markingIds.includes(item.id)
                  ? 'tw:opacity-60 tw:pointer-events-none'
                  : '',
              ]"
              @click="onItemClick(item)"
            >
              <div class="tw:flex tw:items-center tw:justify-between tw:gap-2">
                <div class="tw:flex tw:items-center tw:gap-1.5 tw:min-w-0">
                  <span
                    v-if="!item.isRead"
                    class="tw:w-1.5 tw:h-1.5 tw:rounded-full tw:bg-info tw:shrink-0"
                  />
                  <span class="tw:text-[12px] tw:font-bold tw:text-gray-800 tw:dark:text-gray-100 tw:truncate">
                    {{ item.title }}
                  </span>
                </div>
                <span class="tw:text-[10px] tw:text-gray-400 tw:dark:text-gray-400 tw:shrink-0">
                  {{ formatDate(item.createdAt) }}
                </span>
              </div>

              <p class="tw:text-[11px] tw:leading-relaxed tw:text-gray-600 tw:dark:text-gray-300 tw:mt-1! tw:line-clamp-2">
                {{ item.message }}
              </p>

              <div
                v-if="item.actorName"
                class="tw:text-[10px] tw:text-gray-400 tw:dark:text-gray-400 tw:mt-1!"
              >
                توسط: {{ item.actorName }}
              </div>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div
          class="tw:p-2! tw:border-t tw:border-gray-200 tw:dark:border-gray-700"
        >
          <v-btn
            block
            size="small"
            variant="flat"
            class="tw:bg-secondary-dark! tw:dark:bg-primary-dark! tw:text-white! tw:rounded-md! tw:text-[12px]!"
            @click="goToAllNotifications"
          >
            مشاهده همه اعلان‌ها
          </v-btn>
        </div>
      </div>
    </v-menu>
  </div>
</template>

<script setup lang="ts">
import { useNotificationStore } from "~/store/notification";
import type { AdminNotificationItem } from "~/store/notification/state";
import { useRegistrationRequestStore } from "~/store/registrationRequest";

const menu = ref(false);
const router = useRouter();
const notificationStore = useNotificationStore();
const registrationRequestStore = useRegistrationRequestStore();
const { hasPermission } = usePermission();
const { $socket } = useNuxtApp();

const badgeText = computed(() =>
  notificationStore.unreadCount > 99 ? "99+" : String(notificationStore.unreadCount),
);

const formatDate = (iso: string) => {
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
};

const onBellClick = () => {
  notificationStore.fetchWidget();
};

const getNotificationRoute = (item: AdminNotificationItem): string | null => {
  switch (item.entityType) {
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
    default:
      return null;
  }
};

const onItemClick = async (item: AdminNotificationItem) => {
  if (
    notificationStore.markingAll ||
    notificationStore.markingIds.includes(item.id)
  ) {
    return;
  }
  if (!item.isRead) {
    await notificationStore.markRead(item.id);
  }
  const targetRoute = getNotificationRoute(item);
  if (targetRoute) {
    menu.value = false;
    router.push(targetRoute);
  }
};

const goToAllNotifications = () => {
  menu.value = false;
  router.push("/notifications");
};

const onIncomingNotification = (payload: AdminNotificationItem) => {
  notificationStore.pushIncoming(payload);
  if (hasPermission("league-registrations.view")) {
    registrationRequestStore.handleRealtimeNotification(payload);
  }
};

const tokenCookie = useCookie<string | null>("token");

const syncAdminSocket = (hasToken: boolean) => {
  if (!hasToken) {
    if ($socket?.connected) {
      $socket.disconnect();
    }
    return;
  }

  notificationStore.fetchWidget();

  if ($socket) {
    $socket.off("notification:new", onIncomingNotification);
    $socket.on("notification:new", onIncomingNotification);
    if ($socket.connected) {
      $socket.disconnect();
    }
    $socket.connect();
  }
};

watch(tokenCookie, (val) => {
  if (import.meta.client) {
    syncAdminSocket(Boolean(val));
  }
});

onMounted(() => {
  syncAdminSocket(Boolean(tokenCookie.value));
});

onBeforeUnmount(() => {
  if ($socket) {
    $socket.off("notification:new", onIncomingNotification);
  }
});
</script>
