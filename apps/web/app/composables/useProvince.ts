import type { ProvincesCollectionItem } from "@nuxt/content";
import type { ProvinceSlug } from "~/utils/organizationConstants";

export function useProvince(slug: MaybeRefOrGetter<ProvinceSlug | string>) {
  const { data: provinces, pending } = useProvinces();

  const province = computed(() =>
    provinces.value?.find((item) => item.slug === toValue(slug))
  );

  watchEffect(() => {
    if (pending.value || !provinces.value) {
      return;
    }

    if (!province.value) {
      showError({ statusCode: 404, statusMessage: "Província no trobada" });
    }
  });

  return {
    data: province as ComputedRef<ProvincesCollectionItem | undefined>,
    pending,
  };
}
