import { useApi } from "~/composables/useApi";
import { useHandlerStore } from "../handler";
import type { useLeagueSeriesState } from "./state";

type StateType = ReturnType<typeof useLeagueSeriesState>;

export function useLeagueSeriesActions(state: StateType) {
  const handlerStore = useHandlerStore();
  const errorMessage = (err: any): string =>
    err.response?.data?.message || "خطای سرور";

  const getLeagueSeries = (params: any) => {
    const axios = useApi();
    state.loading.value = true;

    return axios
      .get("/admin/league-series", { params })
      .then((res) => {
        const data = res.data.data;
        state.seriesList.value = data.items ?? [];
        state.seriesListMeta.value = {
          total: data.total,
          page: data.page,
          pageSize: data.pageSize,
        };
        return true;
      })
      .catch((err) => {
        console.log(err);
        handlerStore.setError(errorMessage(err));
        return false;
      })
      .finally(() => {
        state.loading.value = false;
      });
  };

  const getLeagueSeriesById = (seriesId: number | string) => {
    const axios = useApi();

    return axios
      .get(`/admin/league-series/${seriesId}`)
      .then((res) => {
        state.seriesDetail.value = res.data.data;
        return res.data.data;
      })
      .catch((err) => {
        console.log(err);
        handlerStore.setError(errorMessage(err));
        return null;
      });
  };

  const createLeagueSeries = (payload: any) => {
    const axios = useApi();
    handlerStore.loadingBtn = true;

    return axios
      .post("/admin/league-series", payload, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((res) => {
        handlerStore.setSuccess(res.data.message);
        return res.data.data;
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

  const updateLeagueSeries = (
    seriesId: number | string,
    payload: any,
  ) => {
    const axios = useApi();
    handlerStore.loadingBtn = true;

    return axios
      .put(`/admin/league-series/${seriesId}`, payload, {
        headers: { "Content-Type": "multipart/form-data" },
      })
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

  const deleteLeagueSeries = (seriesId: number | string) => {
    const axios = useApi();
    handlerStore.loadingBtn = true;

    return axios
      .delete(`/admin/league-series/${seriesId}`)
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

  const updateLeagueSeriesStatus = (
    seriesId: number | string,
    status: "ACTIVE" | "INACTIVE",
  ) => {
    const axios = useApi();
    handlerStore.loadingBtn = true;

    return axios
      .patch(`/admin/league-series/${seriesId}/status`, { status })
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
        handlerStore.loadingBtn = false;
      });
  };

  return {
    getLeagueSeries,
    getLeagueSeriesById,
    createLeagueSeries,
    updateLeagueSeries,
    updateLeagueSeriesStatus,
    deleteLeagueSeries,
  };
}
