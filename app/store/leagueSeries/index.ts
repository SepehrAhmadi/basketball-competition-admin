import { defineStore } from "pinia";
import { useLeagueSeriesState } from "./state";
import { useLeagueSeriesActions } from "./actions";

export const useLeagueSeriesStore = defineStore("leagueSeriesStore", () => {
  const state = useLeagueSeriesState();
  const actions = useLeagueSeriesActions(state);

  return {
    ...state,
    ...actions,
  };
});
