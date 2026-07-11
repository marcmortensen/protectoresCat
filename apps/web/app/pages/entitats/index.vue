<script setup lang="ts">
import { ORGANIZATIONS_HUB_PATH } from "~/utils/organizationsUrl";

definePageMeta({
  middleware: "organizations-redirect",
});

defineRouteRules({
  sitemap: {
    lastmod: "2026-07-11T00:00:00.000Z",
    changefreq: "monthly",
    priority: 0.8,
  },
});

const route = useRoute();
const listRef = ref<{ pageLastUpdate?: string }>();

const hasActiveFilters = computed(() =>
  Boolean(
    route.query.regions ||
    route.query.focus ||
    route.query.search ||
    (route.query.page && route.query.page !== "1") ||
    (route.query.sort && route.query.sort !== "last-revised")
  )
);

useAppSeo({
  title: "Adopció d'animals a Catalunya",
  description:
    "Consulta totes les protectores, refugis, associacions i centres municipals de Catalunya que tenen animals en adopció. Troba l'adopció més propera.",
  canonical: ORGANIZATIONS_HUB_PATH,
  robots: computed(() =>
    hasActiveFilters.value ? "noindex, follow" : undefined
  ),
  articleModifiedTime: computed(() => listRef.value?.pageLastUpdate),
});

useSchemaOrg([
  defineWebPage({
    "@type": "CollectionPage",
    name: "Llistat d'entitats d'adopció",
    description: "Llistat d'entitats d'adopció d'animals a Catalunya.",
  }),
]);
</script>

<template>
  <OrganizationsList ref="listRef">
    <template #header>
      <h1 class="text-2xl font-bold text-gray-900 dark:text-white">
        Adopció d'animals a Catalunya
      </h1>
    </template>
  </OrganizationsList>
</template>
