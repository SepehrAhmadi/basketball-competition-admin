import type { useDropdownState } from "./state";
import { computed } from "vue";

export function useDropdownGetters(state: ReturnType<typeof useDropdownState>) {
  // dropdown users (value/label shape from API)
  const usersOptions = computed(() =>
    state.usersResult.value.map((item) => ({
      value: item.value,
      text: item.label,
      label: item.label,
      roles: item.roles,
    })),
  );

  const rosterUsersOptions = computed(() =>
    state.rosterUsersResult.value.map((item) => ({
      value: item.value,
      text: item.label,
      label: item.label,
      roles: item.roles,
    })),
  );

  return {
    usersOptions,
    rosterUsersOptions,
  };
}
