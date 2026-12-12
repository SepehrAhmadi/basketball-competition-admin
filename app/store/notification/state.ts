export interface AdminNotificationItem {
  id: number;
  scope: "USER" | "ADMIN";
  type: string;
  action: string;
  requiredPermission: string | null;
  actorUserId: number | null;
  actorName: string | null;
  entityType: string | null;
  entityId: number | null;
  title: string;
  message: string;
  metadata: Record<string, unknown> | null;
  isRead: boolean;
  createdAt: string;
}

export function useNotificationState() {
  const items = ref<AdminNotificationItem[]>([]);
  const widgetItems = ref<AdminNotificationItem[]>([]);
  const total = ref(0);
  const unreadCount = ref(0);
  const page = ref(1);
  const pageSize = ref(10);
  const loading = ref(false);
  const widgetLoading = ref(false);
  const markingAll = ref(false);
  const markingIds = ref<number[]>([]);

  return {
    items,
    widgetItems,
    total,
    unreadCount,
    page,
    pageSize,
    loading,
    widgetLoading,
    markingAll,
    markingIds,
  };
}
