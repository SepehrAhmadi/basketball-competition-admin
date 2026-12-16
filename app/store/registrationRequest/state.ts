import { ref } from "vue";

export type RegistrationRequestMeta = {
  total: number;
  page: number;
  pageSize: number;
};

export function useRegistrationRequestState() {
  const loading = ref<boolean>(false);
  const list = ref<any[]>([]);
  const meta = ref<RegistrationRequestMeta | null>(null);
  const pendingCount = ref<number>(0);
  const actionLoadingId = ref<number | null>(null);

  return {
    loading,
    list,
    meta,
    pendingCount,
    actionLoadingId,
  };
}
