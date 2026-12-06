import { ref } from "vue";

export function useLeagueSeriesState() {
  const loading = ref<boolean>(false);
  const seriesList = ref<any[]>([]);
  const seriesListMeta = ref<{
    total: number;
    page: number;
    pageSize: number;
  } | null>(null);
  const seriesDetail = ref<any>(null);

  return {
    loading,
    seriesList,
    seriesListMeta,
    seriesDetail,
  };
}
