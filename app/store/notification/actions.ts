import { useApi } from "~/composables/useApi";
import { useHandlerStore } from "../handler";
import type { AdminNotificationItem, useNotificationState } from "./state";

type StateType = ReturnType<typeof useNotificationState>;

export function useNotificationActions(state: StateType) {
  const handlerStore = useHandlerStore();

  const fetchList = (params: {
    page?: number;
    pageSize?: number;
    unreadOnly?: boolean;
    fromDate?: string;
    toDate?: string;
  } = {}) => {
    const axios = useApi();
    state.loading.value = true;

    return axios
      .get("/admin/notifications", { params })
      .then((res) => {
        const data = res.data.data;
        state.items.value = data.items ?? [];
        state.total.value = data.total ?? 0;
        state.unreadCount.value = data.unreadCount ?? 0;
        state.page.value = data.page ?? params.page ?? 1;
        state.pageSize.value = data.pageSize ?? params.pageSize ?? 10;
      })
      .catch((err) => {
        const message = err.response?.data?.message || "خطا در دریافت اعلان‌ها";
        handlerStore.setError(message);
      })
      .finally(() => {
        state.loading.value = false;
      });
  };

  const fetchWidget = () => {
    const axios = useApi();
    state.widgetLoading.value = true;

    return axios
      .get("/admin/notifications", { params: { page: 1, pageSize: 8 } })
      .then((res) => {
        const data = res.data.data;
        state.widgetItems.value = data.items ?? [];
        state.unreadCount.value = data.unreadCount ?? 0;
      })
      .catch(() => {
        // Silent in header widget
      })
      .finally(() => {
        state.widgetLoading.value = false;
      });
  };

  const fetchUnreadCount = () => {
    const axios = useApi();
    return axios
      .get("/admin/notifications/unread-count")
      .then((res) => {
        state.unreadCount.value = res.data.data?.unreadCount ?? 0;
      })
      .catch(() => {});
  };

  const markRead = async (id: number): Promise<boolean> => {
    if (state.markingAll.value || state.markingIds.value.includes(id)) {
      return false;
    }
    const axios = useApi();
    state.markingIds.value = [...state.markingIds.value, id];
    try {
      await axios.patch(`/admin/notifications/${id}/read`);
      let wasUnread = false;

      const listItem = state.items.value.find((i) => i.id === id);
      if (listItem && !listItem.isRead) {
        listItem.isRead = true;
        wasUnread = true;
      }

      const widgetItem = state.widgetItems.value.find((i) => i.id === id);
      if (widgetItem && !widgetItem.isRead) {
        widgetItem.isRead = true;
        wasUnread = true;
      }

      if (wasUnread && state.unreadCount.value > 0) {
        state.unreadCount.value -= 1;
      }
      return true;
    } catch (err: any) {
      const message = err.response?.data?.message || "خطا در ثبت وضعیت اعلان";
      handlerStore.setError(message);
      return false;
    } finally {
      state.markingIds.value = state.markingIds.value.filter((x) => x !== id);
    }
  };

  const markAllRead = async (): Promise<boolean> => {
    if (state.markingAll.value) return false;
    const axios = useApi();
    state.markingAll.value = true;
    try {
      const res = await axios.patch("/admin/notifications/read-all");
      state.items.value.forEach((i) => {
        i.isRead = true;
      });
      state.widgetItems.value.forEach((i) => {
        i.isRead = true;
      });
      state.unreadCount.value = 0;
      handlerStore.setSuccess(
        res.data.message || "همه اعلان‌ها به عنوان خوانده‌شده ثبت شدند",
      );
      return true;
    } catch (err: any) {
      const message = err.response?.data?.message || "خطا در خواندن اعلان‌ها";
      handlerStore.setError(message);
      return false;
    } finally {
      state.markingAll.value = false;
    }
  };

  const pushIncoming = (notification: AdminNotificationItem) => {
    if (notification.scope !== "ADMIN") return;

    if (!state.widgetItems.value.some((i) => i.id === notification.id)) {
      state.widgetItems.value = [
        notification,
        ...state.widgetItems.value,
      ].slice(0, 8);
    }

    if (
      state.page.value === 1 &&
      !state.items.value.some((i) => i.id === notification.id)
    ) {
      state.items.value = [notification, ...state.items.value].slice(
        0,
        state.pageSize.value,
      );
      state.total.value += 1;
    }

    if (!notification.isRead) {
      state.unreadCount.value += 1;
    }
  };

  return {
    fetchList,
    fetchWidget,
    fetchUnreadCount,
    markRead,
    markAllRead,
    pushIncoming,
  };
}
