import { defineStore } from "pinia";
import { useScoresheetState } from "./state";
import { useScoresheetActions } from "./actions";

export const useScoresheetStore = defineStore("scoresheetStore", () => {
  const state = useScoresheetState();
  const actions = useScoresheetActions(state);

  return {
    ...state,
    ...actions,
  };
});
