import { computed } from "vue";
import { defineStore } from "pinia";
import { useAuthState } from "./state";
import { useAuthActions } from "./actions";

export const useAuthStore = defineStore("authStore", () => {
  const state = useAuthState();
  const actions = useAuthActions(state);

  const isAdmin = computed(() => state.adminLevel.value !== null);
  const isSuperAdmin = computed(() => state.adminLevel.value === "SUPER_ADMIN");

  return {
    ...state,
    ...actions,
    isAdmin,
    isSuperAdmin,
  };
});