import { useApi } from "~/composables/useApi";
import type { useBracketState } from "./state";
import { useHandlerStore } from "../handler";

type StateType = ReturnType<typeof useBracketState>;

export function useBracketActions(state: StateType) {
  const handlerStore = useHandlerStore();

  const errorMessage = (err: any): string =>
    err.response?.data?.message || "خطای سرور";

  let latestBracketRequest = 0;
  let latestPreviewRequest = 0;
  let latestSeriesGamesRequest = 0;

  const base = (leagueId: number | string) =>
    `/admin/league-editions/${leagueId}/bracket`;

  const applyBracketResponse = (data: any) => {
    state.bracketEdition.value = data.edition ?? null;
    state.bracket.value = data.bracket ?? null;
    state.createLock.value = data.createLock ?? null;
  };

  // GET /admin/league-editions/:editionId/bracket — verifyPermission("brackets.view")
  const getBracket = (leagueId: number | string) => {
    const axios = useApi();
    const requestId = ++latestBracketRequest;
    state.loading.value = true;

    return axios
      .get(base(leagueId))
      .then((res) => {
        if (requestId !== latestBracketRequest) return true;
        applyBracketResponse(res.data.data ?? {});
        return true;
      })
      .catch((err) => {
        console.log(err);
        if (requestId !== latestBracketRequest) return false;
        handlerStore.setError(errorMessage(err));
        return false;
      })
      .finally(() => {
        if (requestId === latestBracketRequest) state.loading.value = false;
      });
  };

  // GET /admin/league-editions/:editionId/bracket/preview — verifyPermission("brackets.create")
  const getPreview = (leagueId: number | string) => {
    const axios = useApi();
    const requestId = ++latestPreviewRequest;
    state.previewLoading.value = true;

    return axios
      .get(`${base(leagueId)}/preview`)
      .then((res) => {
        if (requestId !== latestPreviewRequest) return true;
        state.preview.value = res.data.data ?? null;
        return true;
      })
      .catch((err) => {
        console.log(err);
        if (requestId !== latestPreviewRequest) return false;
        handlerStore.setError(errorMessage(err));
        return false;
      })
      .finally(() => {
        if (requestId === latestPreviewRequest)
          state.previewLoading.value = false;
      });
  };

  // POST /admin/league-editions/:editionId/bracket — verifyPermission("brackets.create")
  const createBracket = (leagueId: number | string, body: any) => {
    const axios = useApi();
    handlerStore.loadingBtn = true;

    return axios
      .post(base(leagueId), body)
      .then((res) => {
        applyBracketResponse(res.data.data ?? {});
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

  // PATCH /admin/league-editions/:editionId/bracket/rounds/:roundNumber — verifyPermission("brackets.update")
  const updateRoundBestOf = (
    leagueId: number | string,
    roundNumber: number,
    bestOf: number,
  ) => {
    const axios = useApi();
    handlerStore.loadingBtn = true;

    return axios
      .patch(`${base(leagueId)}/rounds/${roundNumber}`, { bestOf })
      .then((res) => {
        applyBracketResponse(res.data.data ?? {});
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

  // POST /admin/league-editions/:editionId/bracket/swap — verifyPermission("brackets.update")
  const swapSlots = (
    leagueId: number | string,
    body: {
      first: { seriesId: number; slot: "A" | "B" };
      second: { seriesId: number; slot: "A" | "B" };
    },
  ) => {
    const axios = useApi();
    handlerStore.loadingBtn = true;

    return axios
      .post(`${base(leagueId)}/swap`, body)
      .then((res) => {
        applyBracketResponse(res.data.data ?? {});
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

  // PATCH /admin/league-editions/:editionId/bracket/status — verifyPermission("brackets.update")
  const updateBracketStatus = (
    leagueId: number | string,
    status: "DRAFT" | "PUBLISHED",
  ) => {
    const axios = useApi();
    handlerStore.loadingBtn = true;

    return axios
      .patch(`${base(leagueId)}/status`, { status })
      .then((res) => {
        applyBracketResponse(res.data.data ?? {});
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

  // DELETE /admin/league-editions/:editionId/bracket — verifyPermission("brackets.delete")
  const deleteBracket = (leagueId: number | string) => {
    const axios = useApi();
    handlerStore.loadingBtn = true;

    return axios
      .delete(base(leagueId))
      .then((res) => {
        state.bracket.value = null;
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

  // GET /admin/league-editions/:editionId/games?bracketSeriesId=...
  const getSeriesGames = (leagueId: number | string, bracketSeriesId: number) => {
    const axios = useApi();
    const requestId = ++latestSeriesGamesRequest;
    state.seriesGamesLoading.value = true;

    return axios
      .get(`/admin/league-editions/${leagueId}/games`, {
        params: { bracketSeriesId, page: 1, pageSize: 100 },
      })
      .then((res) => {
        if (requestId !== latestSeriesGamesRequest) return true;
        state.seriesGames.value = res.data.data?.items ?? [];
        return true;
      })
      .catch((err) => {
        console.log(err);
        if (requestId !== latestSeriesGamesRequest) return false;
        handlerStore.setError(errorMessage(err));
        return false;
      })
      .finally(() => {
        if (requestId === latestSeriesGamesRequest)
          state.seriesGamesLoading.value = false;
      });
  };

  const resetBracket = () => {
    latestBracketRequest += 1;
    latestPreviewRequest += 1;
    latestSeriesGamesRequest += 1;
    state.loading.value = false;
    state.previewLoading.value = false;
    state.bracket.value = null;
    state.bracketEdition.value = null;
    state.createLock.value = null;
    state.preview.value = null;
    state.seriesGames.value = [];
    state.seriesGamesLoading.value = false;
  };

  return {
    getBracket,
    getPreview,
    createBracket,
    updateRoundBestOf,
    swapSlots,
    updateBracketStatus,
    deleteBracket,
    getSeriesGames,
    resetBracket,
  };
}
