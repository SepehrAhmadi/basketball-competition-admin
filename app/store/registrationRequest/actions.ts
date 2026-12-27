import { useApi } from "~/composables/useApi";
import { useHandlerStore } from "../handler";
import type { useRegistrationRequestState } from "./state";

type StateType = ReturnType<typeof useRegistrationRequestState>;

const errorMessage = (err: any) => err.response?.data?.message || "خطای سرور";

export function useRegistrationRequestActions(state: StateType) {
  const handlerStore = useHandlerStore();

  const getRequests = (params?: Record<string, any>) => {
    const axios = useApi();
    state.loading.value = true;

    return axios
      .get("/admin/league-registration-requests", { params })
      .then((res) => {
        const data = res.data.data ?? {};
        state.list.value = data.items ?? [];
        state.meta.value = data.meta ?? {
          total: data.total ?? 0,
          page: data.page ?? params?.page ?? 1,
          pageSize: data.pageSize ?? params?.pageSize ?? 12,
        };
      })
      .catch((err) => {
        console.log(err);
        handlerStore.setError(errorMessage(err));
      })
      .finally(() => {
        state.loading.value = false;
      });
  };

  const getSummary = () => {
    const axios = useApi();

    return axios
      .get("/admin/league-registration-requests/summary")
      .then((res) => {
        state.pendingCount.value = res.data.data?.pendingCount ?? 0;
        return state.pendingCount.value;
      })
      .catch(() => state.pendingCount.value);
  };

  const approveRequest = (requestId: number): Promise<any | null> => {
    const axios = useApi();
    state.actionLoadingId.value = requestId;
    handlerStore.loadingBtn = true;

    return axios
      .post(`/admin/league-registration-requests/${requestId}/approve`)
      .then((res) => {
        handlerStore.setSuccess(res.data.message);
        return res.data.data ?? true;
      })
      .catch((err) => {
        console.log(err);
        handlerStore.setError(errorMessage(err));
        return null;
      })
      .finally(() => {
        state.actionLoadingId.value = null;
        handlerStore.loadingBtn = false;
      });
  };

  const rejectRequest = (
    requestId: number,
    responseNote?: string,
  ): Promise<any | null> => {
    const axios = useApi();
    state.actionLoadingId.value = requestId;
    handlerStore.loadingBtn = true;

    const body = responseNote?.trim()
      ? { responseNote: responseNote.trim() }
      : {};

    return axios
      .post(`/admin/league-registration-requests/${requestId}/reject`, body)
      .then((res) => {
        handlerStore.setSuccess(res.data.message);
        return res.data.data ?? true;
      })
      .catch((err) => {
        console.log(err);
        handlerStore.setError(errorMessage(err));
        return null;
      })
      .finally(() => {
        state.actionLoadingId.value = null;
        handlerStore.loadingBtn = false;
      });
  };

  const cancelInvite = (requestId: number): Promise<any | null> => {
    const axios = useApi();
    state.actionLoadingId.value = requestId;
    handlerStore.loadingBtn = true;

    return axios
      .post(`/admin/league-registration-requests/${requestId}/cancel`)
      .then((res) => {
        handlerStore.setSuccess(res.data.message);
        return res.data.data ?? true;
      })
      .catch((err) => {
        console.log(err);
        handlerStore.setError(errorMessage(err));
        return null;
      })
      .finally(() => {
        state.actionLoadingId.value = null;
        handlerStore.loadingBtn = false;
      });
  };

  const fetchEditionInvites = (
    editionId: number | string,
    params?: Record<string, any>,
  ): Promise<{ items: any[]; total: number; page: number; pageSize: number }> => {
    const axios = useApi();

    return axios
      .get("/admin/league-registration-requests", {
        params: {
          editionId,
          direction: "ORGANIZER_INVITE",
          ...(params ?? {}),
        },
      })
      .then((res) => {
        const data = res.data.data ?? {};
        return {
          items: data.items ?? [],
          total: data.total ?? data.meta?.total ?? 0,
          page: data.page ?? params?.page ?? 1,
          pageSize: data.pageSize ?? params?.pageSize ?? 8,
        };
      })
      .catch((err) => {
        console.log(err);
        handlerStore.setError(errorMessage(err));
        return {
          items: [],
          total: 0,
          page: params?.page ?? 1,
          pageSize: params?.pageSize ?? 8,
        };
      });
  };

  const handleRealtimeNotification = (payload: any) => {
    if (payload?.entityType === "LEAGUE_REGISTRATION_REQUEST") {
      return getSummary();
    }
    return Promise.resolve(state.pendingCount.value);
  };

  return {
    getRequests,
    getSummary,
    approveRequest,
    rejectRequest,
    cancelInvite,
    fetchEditionInvites,
    handleRealtimeNotification,
  };
}
