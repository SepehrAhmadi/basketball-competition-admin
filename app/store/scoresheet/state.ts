import { ref } from "vue";

export function useScoresheetState() {
  const loading = ref<boolean>(false);
  const mutating = ref<boolean>(false);
  const scoresheet = ref<any>(null);
  const loadError = ref<boolean>(false);

  return {
    loading,
    mutating,
    scoresheet,
    loadError,
  };
}
