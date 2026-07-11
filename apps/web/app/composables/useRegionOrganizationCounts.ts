import type { RegionsCollectionItem } from "@nuxt/content";

export function useRegionOrganizationCounts(
  slug: MaybeRefOrGetter<RegionsCollectionItem["slug"] | string>
) {
  const { data } = useAsyncData(
    () => `region-counts-${toValue(slug)}`,
    () =>
      queryCollection("organizationByRegion")
        .where("region", "=", toValue(slug))
        .first()
  );

  const cats = computed(() => data.value?.cats ?? 0);
  const dogs = computed(() => data.value?.dogs ?? 0);
  const total = computed(() => cats.value + dogs.value);

  return { cats, dogs, total };
}
