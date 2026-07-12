<script setup lang="ts">
import type { AnimalFocus } from "~/utils/organizationConstants";

defineProps<{
  animalFocus: AnimalFocus;
  size?: "sm" | "md";
}>();
</script>

<template>
  <span class="flex flex-wrap gap-2">
    <UBadge
      v-if="animalFocus === 'cats&dogs' || animalFocus === 'dogs'"
      color="neutral"
      variant="soft"
      icon="i-lucide-dog"
      :size="size"
      >Gossos</UBadge
    >
    <UBadge
      v-if="animalFocus === 'cats&dogs' || animalFocus === 'cats'"
      color="neutral"
      variant="soft"
      icon="i-lucide-cat"
      :size="size"
      >Gats</UBadge
    >
  </span>
</template>
