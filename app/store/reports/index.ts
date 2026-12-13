import { defineStore } from "pinia";
import { useReportsState } from "./state";
import { useReportsActions } from "./actions";

export const useReportsStore = defineStore("reports", () => {
  const state = useReportsState();
  const actions = useReportsActions(state);

  return {
    ...state,
    ...actions,
  };
});
