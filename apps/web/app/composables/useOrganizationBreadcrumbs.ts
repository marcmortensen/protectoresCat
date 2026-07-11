import type { MaybeRefOrGetter } from "vue";
import type { OrganizationsCollectionItem } from "@nuxt/content";

export type OrganizationBreadcrumb = {
  label: string;
  to?: string;
};

export function useOrganizationBreadcrumbs(
  org: MaybeRefOrGetter<OrganizationsCollectionItem | undefined>
) {
  const { data: regions } = useRegions();
  const { data: provinces } = useProvinces();
  return computed<OrganizationBreadcrumb[]>(() => {
    const currentOrg = toValue(org);
    const crumbs: OrganizationBreadcrumb[] = [];

    if (!currentOrg) {
      return crumbs;
    }

    const region = regions.value?.find(
      (item) => item.slug === currentOrg.region
    );

    const province = provinces.value?.find(
      (item) => item.slug === currentOrg.province
    );

    if (currentOrg.animalFocus === "dogs") {
      crumbs.push({ label: "Gossos", to: "/gossos" });
      crumbs.push({
        label: province!.name,
        to: `/gossos/provincia/${province!.slug}`,
      });
      crumbs.push({ label: region!.name, to: `/gossos/${region!.slug}` });
      crumbs.push({
        label: currentOrg.shortName,
      });
    } else if (currentOrg.animalFocus === "cats") {
      crumbs.push({ label: "Gats", to: "/gats" });
      crumbs.push({
        label: province!.name,
        to: `/gats/provincia/${province!.slug}`,
      });
      crumbs.push({ label: region!.name, to: `/gats/${region!.slug}` });
      crumbs.push({
        label: currentOrg.shortName,
      });
    } else {
      crumbs.push({
        label: province!.name,
        to: `/provincia/${province!.slug}`,
      });
      crumbs.push({ label: region!.name, to: `/comarca/${region!.slug}` });
      crumbs.push({
        label: currentOrg.shortName,
      });
    }
    return crumbs;
  });
}
