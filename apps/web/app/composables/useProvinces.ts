import type { ProvincesCollectionItem } from "@nuxt/content";

export function useProvinces() {
  const { data, pending } = useLazyAsyncData("provinces-list", () =>
    queryCollection("provinces").all()
  );

  return {
    data: data as Ref<ProvincesCollectionItem[] | null>,
    pending,
  };
}
