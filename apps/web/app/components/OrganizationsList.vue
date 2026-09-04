<script setup lang="ts">
import type { RegionsCollectionItem } from "@nuxt/content";
import {
  filterOrganizations,
  paginateOrganizations,
  type OrganizationSortType,
} from "~/utils/organizationListFilters";
import { buildSuggestOrganizationQuery } from "~/utils/suggestOrganizationQuery";
import { resolveOrganizationsLocation } from "~/utils/organizationsUrl";

type AnimalFocusFilter = "cats" | "dogs";

const props = withDefaults(
  defineProps<{
    regions?: RegionsCollectionItem["slug"][];
    animalTypes?: AnimalFocusFilter[];
  }>(),
  {
    regions: undefined,
    animalTypes: undefined,
  }
);

const isLandingMode = computed(
  () => props.regions !== undefined || props.animalTypes !== undefined
);

const pinnedStructuralFilters = computed(() => ({
  regions: [...(props.regions ?? [])],
  animalTypes: [...(props.animalTypes ?? [])],
}));

const { trackEvent } = useGtag();
const { data: provinceCatalog } = useProvinces();

const typeOfAnimal = [
  { label: "Gats", value: "cats" as const },
  { label: "Gossos", value: "dogs" as const },
];

const hubRegions = useRouteQuery("regions", undefined, {
  mode: "push",
  transform: {
    get: (value: string | undefined) =>
      (value?.split(",") as RegionsCollectionItem["slug"][]) || [],
    set: (value: RegionsCollectionItem["slug"][]) =>
      value.length === 0 ? undefined : value.join(","),
  },
});

const hubAnimalType = useRouteQuery("focus", undefined, {
  mode: "push",
  transform: {
    get: (value: string | undefined) =>
      (value?.split(",") as AnimalFocusFilter[]) || [],
    set: (value: AnimalFocusFilter[]) =>
      value.length === 0 ? undefined : value.join(","),
  },
});

const landingRegions = ref<RegionsCollectionItem["slug"][]>([]);
const landingAnimalType = ref<AnimalFocusFilter[]>([]);

watch(
  () => [props.regions, props.animalTypes] as const,
  ([regions, animalTypes]) => {
    if (!isLandingMode.value) {
      return;
    }
    landingRegions.value = [...(regions ?? [])];
    landingAnimalType.value = [...(animalTypes ?? [])];
  },
  { immediate: true }
);

const regions = computed({
  get: () => (isLandingMode.value ? landingRegions.value : hubRegions.value),
  set: (value: RegionsCollectionItem["slug"][]) => {
    navigateForStructuralFilters({ regions: value });
  },
});

const animalType = computed({
  get: () =>
    isLandingMode.value ? landingAnimalType.value : hubAnimalType.value,
  set: (value: AnimalFocusFilter[]) => {
    navigateForStructuralFilters({ animalTypes: value });
  },
});

const selectedAnimalFocus = computed({
  get: () => animalType.value[0],
  set: (value: AnimalFocusFilter | null | undefined) => {
    navigateForStructuralFilters({ animalTypes: value ? [value] : [] });
  },
});

const search = useRouteQuery("search", "", {
  transform: { get: String, set: String },
});

const DEFAULT_SORT: OrganizationSortType = "last-revised";

const sort = useRouteQuery<OrganizationSortType>("sort", DEFAULT_SORT, {
  mode: "push",
  transform: {
    get: (value: string | undefined) => value as OrganizationSortType,
    set: (value: OrganizationSortType) => value,
  },
});

const page = useRouteQuery("page", "1", {
  mode: "push",
  transform: { get: Number, set: String },
});

const isRouteLeaving = ref(false);

onBeforeRouteLeave(() => {
  isRouteLeaving.value = true;
});

const canModifyRoute = () => !isRouteLeaving.value;

function navigateForStructuralFilters(overrides: {
  regions?: RegionsCollectionItem["slug"][];
  animalTypes?: AnimalFocusFilter[];
  search?: string;
  sort?: OrganizationSortType;
  page?: number;
}) {
  const location = resolveOrganizationsLocation(
    {
      regions: overrides.regions ?? regions.value,
      animalTypes: overrides.animalTypes ?? animalType.value,
      search: overrides.search ?? search.value,
      sort: overrides.sort ?? sort.value,
      page: overrides.page ?? 1,
    },
    provinceCatalog.value ?? [],
    { sort: DEFAULT_SORT }
  );

  return navigateTo(location);
}

function organizationsRoute(
  overrides: {
    regions?: RegionsCollectionItem["slug"][];
    animalTypes?: AnimalFocusFilter[];
    search?: string;
    sort?: OrganizationSortType;
    page?: number;
  } = {}
) {
  return resolveOrganizationsLocation(
    {
      regions: overrides.regions ?? regions.value,
      animalTypes: overrides.animalTypes ?? animalType.value,
      search: overrides.search ?? search.value,
      sort: overrides.sort ?? sort.value,
      page: overrides.page ?? page.value,
    },
    provinceCatalog.value ?? [],
    { sort: DEFAULT_SORT }
  );
}

const resetPage = () => {
  if (!canModifyRoute()) return;
  page.value = 1;
};

watch([search, sort], resetPage, { flush: "sync" });

const resetFilters = () => {
  navigateForStructuralFilters({
    regions: pinnedStructuralFilters.value.regions,
    animalTypes: pinnedStructuralFilters.value.animalTypes,
    search: "",
    sort: DEFAULT_SORT,
    page: 1,
  });
};

const searchInput = ref(search.value);

watchDebounced(
  searchInput,
  (value) => {
    search.value = value;
  },
  { debounce: 300 }
);

watch(search, (value) => {
  if (searchInput.value !== value) {
    searchInput.value = value;
  }
});

type SortType = OrganizationSortType;
const sortOptions: { label: string; value: SortType }[] = [
  { label: "Última actualització", value: "last-revised" },
  { label: "Nom (A-Z)", value: "title" },
  { label: "Nom (Z-A)", value: "-title" },
];

const ITEMS_PER_PAGE = 12;

const paginationTo = (pageNumber: number) =>
  organizationsRoute({ page: pageNumber });

const { data: regionCatalog } = useRegions();
const { locating: locatingComarca, getRegionSlug } = useGeolocation();

async function onClickMyLocationRegion() {
  trackEvent("click_button_my_location", {
    event_category: "engagement",
    event_label: "My location region button clicked",
  });

  const slug = await getRegionSlug();
  if (slug) {
    regions.value = [slug];
  }
}

const { data: allOrgs, pending } = useLazyAsyncData("organizations-all", () =>
  queryCollection("organizations").all()
);

const data = computed(() => {
  const filtered = filterOrganizations(allOrgs.value ?? [], {
    search: search.value,
    regions: regions.value,
    animalTypes: animalType.value,
    sort: sort.value,
  });
  return {
    orgsCount: filtered.length,
    orgs: paginateOrganizations(filtered, page.value, ITEMS_PER_PAGE),
  };
});

const filters = computed(() => {
  const pinned = pinnedStructuralFilters.value;

  return [
    ...regions.value
      .filter(
        (regionSlug: RegionsCollectionItem["slug"]) =>
          !pinned.regions.includes(regionSlug)
      )
      .map((regionSlug: RegionsCollectionItem["slug"]) => {
        const region = regionCatalog.value?.find((r) => r.slug === regionSlug);
        return {
          label: region?.name || "",
          remove: () =>
            (regions.value = regions.value.filter(
              (region: RegionsCollectionItem["slug"]) => region !== regionSlug
            )),
        };
      }),
    ...animalType.value
      .filter(
        (animalTypeSlug: AnimalFocusFilter) =>
          !pinned.animalTypes.includes(animalTypeSlug)
      )
      .map((animalTypeSlug: AnimalFocusFilter) => {
        const animal = typeOfAnimal.find(
          (animal) => animal.value === animalTypeSlug
        );
        return {
          label: animal?.label || "",
          remove: () =>
            (animalType.value = animalType.value.filter(
              (animal: AnimalFocusFilter) => animal !== animalTypeSlug
            )),
        };
      }),
  ];
});

const hasFilteredView = computed(
  () =>
    Boolean(search.value) ||
    regions.value.length > 0 ||
    animalType.value.length > 0
);

const hasClearableFilters = computed(
  () => filters.value.length > 0 || Boolean(search.value)
);

watch(
  () => data.value.orgsCount,
  (count) => {
    if (!canModifyRoute() || pending.value || !allOrgs.value) return;
    const maxPage = Math.max(1, Math.ceil(count / ITEMS_PER_PAGE));
    if (page.value > maxPage) {
      page.value = maxPage;
    }
  }
);

const entryCardsTop = ref<HTMLDivElement>();
const scrollOffset = 80;
const entryCardsTopIsVisible = useElementVisibility(entryCardsTop, {
  rootMargin: () => `-${scrollOffset}px 0px 0px 0px`,
});

const scrollToTop = () => {
  if (entryCardsTop.value && !entryCardsTopIsVisible.value) {
    entryCardsTop.value.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }
};

const cleanQueryParams = () => {
  if (!regionCatalog.value || isLandingMode.value) {
    return;
  }
  const validRegions = regionCatalog.value.map((region) => region.slug);
  const validAnimalTypes = typeOfAnimal.map((animal) => animal.value);

  const cleanedRegions = hubRegions.value.filter(
    (region: RegionsCollectionItem["slug"]) => validRegions.includes(region)
  );
  const cleanedAnimalTypes = hubAnimalType.value.filter(
    (type: AnimalFocusFilter) => validAnimalTypes.includes(type)
  );

  if (cleanedRegions.length !== hubRegions.value.length) {
    hubRegions.value = cleanedRegions.length > 0 ? cleanedRegions : [];
  }
  if (cleanedAnimalTypes.length !== hubAnimalType.value.length) {
    hubAnimalType.value = cleanedAnimalTypes;
  }
};

watch(
  allOrgs,
  () => {
    cleanQueryParams();
  },
  { flush: "post", immediate: true }
);

const getConnectedToRegions = computed(() =>
  regions.value && regions.value.length === 1
    ? regionCatalog.value?.find((region) => region.slug === regions.value[0])
        ?.connectedTo
    : []
);

const hasAdjacentRegions = computed(
  () => (getConnectedToRegions.value?.length ?? 0) > 0
);

const expandRegionsTo = computed(() => {
  const regionSlug = regions.value[0];
  if (regions.value.length !== 1 || !regionSlug || !hasAdjacentRegions.value) {
    return undefined;
  }

  return organizationsRoute({
    regions: [
      regionSlug,
      ...(getConnectedToRegions.value as RegionsCollectionItem["slug"][]),
    ],
    page: 1,
  });
});

const suggestOrganizationTo = computed(() => ({
  path: "/proposa-entitat",
  query: buildSuggestOrganizationQuery({
    search: search.value,
    regions: regions.value,
    regionCatalog: regionCatalog.value,
  }),
}));

const pageLastUpdate = computed(() => {
  if (!data.value?.orgs || data.value.orgs.length === 0) {
    return undefined;
  }

  const lastUpdates = data.value.orgs.map((org) => new Date(org.lastUpdate));
  const mostRecent = new Date(
    Math.max(...lastUpdates.map((date) => date.getTime()))
  );

  return mostRecent.toISOString();
});

const site = useSiteConfig();

const getRegionName = (regionSlug: RegionsCollectionItem["slug"]) => {
  const region = regionCatalog.value?.find((r) => r.slug === regionSlug);
  return region?.name || "";
};

const itemListSchema = defineItemList({
  itemListElement: computed(() =>
    (data.value?.orgs || []).map((org, idx) => ({
      "@type": "ListItem",
      position: (page.value - 1) * ITEMS_PER_PAGE + idx + 1,
      url: `${site.url}/entitats/${org.slug}`,
      name: org.shortName,
      alternateName: org.name,
      sameAs: (org.socials || []).map((social) => social.url),
      description: `${org.shortName} està situada a ${org.municipality} (${getRegionName(org.region)}) dedicada a l'acollida i l'adopció de ${org.animalFocus === "cats&dogs" ? "gossos i gats" : org.animalFocus === "cats" ? "gats" : "gossos"}. En aquesta fitxa trobaràs la seva informació de contacte, ubicació i els animals disponibles per adoptar.`,
      image: org.enabledLogoUsage
        ? getOrganizationLogoPath(org.slug)
        : undefined,
    }))
  ),
  numberOfItems: computed(() => data.value?.orgsCount || 0),
  itemListOrder: "Ascending",
});

useSchemaOrg([itemListSchema]);

defineExpose({ pageLastUpdate, data });
</script>

<template>
  <div
    v-if="allOrgs || pending"
    class="lg:px-32 py-5 3xl:w-3/4 flex flex-col w-full px-1 justify-center items-center mx-auto gap-4 pb-12"
  >
    <div v-if="$slots.header" class="w-full px-4 py-4">
      <slot name="header" />
    </div>

    <div class="w-full flex flex-col xl:flex-row gap-4 px-4">
      <div class="w-full xl:w-80 flex flex-col lg:flex-row xl:flex-col gap-4">
        <div class="flex flex-col sm:flex-row xl:flex-col gap-4 w-full">
          <div class="w-full sm:w-1/2 xl:w-full flex flex-col gap-y-2">
            <div class="flex justify-between items-center">
              <label
                for="regions-select"
                class="text-sm font-semibold text-gray-900 dark:text-white"
                >Comarques:</label
              >
              <UButton
                class="h-5 cursor-pointer"
                color="primary"
                variant="ghost"
                label="La meva ubicació"
                :disabled="locatingComarca"
                @click="onClickMyLocationRegion"
              />
            </div>
            <USelectMenu
              id="regions-select"
              v-model="regions"
              class="w-full"
              multiple
              clear
              :items="regionCatalog"
              :loading="locatingComarca"
              :disabled="locatingComarca"
              value-key="slug"
              label-key="name"
              :placeholder="
                locatingComarca
                  ? 'Cercant la teva ubicació'
                  : 'Escull una comarca'
              "
              color="primary"
            />
          </div>
          <div class="w-full sm:w-1/2 xl:w-full flex flex-col gap-y-2">
            <label
              for="animals-select"
              class="text-sm font-semibold text-gray-900 dark:text-white"
              >Animals:</label
            >
            <USelectMenu
              id="animals-select"
              v-model.optional="selectedAnimalFocus"
              class="w-full"
              clear
              :items="typeOfAnimal"
              value-key="value"
              label-key="label"
              :search-input="false"
              placeholder="Gats i gossos"
            />
          </div>
        </div>
      </div>
      <div class="flex-1 flex flex-col gap-4">
        <div class="w-full mb-2 flex flex-col sm:flex-row gap-4">
          <div class="w-full grow flex flex-col gap-y-2">
            <label
              for="search-input"
              class="text-sm font-semibold text-gray-900 dark:text-white"
              >Cerca:</label
            >
            <UInput
              id="search-input"
              v-model="searchInput"
              placeholder="Cerca per nom o municipi"
              class="w-full"
              icon="i-lucide-search"
              :ui="{ base: 'text-sm' }"
            />
          </div>
          <div class="w-full sm:w-52 flex flex-col gap-y-2">
            <label
              for="sort-select"
              class="text-sm font-semibold text-gray-900 dark:text-white"
              >Ordenar per:</label
            >
            <USelectMenu
              id="sort-select"
              v-model="sort"
              class="w-full"
              :search-input="false"
              :items="sortOptions"
              value-key="value"
              label-key="label"
              placeholder="Ordenar per"
              color="primary"
            />
          </div>
        </div>
        <div
          ref="entryCardsTop"
          :style="{ scrollMarginTop: `${scrollOffset - 50}px` }"
          class="flex items-center justify-between w-full h-5"
        >
          <div v-if="pending" class="h-5">
            <USkeleton class="h-5 w-full rounded-md" />
          </div>

          <template v-else>
            <div v-if="hasFilteredView" class="h-5">
              {{
                data.orgsCount === 0
                  ? "Sense resultats"
                  : data.orgsCount === 1
                    ? `1 resultat`
                    : `${data.orgsCount} resultats`
              }}
            </div>
            <div v-if="hasClearableFilters">
              <UButton
                class="h-5"
                color="primary"
                variant="ghost"
                label="Netejar filtres"
                @click="resetFilters"
              />
            </div>
          </template>
        </div>
        <div
          v-if="filters.length > 0"
          class="flex justify-start items-center gap-4 md:gap-2 w-full flex-wrap"
        >
          <template v-for="(filter, index) in filters" :key="index">
            <UBadge
              v-if="filter.label"
              color="neutral"
              class="cursor-pointer hover:text-primary"
              trailing-icon="i-lucide-x"
              variant="outline"
              :label="filter.label"
              @click="filter.remove()"
            />
          </template>
        </div>
        <template v-if="pending">
          <div
            class="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-2 3xl:grid-cols-2 gap-4 w-full"
          >
            <div
              v-for="n in 6"
              :key="n"
              class="flex min-h-56 flex-col overflow-hidden rounded-xl bg-white shadow-md dark:bg-gray-700 sm:flex-row sm:items-stretch"
            >
              <USkeleton
                class="h-48 w-full shrink-0 rounded-none sm:h-auto sm:w-44 md:w-48"
              />
              <div class="flex min-w-0 flex-1 flex-col justify-center gap-2 p-4">
                <USkeleton class="h-5 w-3/4" />
                <USkeleton class="h-4 w-1/2" />
                <USkeleton class="h-4 w-2/3" />
                <div class="flex gap-2">
                  <USkeleton class="h-6 w-16 rounded-full" />
                  <USkeleton class="h-6 w-16 rounded-full" />
                </div>
              </div>
            </div>
          </div>
        </template>

        <template v-else>
          <AddOrganizationBanner
            v-if="data.orgsCount === 0"
            :to="suggestOrganizationTo"
            :expand-regions-to="expandRegionsTo"
          />
          <div v-else-if="hasAdjacentRegions" class="w-full">
            <UAlert
              color="neutral"
              variant="outline"
              icon="i-lucide-search"
              :ui="{
                description: 'text-base text-gray-600 dark:text-gray-300',
                icon: 'size-6',
              }"
            >
              <template #description>
                <div>
                  <span>
                    Pots trobar més resultats afegint les comarques adjacents
                    fent clic
                  </span>
                  <UButton
                    class="!p-0 !m-0"
                    color="primary"
                    variant="link"
                    :to="expandRegionsTo"
                    label="aquí."
                    aria-label="Expandir la cerca a les comarques adjacents"
                  />
                </div>
              </template>
            </UAlert>
          </div>
          <div
            v-if="data.orgsCount > 0"
            class="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-2 3xl:grid-cols-2 gap-4 w-full"
          >
            <OrganizationCard
              v-for="org in data.orgs"
              :key="org.id"
              :org="org"
            />
          </div>
          <div class="w-full flex justify-center">
            <UPagination
              v-if="
                data && data.orgsCount !== 0 && data.orgsCount > ITEMS_PER_PAGE
              "
              :page="page"
              :to="paginationTo"
              :items-per-page="ITEMS_PER_PAGE"
              :total="data.orgsCount"
              color="primary"
              @update:page="scrollToTop"
            />
          </div>
        </template>
      </div>
    </div>
  </div>
</template>
