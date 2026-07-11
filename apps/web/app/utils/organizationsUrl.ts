import type { RouteLocationRaw } from "vue-router";
import type { ProvincesCollectionItem } from "@nuxt/content";
import {
  buildOrganizationsListQuery,
  type OrganizationSortType,
  type OrganizationsListQueryState,
} from "~/utils/organizationListFilters";
import { type RegionSlug } from "~/utils/organizationConstants";

export type AnimalFocusFilter = "cats" | "dogs";

export type ProvinceCatalogItem = Pick<
  ProvincesCollectionItem,
  "slug" | "name" | "regions"
>;

export const FOCUS_PATH_SEGMENTS: Record<AnimalFocusFilter, string> = {
  dogs: "gossos",
  cats: "gats",
};

export const ORGANIZATIONS_HUB_PATH = "/organizations";

export function isOrganizationsLandingRoute(path: string): boolean {
  return (
    path === "/gossos" ||
    path === "/gats" ||
    path.startsWith("/comarca/") ||
    path.startsWith("/provincia/") ||
    path.startsWith("/gossos/") ||
    path.startsWith("/gats/")
  );
}

function sortedRegions(regions: string[]): string[] {
  return [...regions].sort();
}

function regionsMatch(left: string[], right: string[]): boolean {
  const a = sortedRegions(left);
  const b = sortedRegions(right);
  return (
    a.length === b.length && a.every((region, index) => region === b[index])
  );
}

export function findMatchingProvince(
  regions: string[],
  provinces: ProvinceCatalogItem[]
): ProvinceCatalogItem | undefined {
  return provinces.find((province) => regionsMatch(regions, province.regions));
}

export type OrganizationsStructuralState = {
  regions: RegionSlug[];
  animalTypes: AnimalFocusFilter[];
};

function parseOrganizationsQuery(query: Record<string, unknown>): {
  focus?: AnimalFocusFilter;
  regions: RegionSlug[];
} {
  const regionsRaw = query.regions;
  const focusRaw = query.focus;

  const regions =
    typeof regionsRaw === "string" && regionsRaw
      ? (regionsRaw.split(",") as RegionSlug[])
      : [];

  let focus: AnimalFocusFilter | undefined;
  if (typeof focusRaw === "string" && focusRaw) {
    const values = focusRaw.split(",");
    if (values.length === 1 && (values[0] === "cats" || values[0] === "dogs")) {
      focus = values[0];
    }
  }

  return { focus, regions };
}

export function resolveCanonicalPath(
  state: OrganizationsStructuralState,
  provinces: ProvinceCatalogItem[]
): string | null {
  const { regions, animalTypes } = state;

  if (animalTypes.length > 1) {
    return null;
  }

  const focus = animalTypes.length === 1 ? animalTypes[0] : undefined;
  const province =
    regions.length > 0 ? findMatchingProvince(regions, provinces) : undefined;

  if (regions.length === 0) {
    if (!focus) {
      return ORGANIZATIONS_HUB_PATH;
    }
    return `/${FOCUS_PATH_SEGMENTS[focus]}`;
  }

  if (regions.length > 1) {
    if (!province || !regionsMatch(regions, province.regions)) {
      return null;
    }

    if (!focus) {
      return `/provincia/${province.slug}`;
    }

    return `/${FOCUS_PATH_SEGMENTS[focus]}/provincia/${province.slug}`;
  }

  const regionSlug = regions[0];

  if (!focus) {
    return `/comarca/${regionSlug}`;
  }

  return `/${FOCUS_PATH_SEGMENTS[focus]}/${regionSlug}`;
}

export function buildEphemeralQuery(state: {
  search?: string;
  sort?: OrganizationSortType;
  page?: number;
}): Record<string, string> {
  const query: Record<string, string> = {};

  if (state.search) {
    query.search = state.search;
  }
  if (state.sort && state.sort !== "last-revised") {
    query.sort = state.sort;
  }
  if (state.page && state.page > 1) {
    query.page = String(state.page);
  }

  return query;
}

export function resolveOrganizationsLocation(
  state: OrganizationsListQueryState,
  provinces: ProvinceCatalogItem[],
  defaults: { sort: OrganizationSortType } = { sort: "last-revised" }
): RouteLocationRaw {
  const animalTypes = (state.animalTypes ?? []).filter(
    (value): value is AnimalFocusFilter => value === "cats" || value === "dogs"
  );

  const canonicalPath = resolveCanonicalPath(
    {
      regions: (state.regions ?? []) as RegionSlug[],
      animalTypes,
    },
    provinces
  );

  const ephemeralQuery = buildEphemeralQuery({
    search: state.search,
    sort: state.sort ?? defaults.sort,
    page: state.page,
  });

  if (canonicalPath) {
    return {
      path: canonicalPath,
      query: ephemeralQuery,
    };
  }

  return {
    path: ORGANIZATIONS_HUB_PATH,
    query: buildOrganizationsListQuery(state, defaults),
  };
}

export function getRedirectTarget(
  path: string,
  query: Record<string, unknown>,
  provinces: ProvinceCatalogItem[]
): RouteLocationRaw | null {
  if (path !== ORGANIZATIONS_HUB_PATH) {
    return null;
  }

  const queryState = parseOrganizationsQuery(query);
  const structural: OrganizationsStructuralState = {
    regions: queryState.regions,
    animalTypes: queryState.focus ? [queryState.focus] : [],
  };

  const canonicalPath = resolveCanonicalPath(structural, provinces);
  if (!canonicalPath || canonicalPath === ORGANIZATIONS_HUB_PATH) {
    return null;
  }

  const ephemeralQuery = buildEphemeralQuery({
    search: typeof query.search === "string" ? query.search : undefined,
    sort:
      typeof query.sort === "string"
        ? (query.sort as OrganizationSortType)
        : undefined,
    page: typeof query.page === "string" ? Number(query.page) : undefined,
  });

  return {
    path: canonicalPath,
    query: ephemeralQuery,
  };
}
