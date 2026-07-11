import type { RegionsCollectionItem } from "@nuxt/content";

export function useRegion(
  slug: MaybeRefOrGetter<RegionsCollectionItem["slug"] | string>
) {
  const { data: regions, pending } = useRegions();

  const region = computed(() =>
    regions.value?.find((item) => item.slug === toValue(slug))
  );

  watchEffect(() => {
    if (pending.value || !regions.value) {
      return;
    }

    if (!region.value) {
      showError({ statusCode: 404, statusMessage: "Comarca no trobada" });
    }
  });

  return {
    data: region as ComputedRef<RegionsCollectionItem | undefined>,
    pending,
  };
}
