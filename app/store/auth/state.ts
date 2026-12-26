import { ref } from "vue";

export type DomainRole = "COACH" | "PLAYER" | "REFEREE";
export type AdminLevel = "ADMIN" | "SUPER_ADMIN" | null;
export interface AccessTokenPayload {
  userId: number;
  roles: DomainRole[];
  adminLevel: AdminLevel;
  permissions: string[];
  sessionId?: number;
}

export interface UserSessionItem {
  id: number;
  deviceLabel: string;
  userAgent: string | null;
  ipAddress: string | null;
  createdAt: string;
  lastUsedAt: string;
  expiresAt: string;
  isCurrent: boolean;
}

export function useAuthState() {
  const loading = ref<boolean>(false);
  const loginResult = ref<any>(null);
  const adminUser = ref<any>(null);
  const sessions = ref<UserSessionItem[]>([]);
  const sessionsLoading = ref<boolean>(false);

  // ─── In-memory session (never persisted client-side) ──
  // Note: accessToken is now stored in a "token" cookie (useCookie).
  const userId = ref<number | null>(null);
  const roles = ref<DomainRole[]>([]);
  const adminLevel = ref<AdminLevel>(null);
  const permissions = ref<string[]>([]);
  // true once the boot-time refresh attempt has finished, success or fail
  const isReady = ref<boolean>(false);

  return {
    loading,
    loginResult,
    adminUser,
    sessions,
    sessionsLoading,
    userId,
    roles,
    adminLevel,
    permissions,
    isReady,
  };
}