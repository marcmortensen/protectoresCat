<script setup lang="ts">
import type { ProvinceSlug } from "~/utils/organizationConstants";
import { useProvince } from "~/composables/useProvince";

const provinceSlug = useRoute().params.provinceSlug as ProvinceSlug;
const { data: province } = useProvince(provinceSlug);
const listRef = ref<{ pageLastUpdate?: string }>();

useAppSeo({
  title: computed(() =>
    province.value ? `Adopció d'animals a ${province.value.name}` : undefined
  ),
  description: computed(() =>
    province.value
      ? `Troba protectores, refugis, associacions i centres municipals on pots adoptar animals a la província de ${province.value.name}. Consulta totes les entitats disponibles.`
      : undefined
  ),
  canonical: computed(() => `/provincia/${provinceSlug}`),
  articleModifiedTime: computed(() => listRef.value?.pageLastUpdate),
});
</script>

<template>
  <OrganizationsList v-if="province" ref="listRef" :regions="province.regions">
    <template #header>
      <h1 class="text-2xl font-bold text-gray-900 dark:text-white">
        Adopció d'animals a la província de {{ province.name }}
      </h1>
    </template>
  </OrganizationsList>
</template>
