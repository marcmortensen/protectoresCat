<script setup lang="ts">
import type { RegionsCollectionItem } from "@nuxt/content";
import { useRegion } from "~/composables/useRegion";
import { useRegionOrganizationCounts } from "~/composables/useRegionOrganizationCounts";

const comarcaSlug = useRoute().params
  .comarcaSlug as RegionsCollectionItem["slug"];
const { data: region } = useRegion(comarcaSlug);
const { total } = useRegionOrganizationCounts(comarcaSlug);
const listRef = ref<{ pageLastUpdate?: string }>();

useAppSeo({
  title: computed(() =>
    region.value
      ? `Adopció d'animals ${region.value.article}${region.value.name}`
      : undefined
  ),
  description: computed(() =>
    region.value
      ? `Troba protectores, refugis, associacions i centres municipals on pots adoptar animals ${region.value.article} ${region.value.name}. Consulta totes les entitats disponibles.`
      : undefined
  ),
  canonical: computed(() => `/comarca/${comarcaSlug}`),
  articleModifiedTime: computed(() => listRef.value?.pageLastUpdate),
  robots: computed(() => (total.value === 0 ? "noindex, follow" : undefined)),
});
</script>

<template>
  <OrganizationsList ref="listRef" :regions="[comarcaSlug]">
    <template #header>
      <h1
        v-if="region"
        class="text-2xl font-bold text-gray-900 dark:text-white"
      >
        Adopció d'animals {{ region.article }}{{ region.name }}
      </h1>
    </template>
  </OrganizationsList>
</template>
