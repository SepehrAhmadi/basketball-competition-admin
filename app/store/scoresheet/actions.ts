import { useApi } from "~/composables/useApi";
import type { useScoresheetState } from "./state";
import { useHandlerStore } from "../handler";

type StateType = ReturnType<typeof useScoresheetState>;

const SCORESHEET_REQUEST_TIMEOUT_MS = 15_000;

export function useScoresheetActions(state: StateType) {
  const handlerStore = useHandlerStore();
  const errorMessage = (err: any): string => {
    if (err?.code === "ECONNABORTED" || !err?.response) {
      return "اتصال به سرور برقرار نشد یا زمان درخواست به پایان رسید. لطفاً اتصال اینترنت را بررسی کنید.";
    }
    return err.response?.data?.message || "خطای سرور";
  };

  let latestRequest = 0;

  const base = (editionId: number | string, gameId: number | string) =>
    `/admin/league-editions/${editionId}/games/${gameId}/scoresheet`;

  const getScoresheet = (
    editionId: number | string,
    gameId: number | string,
    options?: { silent?: boolean },
  ) => {
    const axios = useApi();
    const requestId = ++latestRequest;
    const silent = options?.silent ?? false;

    if (!silent) {
      state.loading.value = true;
      state.loadError.value = false;
    }

    return axios
      .get(base(editionId, gameId), {
        timeout: SCORESHEET_REQUEST_TIMEOUT_MS,
      })
      .then((res) => {
        if (requestId !== latestRequest) return true;
        state.scoresheet.value = res.data.data ?? null;
        state.loadError.value = false;
        return true;
      })
      .catch((err) => {
        console.log(err);
        if (requestId !== latestRequest) return false;
        if (!silent || !state.scoresheet.value) {
          state.loadError.value = true;
          handlerStore.setError(errorMessage(err));
        }
        return false;
      })
      .finally(() => {
        if (!silent && requestId === latestRequest) {
          state.loading.value = false;
        }
      });
  };

  const mutate = (
    method: "post" | "put" | "patch" | "delete",
    url: string,
    body?: any,
    options?: { silentSuccess?: boolean },
  ) => {
    if (state.mutating.value) return Promise.resolve(false);

    const axios = useApi();
    const silent = options?.silentSuccess ?? false;
    state.mutating.value = true;
    if (!silent) handlerStore.loadingBtn = true;

    return axios
      .request({
        method,
        url,
        timeout: SCORESHEET_REQUEST_TIMEOUT_MS,
        ...(body !== undefined ? { data: body } : {}),
      })
      .then((res) => {
        if (res.data?.data) {
          state.scoresheet.value = res.data.data;
        }
        if (!silent && res.data?.message) {
          handlerStore.setSuccess(res.data.message);
        }
        return true;
      })
      .catch((err) => {
        console.log(err);
        handlerStore.setError(errorMessage(err));
        return false;
      })
      .finally(() => {
        state.mutating.value = false;
        if (!silent) handlerStore.loadingBtn = false;
      });
  };

  const updateLineup = (
    editionId: number | string,
    gameId: number | string,
    body: any,
  ) => mutate("put", `${base(editionId, gameId)}/lineup`, body);

  const updatePeriod = (
    editionId: number | string,
    gameId: number | string,
    period: number,
  ) =>
    mutate(
      "patch",
      `${base(editionId, gameId)}/period`,
      { period },
      { silentSuccess: true },
    );

  const recordEvent = (
    editionId: number | string,
    gameId: number | string,
    body: { leagueTeamMemberId: number; eventType: string },
  ) =>
    mutate("post", `${base(editionId, gameId)}/events`, body, {
      silentSuccess: true,
    });

  const deleteEvent = (
    editionId: number | string,
    gameId: number | string,
    eventId: number,
  ) =>
    mutate("delete", `${base(editionId, gameId)}/events/${eventId}`, undefined, {
      silentSuccess: true,
    });

  const finishGame = (
    editionId: number | string,
    gameId: number | string,
    body?: { resultNote?: string | null },
  ) => mutate("post", `${base(editionId, gameId)}/finish`, body ?? {});

  const saveManualStats = (
    editionId: number | string,
    gameId: number | string,
    body: { stats: any[] },
  ) => mutate("put", `${base(editionId, gameId)}/stats`, body);

  const resetScoresheet = () => {
    latestRequest += 1;
    state.loading.value = false;
    state.mutating.value = false;
    state.scoresheet.value = null;
    state.loadError.value = false;
  };

  return {
    getScoresheet,
    updateLineup,
    updatePeriod,
    recordEvent,
    deleteEvent,
    finishGame,
    saveManualStats,
    resetScoresheet,
  };
}
