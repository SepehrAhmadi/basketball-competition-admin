import { defineStore } from "pinia";
import { useBracketState } from "./state";
import { useBracketActions } from "./actions";

export const useBracketStore = defineStore("bracketStore", () => {
  const state = useBracketState();
  const actions = useBracketActions(state);

  return {
    ...state,
    ...actions,
  };
});
