import { useApi } from "~/composables/useApi";
import type { useDropdownState } from "./state";
import { useHandlerStore } from "../handler";

type StateType = ReturnType<typeof useDropdownState>;

type PaginatedDropdownParams = {
  search?: string;
  page?: number;
  pageSize?: number;
  role?: string;
};

export function useDropdownActions(state: StateType) {
  const handlerStore = useHandlerStore();

  const getRoles = () => {
    const axios = useApi();

    return axios
      .get("/dropdown/roles")
      .then((res) => {
        const list = res.data.data.roles ?? res.data.data ?? [];
        state.roles.value = Array.isArray(list) ? list : [];
      })
      .catch((err) => {
        console.log(err);
        handlerStore.setError(err.response?.data?.message || "خطای سرور");
      });
  };

  const getUserStatuses = () => {
    const axios = useApi();

    return axios
      .get("/dropdowns/user-statuses")
      .then((res) => {
        const list = res.data.data.items ?? [];
        state.userStatuses.value = Array.isArray(list) ? list : [];
      })
      .catch((err) => {
        console.log(err);
        handlerStore.setError(err.response?.data?.message || "خطای سرور");
      });
  };

  const getSeasonStatuses = () => {
    const axios = useApi();

    return axios
      .get("/dropdowns/season-statuses")
      .then((res) => {
        const list = res.data.data.items ?? [];
        state.seasonStatuses.value = Array.isArray(list) ? list : [];
      })
      .catch((err) => {
        console.log(err);
        handlerStore.setError(err.response?.data?.message || "خطای سرور");
      });
  };

  const getLeagueSeriesStatuses = () => {
    const axios = useApi();

    return axios
      .get("/dropdowns/league-series-statuses")
      .then((res) => {
        const list = res.data.data.items ?? [];
        state.leagueSeriesStatuses.value = Array.isArray(list) ? list : [];
      })
      .catch((err) => {
        console.log(err);
        handlerStore.setError(err.response?.data?.message || "خطای سرور");
      });
  };

  const getLeagueStatuses = () => {
    const axios = useApi();

    return axios
      .get("/dropdown/league-statuses")
      .then((res) => {
        const list = res.data.data.statuses ?? [];
        state.leagueStatuses.value = Array.isArray(list) ? list : [];
      })
      .catch((err) => {
        console.log(err);
        handlerStore.setError(
          err.response?.data?.message || "خطا در دریافت وضعیت‌های لیگ",
        );
      });
  };

  const getTeamMemberRoles = () => {
    const axios = useApi();

    return axios
      .get("/dropdowns/team-member-roles")
      .then((res) => {
        const list = res.data.data.items ?? [];
        state.teamMemberRoles.value = Array.isArray(list) ? list : [];
      })
      .catch((err) => {
        console.log(err);
        handlerStore.setError(err.response?.data?.message || "خطای سرور");
      });
  };

  const getDropdownUsers = (
    params?: string | PaginatedDropdownParams,
  ) => {
    const axios = useApi();
    const query: Record<string, any> =
      typeof params === "string"
        ? { role: params, page: 1, pageSize: 100 }
        : { page: 1, pageSize: 100, ...(params ?? {}) };

    return axios
      .get("/dropdowns/users", { params: query })
      .then((res) => {
        const list = res.data.data.items ?? [];
        state.usersResult.value = Array.isArray(list) ? list : [];
      })
      .catch((err) => {
        console.log(err);
        handlerStore.setError(err.response?.data?.message || "خطای سرور");
      });
  };

  // Dedicated role-filtered user list for team roster so it never pollutes
  // the unfiltered manager dropdown on the organizations page.
  let latestRosterUsersRequest = 0;
  const getRosterUsersDropdown = (
    role?: string,
    params?: {
      search?: string;
      page?: number;
      pageSize?: number;
      teamId?: number | string;
      ageCategoryId?: number;
      seasonId?: number | string;
      onlyEligible?: string;
    },
  ) => {
    const axios = useApi();
    const requestId = ++latestRosterUsersRequest;
    const query: Record<string, any> = {
      page: 1,
      pageSize: 100,
      ...(params ?? {}),
      ...(role ? { role } : {}),
    };

    return axios
      .get("/dropdowns/users", { params: query })
      .then((res) => {
        if (requestId !== latestRosterUsersRequest) return;
        const list = res.data.data.items ?? [];
        state.rosterUsersResult.value = Array.isArray(list) ? list : [];
      })
      .catch((err) => {
        console.log(err);
        if (requestId !== latestRosterUsersRequest) return;
        handlerStore.setError(err.response?.data?.message || "خطای سرور");
      });
  };

  const getSeasons = (params?: PaginatedDropdownParams) => {
    const axios = useApi();

    return axios
      .get("/dropdowns/seasons", {
        params: { page: 1, pageSize: 100, ...(params ?? {}) },
      })
      .then((res) => {
        const list = res.data.data.items ?? [];
        state.seasonsResult.value = Array.isArray(list) ? list : [];
      })
      .catch((err) => {
        console.log(err);
        handlerStore.setError(err.response?.data?.message || "خطای سرور");
      });
  };

  const getAgeCategoriesDropdown = (params?: PaginatedDropdownParams) => {
    const axios = useApi();

    return axios
      .get("/dropdowns/age-categories", {
        params: { page: 1, pageSize: 100, ...(params ?? {}) },
      })
      .then((res) => {
        const list = res.data.data.items ?? [];
        state.ageCategoriesResult.value = Array.isArray(list) ? list : [];
      })
      .catch((err) => {
        console.log(err);
        handlerStore.setError(err.response?.data?.message || "خطای سرور");
      });
  };

  const getOrganizationStatuses = (includeAll = false) => {
    const axios = useApi();

    return axios
      .get("/dropdowns/organization-statuses", {
        params: includeAll ? { includeAll: "true" } : {},
      })
      .then((res) => {
        const list = res.data.data.items ?? [];
        if (includeAll) {
          state.organizationFilterStatuses.value = Array.isArray(list) ? list : [];
        } else {
          state.organizationStatuses.value = Array.isArray(list) ? list : [];
        }
      })
      .catch((err) => {
        console.log(err);
        handlerStore.setError(err.response?.data?.message || "خطای سرور");
      });
  };

  const getOrganizationDropdown = (params?: PaginatedDropdownParams) => {
    const axios = useApi();

    return axios
      .get("/dropdowns/organizations", {
        params: { page: 1, pageSize: 100, ...(params ?? {}) },
      })
      .then((res) => {
        const list = res.data.data.items ?? [];
        state.organizationsResult.value = Array.isArray(list) ? list : [];
      })
      .catch((err) => {
        console.log(err);
        handlerStore.setError(err.response?.data?.message || "خطای سرور");
      });
  };

  const getTeamsDropdown = (params?: PaginatedDropdownParams & { organizationId?: number }) => {
    const axios = useApi();

    return axios
      .get("/dropdowns/teams", {
        params: { page: 1, pageSize: 100, ...(params ?? {}) },
      })
      .then((res) => {
        const list = res.data.data.items ?? [];
        state.teamsResult.value = Array.isArray(list) ? list : [];
      })
      .catch((err) => {
        console.log(err);
        state.teamsResult.value = [];
        handlerStore.setError(err.response?.data?.message || "خطای سرور");
      });
  };

  const getLeagueDropdown = (params?: any) => {
    const axios = useApi();

    return axios
      .get("/dropdowns/admin/league-editions", { params })
      .then((res) => {
        const list = res.data.data.items ?? [];
        state.leaguesResult.value = Array.isArray(list) ? list : [];
      })
      .catch((err) => {
        console.log(err);
        state.leaguesResult.value = [];
        handlerStore.setError(err.response?.data?.message || "خطای سرور");
      });
  };

  const getLeagueSeriesDropdown = (params?: any) => {
    const axios = useApi();

    return axios
      .get("/dropdowns/admin/league-series", { params })
      .then((res) => {
        const list = res.data.data.items ?? [];
        state.leagueSeriesResult.value = Array.isArray(list) ? list : [];
      })
      .catch((err) => {
        console.log(err);
        state.leagueSeriesResult.value = [];
        handlerStore.setError(err.response?.data?.message || "خطای سرور");
      });
  };

  const getTeamStatuses = (includeAll = false) => {
    const axios = useApi();

    return axios
      .get("/dropdowns/team-statuses", {
        params: includeAll ? { includeAll: "true" } : {},
      })
      .then((res) => {
        const list = res.data.data.items ?? [];
        if (includeAll) {
          state.teamFilterStatuses.value = Array.isArray(list) ? list : [];
        } else {
          state.teamStatuses.value = Array.isArray(list) ? list : [];
        }
      })
      .catch((err) => {
        console.log(err);
        handlerStore.setError(err.response?.data?.message || "خطای سرور");
      });
  };

  const getLeagueFormats = () => {
    const axios = useApi();

    return axios
      .get("/dropdown/league-formats")
      .then((res) => {
        const list = res.data.data.formats ?? res.data.data ?? [];
        state.leagueFormats.value = Array.isArray(list) ? list : [];
      })
      .catch((err) => {
        console.log(err);
        handlerStore.setError(
          err.response?.data?.message || "خطا در دریافت ساختارهای لیگ",
        );
      });
  };

  const getGroupRoundTypes = () => {
    const axios = useApi();

    return axios
      .get("/dropdown/group-round-types")
      .then((res) => {
        const list = res.data.data.roundTypes ?? res.data.data ?? [];
        state.groupRoundTypes.value = Array.isArray(list) ? list : [];
      })
      .catch((err) => {
        console.log(err);
        handlerStore.setError(
          err.response?.data?.message || "خطا در دریافت انواع دور مسابقات گروهی",
        );
      });
  };

  const getLeagueGroupDropdown = (leagueEditionId: number | string) => {
    const axios = useApi();

    return axios
      .get("/dropdowns/admin/league-groups", {
        params: { leagueEditionId, page: 1, pageSize: 100 },
      })
      .then((res) => {
        const list = res.data.data.items ?? [];
        state.leagueGroupsResult.value = Array.isArray(list) ? list : [];
      })
      .catch((err) => {
        console.log(err);
        state.leagueGroupsResult.value = [];
        handlerStore.setError(err.response?.data?.message || "خطای سرور");
      });
  };

  let latestLeagueTeamsRequest = 0;

  const getLeagueTeamDropdown = (
    leagueEditionId: number | string,
    groupId?: number | null,
  ) => {
    const axios = useApi();
    const requestId = ++latestLeagueTeamsRequest;

    return axios
      .get("/dropdowns/admin/league-teams", {
        params: {
          leagueEditionId,
          page: 1,
          pageSize: 100,
          ...(groupId ? { groupId } : {}),
        },
      })
      .then((res) => {
        if (requestId !== latestLeagueTeamsRequest) return;
        const list = res.data.data.items ?? [];
        state.leagueTeamsResult.value = Array.isArray(list) ? list : [];
      })
      .catch((err) => {
        console.log(err);
        if (requestId !== latestLeagueTeamsRequest) return;
        state.leagueTeamsResult.value = [];
        handlerStore.setError(err.response?.data?.message || "خطای سرور");
      });
  };

  const getGameStatuses = () => {
    const axios = useApi();

    return axios
      .get("/dropdown/game-statuses")
      .then((res) => {
        const list = res.data.data.statuses ?? [];
        state.gameStatuses.value = Array.isArray(list) ? list : [];
      })
      .catch((err) => {
        console.log(err);
        handlerStore.setError(
          err.response?.data?.message || "خطا در دریافت وضعیت‌های بازی",
        );
      });
  };

  const getGameEventTypes = () => {
    const axios = useApi();

    return axios
      .get("/dropdown/game-event-types")
      .then((res) => {
        const list = res.data.data.eventTypes ?? [];
        state.gameEventTypes.value = Array.isArray(list) ? list : [];
      })
      .catch((err) => {
        console.log(err);
        handlerStore.setError(
          err.response?.data?.message || "خطا در دریافت انواع رویدادهای بازی",
        );
      });
  };

  const clearLeagueDropdowns = () => {
    latestLeagueTeamsRequest += 1;
    state.leagueGroupsResult.value = [];
    state.leagueTeamsResult.value = [];
  };

  return {
    getRoles,
    getUserStatuses,
    getSeasonStatuses,
    getLeagueSeriesStatuses,
    getLeagueStatuses,
    getTeamMemberRoles,
    getDropdownUsers,
    getRosterUsersDropdown,
    getOrganizationStatuses,
    getSeasons,
    getAgeCategoriesDropdown,
    getOrganizationDropdown,
    getTeamsDropdown,
    getLeagueDropdown,
    getLeagueSeriesDropdown,
    getTeamStatuses,
    getLeagueFormats,
    getGroupRoundTypes,
    getLeagueGroupDropdown,
    getLeagueTeamDropdown,
    getGameStatuses,
    getGameEventTypes,
    clearLeagueDropdowns,
  };
}
