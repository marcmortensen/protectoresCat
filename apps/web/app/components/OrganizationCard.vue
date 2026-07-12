<script setup lang="ts">
import type { OrganizationsCollectionItem } from "@nuxt/content";

const props = defineProps<{
  org: Pick<
    OrganizationsCollectionItem,
    | "id"
    | "slug"
    | "name"
    | "shortName"
    | "municipality"
    | "animalFocus"
    | "enabledLogoUsage"
    | "region"
  >;
}>();

const { data: regionCatalog } = useRegions();

const regionName = computed(() => {
  const region = regionCatalog.value?.find((r) => r.slug === props.org.region);
  return region?.name ?? "";
});

const showFullName = computed(() => props.org.name !== props.org.shortName);
</script>

<template>
  <NuxtLink
    :to="{ name: 'entitats-slug', params: { slug: org.slug } }"
    class="group relative block h-full"
  >
    <div
      class="flex h-full min-h-56 flex-col overflow-hidden rounded-xl bg-white shadow-md ring-1 ring-transparent transition-shadow duration-200 group-hover:shadow-lg group-hover:ring-primary/30 sm:flex-row sm:items-stretch dark:bg-gray-700"
    >
      <div
        class="flex h-48 w-full shrink-0 items-center justify-center bg-gray-50 p-2 dark:bg-gray-600/50 sm:h-auto sm:w-44 md:w-48"
      >
        <NuxtPicture
          v-if="org.enabledLogoUsage"
          class="block h-full w-full"
          format="avif,webp"
          sizes="192px"
          :src="getOrganizationLogoPath(org.slug)"
          :alt="`Logotip de ${org.name}`"
          width="192"
          height="192"
          :img-attrs="{
            class:
              'h-48 w-full max-h-48 object-contain sm:h-full sm:w-full sm:max-h-none',
          }"
        />
        <UIcon
          v-else
          name="i-lucide-building-2"
          class="size-16 text-gray-300 dark:text-gray-400"
        />
      </div>
      <div
        class="flex min-w-0 flex-1 flex-col justify-center gap-1.5 p-4 text-black dark:text-white"
      >
        <div
          class="line-clamp-2 text-base font-semibold leading-tight group-hover:text-primary"
        >
          {{ org.shortName }}
        </div>
        <p v-if="showFullName" class="line-clamp-1 text-sm italic text-muted">
          {{ org.name }}
        </p>
        <div class="flex items-center gap-1.5 text-sm text-muted">
          <UIcon name="i-lucide-map-pin" class="size-4 shrink-0" />
          <span class="line-clamp-1">
            {{ org.municipality }}, {{ regionName }}
          </span>
        </div>
        <OrganizationAnimalFocusBadges
          :animal-focus="org.animalFocus"
          size="md"
        />
      </div>
    </div>
  </NuxtLink>
</template>
