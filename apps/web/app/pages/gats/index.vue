<script setup lang="ts">
const listRef = ref<{ pageLastUpdate?: string }>();

useAppSeo({
  title: "Adopció de gats a Catalunya",
  description:
    "Consulta totes les protectores, refugis, associacions i centres municipals de Catalunya que tenen gats en adopció. Troba l'adopció més propera.",
  canonical: "/gats",
  articleModifiedTime: computed(() => listRef.value?.pageLastUpdate),
});
</script>

<template>
  <OrganizationsList ref="listRef" :animal-types="['cats']">
    <template #header>
      <h1 class="text-2xl font-bold text-gray-900 dark:text-white">
        Adopció de gats a Catalunya
      </h1>
    </template>
  </OrganizationsList>
</template>
