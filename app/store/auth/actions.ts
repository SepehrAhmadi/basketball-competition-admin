import { jwtDecode } from "jwt-decode";
import { useApi } from "~/composables/useApi";
import type { AccessTokenPayload, useAuthState } from "./state";
import { useHandlerStore } from "../handler";

type StateType = ReturnType<typeof useAuthState>;

export function useAuthActions(state: StateType) {
  const handlerStore = useHandlerStore();
  const tokenCookie = useCookie<string | null>("token");

  const setSession = (token: string) => {
    tokenCookie.value = token;
    try {
      const decoded = jwtDecode<AccessTokenPayload & Record<string, any>>(
        token,
      );
      const raw: Record<string, any> = decoded as Record<string, any>;
      state.userId.value =
        (decoded.userId as number) ??
        (raw.sub as number) ??
        (raw.id as number) ??
        (raw.userId as number) ??
        null;
      state.adminLevel.value = (decoded.adminLevel ??
        null) as StateType["adminLevel"]["value"];
      state.roles.value = Array.isArray(decoded.roles)
        ? decoded.roles
        : Array.isArray(raw.role)
          ? raw.role
          : [];
      state.permissions.value = Array.isArray(decoded.permissions)
        ? decoded.permissions
        : Array.isArray(raw.perms)
          ? raw.perms
          : [];
    } catch {
      // Decode-only for UI claims; server remains the enforcer.
      state.userId.value = null;
      state.roles.value = [];
      state.permissions.value = [];
    }
  };

  const clearSession = () => {
    tokenCookie.value = null;
    state.userId.value = null;
    state.adminLevel.value = null;
    state.roles.value = [];
    state.permissions.value = [];
    state.adminUser.value = null;
    state.loginResult.value = null;
    state.sessions.value = [];
  };

  // Called once at app boot — silently resumes a session from the httpOnly cookie.
  const bootstrapSession = () => {
    const axios = useApi();

    return axios
      .post("/auth/refresh-token", {}, { withCredentials: true })
      .then(async (res) => {
        const token = res.data?.data?.accessToken;
        if (token) {
          setSession(token);
          if (res.data.data?.user) {
            state.adminUser.value = res.data.data.user;
          } else {
            try {
              const me = await axios.get("/users/me");
              state.adminUser.value = me.data?.data ?? null;
            } catch {
              state.adminUser.value = null;
            }
          }
        } else {
          clearSession();
        }
      })
      .catch(() => {
        // No valid cookie — just means "not logged in", not an error to show.
        clearSession();
      })
      .finally(() => {
        state.isReady.value = true;
      });
  };

  const adminLogin = (value: any) => {
    const axios = useApi();
    state.loading.value = true;

    return axios
      .post("/auth/admin/login", value, { withCredentials: true })
      .then((res) => {
        state.loginResult.value = res.data;
        state.adminUser.value = res.data.data?.user ?? null;
        if (res.data.data?.accessToken) {
          setSession(res.data.data.accessToken);
        }
        navigateTo("/");
        handlerStore.setSuccess(res.data.message);
      })
      .catch((err) => {
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
      })
      .finally(() => {
        state.loading.value = false;
      });
  };

  const requestOtp = (payload: {
    phone: string;
    purpose: "ADMIN_LOGIN" | "RESET_PASSWORD";
  }): Promise<
    | { ok: true; expiresInSeconds: number; resendAvailableInSeconds: number }
    | { ok: false; status?: number }
  > => {
    const axios = useApi();
    state.loading.value = true;

    return axios
      .post("/auth/otp/request", payload)
      .then((res) => {
        handlerStore.setSuccess(res.data.message);
        return {
          ok: true as const,
          expiresInSeconds: Number(res.data?.data?.expiresInSeconds ?? 60),
          resendAvailableInSeconds: Number(
            res.data?.data?.resendAvailableInSeconds ?? 60,
          ),
        };
      })
      .catch((err) => {
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
        return { ok: false as const, status: err.response?.status };
      })
      .finally(() => {
        state.loading.value = false;
      });
  };

  const verifyOtp = (payload: {
    phone: string;
    purpose: "RESET_PASSWORD";
    code: string;
  }): Promise<
    | { ok: true; otpVerificationToken: string; expiresInSeconds: number }
    | { ok: false; status?: number }
  > => {
    const axios = useApi();
    state.loading.value = true;

    return axios
      .post("/auth/otp/verify", payload)
      .then((res) => {
        handlerStore.setSuccess(res.data.message);
        return {
          ok: true as const,
          otpVerificationToken: String(
            res.data?.data?.otpVerificationToken ?? "",
          ),
          expiresInSeconds: Number(res.data?.data?.expiresInSeconds ?? 600),
        };
      })
      .catch((err) => {
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
        return { ok: false as const, status: err.response?.status };
      })
      .finally(() => {
        state.loading.value = false;
      });
  };

  const adminLoginWithOtp = (payload: { phone: string; code: string }) => {
    const axios = useApi();
    state.loading.value = true;

    return axios
      .post("/auth/admin/login/otp", payload, { withCredentials: true })
      .then((res) => {
        state.loginResult.value = res.data;
        state.adminUser.value = res.data.data?.user ?? null;
        if (res.data.data?.accessToken) {
          setSession(res.data.data.accessToken);
        }
        navigateTo("/");
        handlerStore.setSuccess(res.data.message);
      })
      .catch((err) => {
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
      })
      .finally(() => {
        state.loading.value = false;
      });
  };

  const resetPassword = (payload: {
    otpVerificationToken: string;
    newPassword: string;
  }): Promise<boolean> => {
    const axios = useApi();
    state.loading.value = true;

    return axios
      .post("/auth/reset-password", payload, { withCredentials: true })
      .then((res) => {
        handlerStore.setSuccess(res.data.message);
        return true;
      })
      .catch((err) => {
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
        return false;
      })
      .finally(() => {
        state.loading.value = false;
      });
  };

  const refreshToken = () => {
    const axios = useApi();

    return axios
      .post("/auth/refresh-token", {}, { withCredentials: true })
      .then((res) => {
        if (res.data.data?.accessToken) {
          setSession(res.data.data.accessToken);
        }
      })
      .catch((err) => {
        console.log(err);
        clearSession();
        handlerStore.setUnauthorized();
      });
  };

  const logout = () => {
    const axios = useApi();
    handlerStore.loadingBtn = true;

    return axios
      .post("/auth/logout", {}, { withCredentials: true })
      .then(() => {
        clearSession();
        navigateTo("/auth");
      })
      .catch((err) => {
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
      })
      .finally(() => {
        handlerStore.loadingBtn = false;
      });
  };

  const getSessions = () => {
    const axios = useApi();
    state.sessionsLoading.value = true;

    return axios
      .get("/auth/sessions", { withCredentials: true })
      .then((res) => {
        const items = res.data?.data?.items ?? [];
        state.sessions.value = Array.isArray(items) ? items : [];
        return state.sessions.value;
      })
      .catch((err) => {
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
        return [];
      })
      .finally(() => {
        state.sessionsLoading.value = false;
      });
  };

  const revokeSession = (sessionId: number) => {
    const axios = useApi();
    handlerStore.loadingBtn = true;

    return axios
      .delete(`/auth/sessions/${sessionId}`, { withCredentials: true })
      .then((res) => {
        const revokedCurrent = Boolean(res.data?.data?.revokedCurrent);
        state.sessions.value = state.sessions.value.filter(
          (item) => item.id !== sessionId,
        );
        handlerStore.setSuccess(res.data.message);
        if (revokedCurrent) {
          clearSession();
          navigateTo("/auth");
        }
        return { ok: true, revokedCurrent };
      })
      .catch((err) => {
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
        return { ok: false, revokedCurrent: false };
      })
      .finally(() => {
        handlerStore.loadingBtn = false;
      });
  };

  const logoutAll = () => {
    const axios = useApi();
    handlerStore.loadingBtn = true;

    return axios
      .post("/auth/logout-all", {}, { withCredentials: true })
      .then((res) => {
        handlerStore.setSuccess(res.data.message);
        clearSession();
        navigateTo("/auth");
        return true;
      })
      .catch((err) => {
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
        return false;
      })
      .finally(() => {
        handlerStore.loadingBtn = false;
      });
  };

  return {
    setSession,
    clearSession,
    bootstrapSession,
    adminLogin,
    requestOtp,
    verifyOtp,
    adminLoginWithOtp,
    resetPassword,
    refreshToken,
    logout,
    getSessions,
    revokeSession,
    logoutAll,
  };
}
