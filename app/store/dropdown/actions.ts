import { useApi } from "~/composables/useApi";
import type { useDropdownState } from "./state";
import { useHandlerStore } from "../handler";

type StateType = ReturnType<typeof useDropdownState>;

export function useDropdownActions(state: StateType) {
  const handlerStore = useHandlerStore();

  const getUnits = () => {
    const axios = useApi();
    handlerStore.loading = true;

    return axios
      .get("/dropdown/units")
      .then((res) => {
        state.unitsResult.value = res.data.data.units;
      })
      .catch((err) => {
        console.log(err);

        const message =
          err.response?.data?.message || "خطایی در  سرور رخ داده است";
        handlerStore.setError(message);
      })
      .finally(() => {
handlerStore.loading = false
      });
  };

  const getPackagings = () => {
    const axios = useApi();
    handlerStore.loading = true;

    return axios
      .get("/dropdown/packagings")
      .then((res) => {
        state.packagingsResult.value = res.data.data.packagings;
      })
      .catch((err) => {
        console.log(err);

        const message =
          err.response?.data?.message || "خطایی در  سرور رخ داده است";
        handlerStore.setError(message);
      })
      .finally(() => {
handlerStore.loading = false
      });
  };

  const getCompanies = () => {
    const axios = useApi();
    handlerStore.loading = true;

    return axios
      .get("/dropdown/companies")
      .then((res) => {
        state.companiesResult.value = res.data.data.companies;
      })
      .catch((err) => {
        console.log(err);

        const message =
          err.response?.data?.message || "خطایی در  سرور رخ داده است";
        handlerStore.setError(message);
      })
      .finally(() => {
handlerStore.loading = false
      });
  };

  const getBrands = () => {
    const axios = useApi();
    handlerStore.loading = true;

    return axios
      .get("/dropdown/brands")
      .then((res) => {
        state.brandsResult.value = res.data.data.brands;
      })
      .catch((err) => {
        console.log(err);

        const message =
          err.response?.data?.message || "خطایی در  سرور رخ داده است";
        handlerStore.setError(message);
      })
      .finally(() => {
handlerStore.loading = false
      });
  };

  const getCategories = () => {
    const axios = useApi();
    handlerStore.loading = true;

    return axios
      .get("/dropdown/categories")
      .then((res) => {
        state.categoriesResult.value = res.data.data.categories;
      })
      .catch((err) => {
        console.log(err);

        const message =
          err.response?.data?.message || "خطایی در  سرور رخ داده است";
        handlerStore.setError(message);
      })
      .finally(() => {
handlerStore.loading = false
      });
  };

  const getProducts = () => {
    const axios = useApi();
    handlerStore.loading = true;

    return axios
      .get("/dropdown/products")
      .then((res) => {
        state.productsResult.value = res.data.data.products;
      })
      .catch((err) => {
        console.log(err);

        const message =
          err.response?.data?.message || "خطایی در  سرور رخ داده است";
        handlerStore.setError(message);
      })
      .finally(() => {
handlerStore.loading = false
      });
  };

  const getCompanyType = () => {
    const axios = useApi();
    handlerStore.loading = true;

    return axios
      .get("/dropdown/companyType")
      .then((res) => {
        state.companyTypeResult.value = res.data.data.companyType;
      })
      .catch((err) => {
        console.log(err);

        const message =
          err.response?.data?.message || "خطایی در  سرور رخ داده است";
        handlerStore.setError(message);
      })
      .finally(() => {
handlerStore.loading = false
      });
  };

  const getPaymentStatus = () => {
    const axios = useApi();
    handlerStore.loading = true;

    return axios
      .get("/dropdown/paymentStatus")
      .then((res) => {
        state.paymentStatusResult.value = res.data.data.paymentStatus;
      })
      .catch((err) => {
        console.log(err);

        const message =
          err.response?.data?.message || "خطایی در  سرور رخ داده است";
        handlerStore.setError(message);
      })
      .finally(() => {
handlerStore.loading = false
      });
  };

  const getRoles = () => {
    const axios = useApi();
    handlerStore.loading = true;

    return axios
      .get("/dropdown/roles")
      .then((res) => {
        // Domain roles only — ADMIN / SUPER_ADMIN live in `adminLevel`.
        const allowed = ["COACH", "PLAYER", "REFEREE"];
        const list = res.data.data.roles ?? res.data.data ?? [];
        state.roles.value = Array.isArray(list)
          ? list.filter((r: any) => allowed.includes(r?.value ?? r))
          : [];
      })
      .catch((err) => {
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
      })
      .finally(() => {
handlerStore.loading = false
      });
  };

  const getDropdownUsers = (role?: string) => {
    const axios = useApi();

    return axios
      .get("/dropdowns/users", { params: role ? { role } : {} })
      .then((res) => {
        const list = res.data.data.items ?? res.data.data.users ?? res.data.data ?? [];
        state.usersResult.value = Array.isArray(list) ? list : [];
      })
      .catch((err) => {
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
      })
  };

  // Static options — no global loading flag so it doesn't compete with
  // the page's own list spinner on mount.
  const getSeasons = () => {
    const axios = useApi();

    return axios
      .get("/dropdowns/seasons")
      .then((res) => {
        const list = res.data.data.items ?? res.data.data ?? [];
        state.seasonsResult.value = Array.isArray(list) ? list : [];
      })
      .catch((err) => {
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
      });
  };

  // Static filter options — no global loading flag so it doesn't compete
  // with the page's own list spinner on mount.
  const getOrganizationStatuses = () => {
    const axios = useApi();

    return axios
      .get("/dropdowns/organization-statuses")
      .then((res) => {
        const list = res.data.data.items ?? res.data.data ?? [];
        state.organizationStatuses.value = Array.isArray(list) ? list : [];
      })
      .catch((err) => {
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
      });
  };

  // Organizations for the teams page toolbar — fetched without any
  // page/pageSize params, no global loading flag (same as other static
  // dropdowns) so it doesn't compete with the page's own list spinner.
  const getOrganizationDropdown = () => {
    const axios = useApi();

    return axios
      .get("/dropdowns/organizations")
      .then((res) => {
        const list = res.data.data.items ?? res.data.data ?? [];
        state.organizationsResult.value = Array.isArray(list) ? list : [];
      })
      .catch((err) => {
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
      });
  };

  // League editions for the competition page selector (admin only, all statuses).
  // Server-side search, no global loading flag.
  const getLeagueDropdown = (params?: any) => {
    const axios = useApi();

    return axios
      .get("/dropdowns/admin/league-editions", { params })
      .then((res) => {
        const list = res.data.data.items ?? res.data.data ?? [];
        state.leaguesResult.value = Array.isArray(list) ? list : [];
      })
      .catch((err) => {
        console.log(err);
        state.leaguesResult.value = [];
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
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

  // Team status filter options for the teams page.
  const getTeamStatuses = () => {
    const axios = useApi();

    return axios
      .get("/dropdowns/team-statuses")
      .then((res) => {
        const list = res.data.data.items ?? res.data.data ?? [];
        state.teamStatuses.value = Array.isArray(list) ? list : [];
      })
      .catch((err) => {
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
      });
  };

  // League competition format options for the league side form.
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
        const message = err.response?.data?.message || "خطا در دریافت ساختارهای لیگ";
        handlerStore.setError(message);
      });
  };

  // Group round type options for group-based league formats.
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
        const message =
          err.response?.data?.message || "خطا در دریافت انواع دور مسابقات گروهی";
        handlerStore.setError(message);
      });
  };

  // Groups of a league for the games filter / form (no global loading flag).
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

  // Only the latest request may write into state (group filter changes fast).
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

  const clearLeagueDropdowns = () => {
    latestLeagueTeamsRequest += 1;
    state.leagueGroupsResult.value = [];
    state.leagueTeamsResult.value = [];
  };

  return {
    getUnits,
    getPackagings,
    getCompanies,
    getBrands,
    getCategories,
    getProducts,
    getCompanyType,
    getPaymentStatus,
    getRoles,
    getDropdownUsers,
    getOrganizationStatuses,
    getSeasons,
    getOrganizationDropdown,
    getLeagueDropdown,
    getLeagueSeriesDropdown,
    getTeamStatuses,
    getLeagueFormats,
    getGroupRoundTypes,
    getLeagueGroupDropdown,
    getLeagueTeamDropdown,
    getGameStatuses,
    clearLeagueDropdowns,
  };
}
