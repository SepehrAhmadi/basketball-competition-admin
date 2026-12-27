import { useApi } from "~/composables/useApi";
import type { useLeagueState } from "./state";
import { useHandlerStore } from "../handler";

type StateType = ReturnType<typeof useLeagueState>;

export function useLeagueActions(state: StateType) {
  const handlerStore = useHandlerStore();

  // GET /admin/league-editions — verifyPermission("leagues.view")
  const getLeagues = (params: any) => {
    const axios = useApi();
    state.loading.value = true;

    return axios
      .get("/admin/league-editions", { params })
      .then((res) => {
        state.leagueList.value = res.data.data.items ?? res.data.data;
        state.leagueListMeta.value = res.data.data.meta ?? {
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
        state.loading.value = false;
      });
  };

  // GET /admin/league-editions/:editionId — verifyPermission("leagues.view")
  const getLeagueById = (
    id: number | string,
    options?: { silent?: boolean },
  ) => {
    const axios = useApi();
    const silent = options?.silent === true;
    if (!silent) state.loading.value = true;

    return axios
      .get(`/admin/league-editions/${id}`)
      .then((res) => {
        if (!silent) state.leagueDetail.value = res.data.data;
        return res.data.data;
      })
      .catch((err) => {
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
        return null;
      })
      .finally(() => {
        if (!silent) state.loading.value = false;
      });
  };

  // POST /admin/league-editions — verifyPermission("leagues.create")
  const createLeague = (value: any) => {
    const axios = useApi();
    handlerStore.loadingBtn = true;

    return axios
      .post("/admin/league-editions", value)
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

  // PUT /admin/league-editions/:editionId — verifyPermission("leagues.update")
  const updateLeague = (id: number | string, value: any) => {
    const axios = useApi();
    handlerStore.loadingBtn = true;

    return axios
      .put(`/admin/league-editions/${id}`, value)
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

  // PATCH /admin/league-editions/:editionId/status — verifyPermission("leagues.update")
  const updateLeagueStatus = (id: number | string, status: string) => {
    const axios = useApi();
    handlerStore.loadingBtn = true;

    return axios
      .patch(`/admin/league-editions/${id}/status`, { status })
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

  // DELETE /admin/league-editions/:editionId — verifyPermission("leagues.delete")
  const deleteLeague = (id: number | string) => {
    const axios = useApi();
    handlerStore.loadingBtn = true;

    return axios
      .delete(`/admin/league-editions/${id}`)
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

  const errorMessage = (err: any): string =>
    err.response?.data?.message || "خطای سرور";

  // ─── League format ────────────────────────────────────────────────────────

  // GET /admin/league-editions/:editionId/format returns { edition, lock }.
  let latestFormatRequest = 0;
  const getLeagueFormat = (id: number | string) => {
    const axios = useApi();
    const requestId = ++latestFormatRequest;
    state.formatLoading.value = true;

    return axios
      .get(`/admin/league-editions/${id}/format`)
      .then((res) => {
        if (requestId !== latestFormatRequest) return null;
        state.formatDetail.value = res.data.data;
        return res.data.data;
      })
      .catch((err) => {
        console.log(err);
        if (requestId !== latestFormatRequest) return null;
        handlerStore.setError(errorMessage(err));
        return null;
      })
      .finally(() => {
        if (requestId === latestFormatRequest) {
          state.formatLoading.value = false;
        }
      });
  };

  // PUT /admin/league-editions/:editionId/format returns { edition, lock }.
  const updateLeagueFormat = (id: number | string, value: any) => {
    const axios = useApi();
    handlerStore.loadingBtn = true;

    return axios
      .put(`/admin/league-editions/${id}/format`, value)
      .then((res) => {
        handlerStore.setSuccess(res.data.message);
        state.formatDetail.value = res.data.data;
        return true;
      })
      .catch((err) => {
        console.log(err);
        handlerStore.setError(errorMessage(err));
        return false;
      })
      .finally(() => {
        handlerStore.loadingBtn = false;
      });
  };

  // ─── League teams ───────────────────────────────────────────
  // Mutations resolve to `true` on success and `false` on failure, so
  // callers update the UI only when the request actually succeeded.

  // GET /admin/league-editions/:editionId/teams — verifyPermission("league-teams.view")
  const getLeagueTeams = (leagueId: number | string, params: any) => {
    const axios = useApi();
    state.leagueTeamLoading.value = true;

    return axios
      .get(`/admin/league-editions/${leagueId}/teams`, { params })
      .then((res) => {
        const data = res.data.data;
        state.leagueTeamList.value = data.items ?? data;
        state.registerLock.value = data.registerLock ?? null;
        state.leagueTeamMeta.value = data.meta ?? {
          total: data.total,
          page: data.page,
          pageSize: data.pageSize,
        };
      })
      .catch((err) => {
        console.log(err);
        handlerStore.setError(errorMessage(err));
      })
      .finally(() => {
        state.leagueTeamLoading.value = false;
      });
  };

  // GET /admin/league-editions/:editionId/eligible-teams — verifyPermission("league-teams.create")
  const getEligibleTeams = (leagueId: number | string, params: any) => {
    const axios = useApi();
    state.eligibleLoading.value = true;

    return axios
      .get(`/admin/league-editions/${leagueId}/eligible-teams`, { params })
      .then((res) => {
        const data = res.data.data;
        state.eligibleTeamList.value = data.items ?? data;
        state.eligibleTeamMeta.value = data.meta ?? {
          total: data.total,
          page: data.page,
          pageSize: data.pageSize,
        };
      })
      .catch((err) => {
        console.log(err);
        handlerStore.setError(errorMessage(err));
      })
      .finally(() => {
        state.eligibleLoading.value = false;
      });
  };

  // POST /admin/league-editions/:editionId/teams — verifyPermission("league-teams.create")
  const addTeamToLeague = (
    leagueId: number | string,
    teamId: number,
    note?: string,
  ): Promise<{ mode: "DIRECT" | "REQUEST"; leagueTeam?: any; request?: any } | null> => {
    const axios = useApi();
    handlerStore.loadingBtn = true;

    const payload: Record<string, any> = { teamId };
    if (note?.trim()) payload.note = note.trim();

    return axios
      .post(`/admin/league-editions/${leagueId}/teams`, payload)
      .then((res) => {
        handlerStore.setSuccess(res.data.message);
        return res.data.data ?? null;
      })
      .catch((err) => {
        console.log(err);
        handlerStore.setError(errorMessage(err));
        return null;
      })
      .finally(() => {
        handlerStore.loadingBtn = false;
      });
  };

  // DELETE /admin/league-editions/:editionId/teams/:leagueTeamId — verifyPermission("league-teams.delete")
  const removeTeamFromLeague = (
    leagueId: number | string,
    leagueTeamId: number,
  ) => {
    const axios = useApi();
    handlerStore.loadingBtn = true;

    return axios
      .delete(`/admin/league-editions/${leagueId}/teams/${leagueTeamId}`)
      .then((res) => {
        handlerStore.setSuccess(res.data.message);
        return true;
      })
      .catch((err) => {
        console.log(err);
        handlerStore.setError(errorMessage(err));
        return false;
      })
      .finally(() => {
        handlerStore.loadingBtn = false;
      });
  };

  // ─── League roster ──────────────────────────────────────────

  // GET .../teams/:leagueTeamId/members/candidates — verifyPermission("league-roster.view")
  const getRosterCandidates = (
    leagueId: number | string,
    leagueTeamId: number,
    params?: { page?: number; pageSize?: number; role?: string; search?: string },
  ): Promise<{
    items: any[];
    total: number;
    page: number;
    pageSize: number;
    playersCount: number;
    minPlayersPerTeam: number | null;
    maxPlayersPerTeam: number | null;
    issues: any[];
    addPlayersLock: any;
    rosterLock: any;
  }> => {
    const axios = useApi();

    return axios
      .get(
        `/admin/league-editions/${leagueId}/teams/${leagueTeamId}/members/candidates`,
        { params: { page: 1, pageSize: 20, ...(params ?? {}) } },
      )
      .then((res) => {
        const data = res.data.data;
        return {
          items: data.items ?? [],
          total: data.total ?? 0,
          page: data.page ?? 1,
          pageSize: data.pageSize ?? 20,
          playersCount: data.playersCount ?? 0,
          minPlayersPerTeam: data.minPlayersPerTeam ?? null,
          maxPlayersPerTeam: data.maxPlayersPerTeam ?? null,
          issues: data.issues ?? [],
          addPlayersLock: data.addPlayersLock ?? null,
          rosterLock: data.rosterLock ?? null,
        };
      })
      .catch((err) => {
        console.log(err);
        handlerStore.setError(errorMessage(err));
        throw err;
      });
  };

  // GET .../teams/:leagueTeamId/members — verifyPermission("league-roster.view")
  const getLeagueMembers = (
    leagueId: number | string,
    leagueTeamId: number,
    params?: { page?: number; pageSize?: number; role?: string },
  ): Promise<{
    items: any[];
    total: number;
    playersCount: number;
    minPlayersPerTeam: number | null;
    maxPlayersPerTeam: number | null;
    issues: any[];
    addPlayersLock: any;
    rosterLock: any;
  }> => {
    const axios = useApi();

    return axios
      .get(`/admin/league-editions/${leagueId}/teams/${leagueTeamId}/members`, {
        params: { page: 1, pageSize: 100, ...(params ?? {}) },
      })
      .then((res) => {
        const data = res.data.data;
        const items = data.items ?? [];
        return {
          items,
          total: data.total ?? items.length,
          playersCount: data.playersCount ?? 0,
          minPlayersPerTeam: data.minPlayersPerTeam ?? null,
          maxPlayersPerTeam: data.maxPlayersPerTeam ?? null,
          issues: data.issues ?? [],
          addPlayersLock: data.addPlayersLock ?? null,
          rosterLock: data.rosterLock ?? null,
        };
      })
      .catch((err) => {
        console.log(err);
        handlerStore.setError(errorMessage(err));
        throw err;
      });
  };

  // POST .../teams/:leagueTeamId/members — verifyPermission("league-roster.create")
  const addRosterMembers = (
    leagueId: number | string,
    leagueTeamId: number,
    teamMemberIds: number[],
  ) => {
    const axios = useApi();

    return axios
      .post(`/admin/league-editions/${leagueId}/teams/${leagueTeamId}/members`, {
        teamMemberIds,
      })
      .then((res) => {
        handlerStore.setSuccess(res.data.message);
        return res.data.data ?? true;
      })
      .catch((err) => {
        console.log(err);
        handlerStore.setError(errorMessage(err));
        return null;
      });
  };

  // DELETE .../teams/:leagueTeamId/members/:memberId — verifyPermission("league-roster.delete")
  const removeRosterMember = (
    leagueId: number | string,
    leagueTeamId: number,
    memberId: number,
  ) => {
    const axios = useApi();

    return axios
      .delete(
        `/admin/league-editions/${leagueId}/teams/${leagueTeamId}/members/${memberId}`,
      )
      .then((res) => {
        handlerStore.setSuccess(res.data.message);
        return true;
      })
      .catch((err) => {
        console.log(err);
        handlerStore.setError(errorMessage(err));
        return false;
      });
  };

  return {
    getLeagueTeams,
    getEligibleTeams,
    addTeamToLeague,
    removeTeamFromLeague,
    getRosterCandidates,
    getLeagueMembers,
    addRosterMembers,
    removeRosterMember,
    getLeagues,
    getLeagueById,
    createLeague,
    updateLeague,
    updateLeagueStatus,
    deleteLeague,
    getLeagueFormat,
    updateLeagueFormat,
  };
}
