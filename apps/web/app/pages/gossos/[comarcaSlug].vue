<script setup lang="ts">
import type { RegionsCollectionItem } from "@nuxt/content";
import { useRegion } from "~/composables/useRegion";
import { useRegionOrganizationCounts } from "~/composables/useRegionOrganizationCounts";

const comarcaSlug = useRoute().params
  .comarcaSlug as RegionsCollectionItem["slug"];
const { data: region } = useRegion(comarcaSlug);
const { dogs } = useRegionOrganizationCounts(comarcaSlug);
const listRef = ref<{ pageLastUpdate?: string }>();

useAppSeo({
  title: computed(() =>
    region.value
      ? `Adopció de gossos ${region.value.article}${region.value.name}`
      : undefined
  ),
  description: computed(() =>
    region.value
      ? `Troba protectores, refugis, associacions i centres municipals on pots adoptar gossos ${region.value.article} ${region.value.name}. Consulta totes les entitats disponibles.`
      : undefined
  ),
  canonical: computed(() => `/gossos/${comarcaSlug}`),
  articleModifiedTime: computed(() => listRef.value?.pageLastUpdate),
  robots: computed(() => (dogs.value === 0 ? "noindex, follow" : undefined)),
});
</script>

<template>
  <OrganizationsList
    ref="listRef"
    :animal-types="['dogs']"
    :regions="[comarcaSlug]"
  >
    <template #header>
      <h1
        v-if="region"
        class="text-2xl font-bold text-gray-900 dark:text-white"
      >
        Adopció de gossos {{ region.article }}{{ region.name }}
      </h1>
    </template>
  </OrganizationsList>
</template>
