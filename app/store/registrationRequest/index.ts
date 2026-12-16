import { defineStore } from "pinia";
import { useRegistrationRequestState } from "./state";
import { useRegistrationRequestActions } from "./actions";

export const useRegistrationRequestStore = defineStore(
  "registrationRequestStore",
  () => {
    const state = useRegistrationRequestState();
    const actions = useRegistrationRequestActions(state);

    return {
      ...state,
      ...actions,
    };
  },
);
