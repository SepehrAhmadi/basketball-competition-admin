import { ref } from "vue";

export function useBracketState() {
  const loading = ref<boolean>(false);
  const previewLoading = ref<boolean>(false);

  const bracket = ref<any>(null);
  const bracketEdition = ref<any>(null);
  const createLock = ref<any>(null);
  const preview = ref<any>(null);

  const seriesGames = ref<any[]>([]);
  const seriesGamesLoading = ref<boolean>(false);

  return {
    loading,
    previewLoading,
    bracket,
    bracketEdition,
    createLock,
    preview,
    seriesGames,
    seriesGamesLoading,
  };
}
