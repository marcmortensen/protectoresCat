<script setup lang="ts">
const listRef = ref<{ pageLastUpdate?: string }>();

useAppSeo({
  title: "Adopció de gossos a Catalunya",
  description:
    "Consulta totes les protectores, refugis, associacions i centres municipals de Catalunya que tenen gossos en adopció. Troba l'adopció més propera.",
  canonical: "/gossos",
  articleModifiedTime: computed(() => listRef.value?.pageLastUpdate),
});
</script>

<template>
  <OrganizationsList ref="listRef" :animal-types="['dogs']">
    <template #header>
      <h1 class="text-2xl font-bold text-gray-900 dark:text-white">
        Adopció de gossos a Catalunya
      </h1>
    </template>
  </OrganizationsList>
</template>
