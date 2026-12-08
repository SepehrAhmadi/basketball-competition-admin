import { useApi } from "~/composables/useApi";
import type { useUserState } from "./state";
import { useHandlerStore } from "../handler";
import { useAuthStore } from "../auth";

type StateType = ReturnType<typeof useUserState>;

export function useUserActions(state: StateType) {
  const handlerStore = useHandlerStore();
  const authStore = useAuthStore();

  const getUsers = (params: any) => {
    const axios = useApi();
    state.loading.value = true;

    return axios
      .get("/admin/users", { params })
      .then((res) => {
        state.userList.value = res.data.data.items;
        state.userListMeta.value = {
          total: res.data.data.total,
          page: res.data.data.page,
          pageSize: res.data.data.pageSize,
        };
      })
      .catch((err) => {
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
      })
      .finally(() => {
state.loading.value = false
      });
  };

  const getUserById = (id: number) => {
    const axios = useApi();
    state.loading.value = true;

    return axios
      .get(`/admin/users/${id}`)
      .then((res) => {
        state.userDetail.value = res.data.data;
      })
      .catch((err) => {
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
      })
      .finally(() => {
state.loading.value = false
      });
  };

  const createUser = (value: any): Promise<boolean> => {
    const axios = useApi();
    handlerStore.loadingBtn = true;

    return axios
      .post("/admin/users", value)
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
        handlerStore.loadingBtn = false;
      });
  };

  const updateUser = (id: number, value: any): Promise<boolean> => {
    const axios = useApi();
    handlerStore.loadingBtn = true;

    return axios
      .put(`/admin/users/${id}`, value)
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
        handlerStore.loadingBtn = false;
      });
  };

  const deleteUser = (id: number): Promise<boolean> => {
    const axios = useApi();
    handlerStore.loadingBtn = true;

    return axios
      .delete(`/admin/users/${id}`)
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
        handlerStore.loadingBtn = false;
      });
  };

  const restoreUser = (
    id: number,
    value: { phone?: string; email?: string; nationalId?: string } = {},
  ): Promise<boolean> => {
    const axios = useApi();
    handlerStore.loadingBtn = true;

    return axios
      .post(`/admin/users/${id}/restore`, value)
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
        handlerStore.loadingBtn = false;
      });
  };

  const resetPassword = (id: number, newPassword: string): Promise<boolean> => {
    const axios = useApi();
    handlerStore.loadingBtn = true;

    return axios
      .patch(`/admin/users/${id}/password`, { newPassword })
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
        handlerStore.loadingBtn = false;
      });
  };

  // ─── Admin Status Toggle ──
  const setAdminStatus = (userId: number | string, isAdmin: boolean) => {
    const axios = useApi();
    handlerStore.loadingBtn = true;

    return axios
      .put(`/admin/users/${userId}/admin-status`, { isAdmin })
      .then((res) => {
        handlerStore.setSuccess(res.data.message);
        return res.data.data;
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

  // ─── Permissions ──
  const getPermissionCatalog = () => {
    const axios = useApi();
    return axios
      .get("/admin/users/permissions")
      .then((res) => res.data.data ?? [])
      .catch((err) => {
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
        return [];
      });
  };

  const getUserPermissions = (userId: number | string) => {
    const axios = useApi();
    return axios
      .get(`/admin/users/${userId}/permissions`)
      .then((res) => res.data.data?.permissions ?? [])
      .catch((err) => {
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
        return [];
      });
  };

  const replaceUserPermissions = (userId: number | string, permissions: string[]) => {
    const axios = useApi();
    handlerStore.loadingBtn = true;

    return axios
      .put(`/admin/users/${userId}/permissions`, { permissions })
      .then((res) => {
        handlerStore.setSuccess(res.data.message);
        return res.data.data?.permissions ?? [];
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

  const getCurrentUser = () => {
    const axios = useApi();

    return axios
      .get("/users/me")
      .then((res) => {
        state.currentUser.value = res.data?.data ?? res.data ?? null;
        return state.currentUser.value;
      })
      .catch((err) => {
        console.log(err);
        state.currentUser.value = null;
        return null;
      });
  };

  // ─── Self profile (/users/me) ──
  const getMe = getCurrentUser;

  const syncAdminUser = (profile: any) => {
    if (!profile) return;
    authStore.adminUser = {
      ...(authStore.adminUser ?? {}),
      fullName: profile.fullName ?? authStore.adminUser?.fullName,
      avatarUrl:
        profile.avatarUrl !== undefined
          ? profile.avatarUrl
          : authStore.adminUser?.avatarUrl,
    };
  };

  const updateMe = (value: any) => {
    const axios = useApi();
    handlerStore.loadingBtn = true;

    return axios
      .patch("/users/me", value)
      .then((res) => {
        state.currentUser.value =
          res.data?.data ?? state.currentUser.value;
        syncAdminUser(state.currentUser.value);
        handlerStore.setSuccess(res.data.message);
        return state.currentUser.value;
      })
      .catch((err) => {
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
        return null;
      })
      .finally(() => {
        handlerStore.loadingBtn = false;
      });
  };

  const uploadAvatar = (formData: FormData): Promise<boolean> => {
    const axios = useApi();
    handlerStore.loadingBtn = true;

    return axios
      .post("/users/me/avatar", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((res) => {
        const avatarUrl = res.data?.data?.avatarUrl ?? null;
        if (state.currentUser.value) {
          state.currentUser.value = {
            ...state.currentUser.value,
            avatarUrl,
          };
        }
        syncAdminUser({ avatarUrl });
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
        handlerStore.loadingBtn = false;
      });
  };

  const removeAvatar = (): Promise<boolean> => {
    const axios = useApi();
    handlerStore.loadingBtn = true;

    return axios
      .delete("/users/me/avatar")
      .then((res) => {
        if (state.currentUser.value) {
          state.currentUser.value = {
            ...state.currentUser.value,
            avatarUrl: null,
          };
        }
        syncAdminUser({ avatarUrl: null });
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
        handlerStore.loadingBtn = false;
      });
  };

  const changePassword = (value: any): Promise<boolean> => {
    const axios = useApi();
    handlerStore.loadingBtn = true;

    return axios
      .patch("/users/me/password", value)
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
        handlerStore.loadingBtn = false;
      });
  };

  const deleteMe = (): Promise<boolean> => {
    const axios = useApi();
    handlerStore.loadingBtn = true;

    return axios
      .delete("/users/me")
      .then((res) => {
        state.currentUser.value = null;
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
        handlerStore.loadingBtn = false;
      });
  };

  return {
    getUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser,
    restoreUser,
    resetPassword,
    setAdminStatus,
    getPermissionCatalog,
    getUserPermissions,
    replaceUserPermissions,
    getCurrentUser,
    getMe,
    updateMe,
    uploadAvatar,
    removeAvatar,
    changePassword,
    deleteMe,
  };
}
