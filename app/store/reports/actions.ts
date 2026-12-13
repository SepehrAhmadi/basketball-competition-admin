import { useApi } from "~/composables/useApi";
import type {
  AdminAuditReport,
  AdminCompetitionsReport,
  AdminDashboardReport,
  AdminOrganizationReportRow,
  AdminPlayerReportRow,
  AdminScopeFilter,
  AdminTeamDetailReport,
  AdminTeamReportRow,
  PlayerGameLogItem,
  ReportDisplayMode,
  useReportsState,
} from "./state";
import { useHandlerStore } from "../handler";

type StateType = ReturnType<typeof useReportsState>;

export function useReportsActions(state: StateType) {
  const handlerStore = useHandlerStore();

  const cleanParams = (query: Record<string, unknown>) => {
    const cleaned: Record<string, unknown> = {};
    Object.entries(query).forEach(([key, value]) => {
      if (value === undefined || value === null) return;
      if (typeof value === "string" && value.trim() === "") return;
      cleaned[key] = value;
    });
    return cleaned;
  };

  let playersReqId = 0;
  let playerLogReqId = 0;
  let teamsReqId = 0;
  let teamDetailReqId = 0;
  let competitionsReqId = 0;
  let orgsReqId = 0;
  let auditReqId = 0;

  const getDashboard = () => {
    const axios = useApi();
    state.dashboardLoading.value = true;

    return axios
      .get("/admin/reports/dashboard")
      .then((res) => {
        const data = (res.data?.data ?? null) as AdminDashboardReport | null;
        state.dashboard.value = data;
        return data;
      })
      .catch((err) => {
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
        return null;
      })
      .finally(() => {
        state.dashboardLoading.value = false;
      });
  };

  const getPlayersReport = (
    params: AdminScopeFilter & {
      minGames?: number;
      search?: string;
      mode?: ReportDisplayMode;
      sortBy?: string;
      sortDir?: "asc" | "desc";
      page?: number;
      pageSize?: number;
    },
  ) => {
    const axios = useApi();
    const requestId = ++playersReqId;
    state.playersLoading.value = true;

    return axios
      .get("/admin/reports/players", {
        params: cleanParams(params as Record<string, unknown>),
      })
      .then((res) => {
        if (requestId !== playersReqId) return null;
        const data = res.data?.data;
        state.playersList.value = (data?.items ?? []) as AdminPlayerReportRow[];
        state.playersTotal.value = Number(data?.total ?? 0);
        if (data?.mode) state.playersMode.value = data.mode;
        return data;
      })
      .catch((err) => {
        if (requestId !== playersReqId) return null;
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
        return null;
      })
      .finally(() => {
        if (requestId === playersReqId) {
          state.playersLoading.value = false;
        }
      });
  };

  const getPlayerGameLog = (
    userId: number,
    params: AdminScopeFilter & { page?: number; pageSize?: number },
  ) => {
    const axios = useApi();
    const requestId = ++playerLogReqId;
    state.playerGameLogLoading.value = true;

    return axios
      .get(`/admin/reports/players/${userId}/game-log`, {
        params: cleanParams(params as Record<string, unknown>),
      })
      .then((res) => {
        if (requestId !== playerLogReqId) return null;
        const data = res.data?.data;
        state.playerGameLog.value = (data?.items ?? []) as PlayerGameLogItem[];
        state.playerGameLogTotal.value = Number(data?.total ?? 0);
        return data;
      })
      .catch((err) => {
        if (requestId !== playerLogReqId) return null;
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
        return null;
      })
      .finally(() => {
        if (requestId === playerLogReqId) {
          state.playerGameLogLoading.value = false;
        }
      });
  };

  const getTeamsReport = (
    params: AdminScopeFilter & {
      minGames?: number;
      search?: string;
      mode?: ReportDisplayMode;
      sortBy?: string;
      sortDir?: "asc" | "desc";
      page?: number;
      pageSize?: number;
    },
  ) => {
    const axios = useApi();
    const requestId = ++teamsReqId;
    state.teamsLoading.value = true;

    return axios
      .get("/admin/reports/teams", {
        params: cleanParams(params as Record<string, unknown>),
      })
      .then((res) => {
        if (requestId !== teamsReqId) return null;
        const data = res.data?.data;
        state.teamsList.value = (data?.items ?? []) as AdminTeamReportRow[];
        state.teamsTotal.value = Number(data?.total ?? 0);
        if (data?.mode) state.teamsMode.value = data.mode;
        return data;
      })
      .catch((err) => {
        if (requestId !== teamsReqId) return null;
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
        return null;
      })
      .finally(() => {
        if (requestId === teamsReqId) {
          state.teamsLoading.value = false;
        }
      });
  };

  const getTeamDetail = (teamId: number, params: AdminScopeFilter = {}) => {
    const axios = useApi();
    const requestId = ++teamDetailReqId;
    state.teamDetailLoading.value = true;

    return axios
      .get(`/admin/reports/teams/${teamId}/detail`, {
        params: cleanParams(params as Record<string, unknown>),
      })
      .then((res) => {
        if (requestId !== teamDetailReqId) return null;
        const data = (res.data?.data ?? null) as AdminTeamDetailReport | null;
        state.teamDetail.value = data;
        return data;
      })
      .catch((err) => {
        if (requestId !== teamDetailReqId) return null;
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
        return null;
      })
      .finally(() => {
        if (requestId === teamDetailReqId) {
          state.teamDetailLoading.value = false;
        }
      });
  };

  const getCompetitionsReport = (params: AdminScopeFilter = {}) => {
    const axios = useApi();
    const requestId = ++competitionsReqId;
    state.competitionsLoading.value = true;

    return axios
      .get("/admin/reports/competitions", {
        params: cleanParams(params as Record<string, unknown>),
      })
      .then((res) => {
        if (requestId !== competitionsReqId) return null;
        const data = (res.data?.data ?? null) as AdminCompetitionsReport | null;
        state.competitionsReport.value = data;
        return data;
      })
      .catch((err) => {
        if (requestId !== competitionsReqId) return null;
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
        return null;
      })
      .finally(() => {
        if (requestId === competitionsReqId) {
          state.competitionsLoading.value = false;
        }
      });
  };

  const getOrganizationsReport = (
    params: AdminScopeFilter & {
      search?: string;
      sortBy?: string;
      sortDir?: "asc" | "desc";
      page?: number;
      pageSize?: number;
    },
  ) => {
    const axios = useApi();
    const requestId = ++orgsReqId;
    state.organizationsLoading.value = true;

    return axios
      .get("/admin/reports/organizations", {
        params: cleanParams(params as Record<string, unknown>),
      })
      .then((res) => {
        if (requestId !== orgsReqId) return null;
        const data = res.data?.data;
        state.organizationsList.value = (data?.items ??
          []) as AdminOrganizationReportRow[];
        state.organizationsTotal.value = Number(data?.total ?? 0);
        return data;
      })
      .catch((err) => {
        if (requestId !== orgsReqId) return null;
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
        return null;
      })
      .finally(() => {
        if (requestId === orgsReqId) {
          state.organizationsLoading.value = false;
        }
      });
  };

  const getAuditReport = (
    params: AdminScopeFilter & { limit?: number } = {},
  ) => {
    const axios = useApi();
    const requestId = ++auditReqId;
    state.auditLoading.value = true;

    return axios
      .get("/admin/reports/audit", {
        params: cleanParams(params as Record<string, unknown>),
      })
      .then((res) => {
        if (requestId !== auditReqId) return null;
        const data = (res.data?.data ?? null) as AdminAuditReport | null;
        state.auditReport.value = data;
        return data;
      })
      .catch((err) => {
        if (requestId !== auditReqId) return null;
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
        return null;
      })
      .finally(() => {
        if (requestId === auditReqId) {
          state.auditLoading.value = false;
        }
      });
  };

  return {
    getDashboard,
    getPlayersReport,
    getPlayerGameLog,
    getTeamsReport,
    getTeamDetail,
    getCompetitionsReport,
    getOrganizationsReport,
    getAuditReport,
  };
}
