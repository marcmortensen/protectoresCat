<script setup lang="ts">
import type { FooterColumn, NavigationMenuItem } from "@nuxt/ui";
import type { ProvincesCollectionItem } from "@nuxt/content";
import { PROVINCE_SLUGS } from "~/utils/organizationConstants";

const { isModalActive } = useCookieControl();
const { data: provinces } = useProvinces();

const footerColumns: FooterColumn[] = [
  {
    label: "Dades i informació",
    children: [
      {
        label: "Dades obertes",
        icon: "i-lucide-book-open-text",
        to: { name: "dades-obertes" },
      },
      {
        label: "IA friendly",
        icon: "i-lucide-bot",
        href: "/llms-full.txt",
        target: "_blank",
      },
      {
        label: "Codi font",
        icon: "i-lucide-code",
        href: "https://github.com/marcmortensen/protectoresCat",
        target: "_blank",
        external: true,
      },
    ],
  },
  {
    label: "Legal",
    children: [
      {
        label: "Nota legal",
        to: { name: "nota-legal" },
        icon: "i-lucide-file-text",
      },
      {
        label: "Política de privacitat",
        to: { name: "politica-de-privacitat" },
        icon: "i-lucide-shield-check",
      },
      {
        label: "Política de cookies",
        to: { name: "politica-de-cookies" },
        icon: "i-lucide-cookie",
      },
    ],
  },
  {
    label: "Ajuda",
    children: [
      {
        label: "Preguntes freqüents",
        icon: "i-lucide-circle-question-mark",
        to: { name: "faq" },
      },
      {
        label: "Proposar una entitat",
        icon: "i-lucide-plus",
        to: { name: "suggest-organization" },
      },
      {
        label: "Contacta amb nosaltres",
        icon: "i-lucide-mail",
        href: "mailto:info@adoptar.cat",
        external: true,
      },
    ],
  },
];

const route = useRoute();

function parseRouteRegions(): string[] {
  const regions = route.query.regions;
  if (!regions) {
    return [];
  }
  if (Array.isArray(regions)) {
    return regions.flatMap((value) => (value ? value.split(",") : []));
  }
  return regions.split(",");
}

function isProvinceNavActive(
  provinceRegions: ProvincesCollectionItem["regions"]
): boolean {
  if (!route.path.startsWith("/organizations")) {
    return false;
  }
  const activeRegions = parseRouteRegions().sort();
  const expectedRegions = [...provinceRegions].sort();
  return (
    activeRegions.length === expectedRegions.length &&
    activeRegions.every((region, index) => region === expectedRegions[index])
  );
}

const provinceNavItems = computed<NavigationMenuItem[]>(() => {
  if (!provinces.value) {
    return [];
  }

  return [...provinces.value]
    .sort(
      (a, b) => PROVINCE_SLUGS.indexOf(a.slug) - PROVINCE_SLUGS.indexOf(b.slug)
    )
    .map((province) => ({
      label: `a ${province.name}`,
      to: {
        name: "organizations",
        query: { regions: province.regions.join(",") },
      },
      icon: "i-lucide-map-pin",
      active: isProvinceNavActive(province.regions),
    }));
});

const items = computed<NavigationMenuItem[]>(() => [
  {
    label: "Inici",
    icon: "i-lucide-home",
    to: { name: "index" },
  },
  {
    label: "On adoptar",
    icon: "i-lucide-paw-print",
    to: { name: "organizations" },
    defaultOpen: true,
    active: route.path.startsWith("/organizations"),
    children: [
      {
        label: "Gossos",
        to: { name: "organizations", query: { focus: "dogs" } },
        icon: "i-lucide-dog",
        active:
          route.path.startsWith("/organizations") &&
          route.query.focus === "dogs",
      },
      {
        label: "Gats",
        to: { name: "organizations", query: { focus: "cats" } },
        icon: "i-lucide-cat",
        active:
          route.path.startsWith("/organizations") &&
          route.query.focus === "cats",
      },
      ...provinceNavItems.value,
    ],
  },
  {
    label: "Preguntes freqüents",
    icon: "i-lucide-circle-question-mark",
    to: { name: "faq" },
  },
]);
</script>
<template>
  <div class="relative">
    <UHeader>
      <template #title>
        <SvgoLogo
          filled
          :font-controlled="false"
          class="w-auto h-14 hover:text-red-400 text-[#D3B99E] transition-all duration-300 active:text-red-400"
          alt="logo"
        />
      </template>

      <UNavigationMenu variant="link" :items="items" class="w-full" />

      <template #right>
        <UColorModeButton class="cursor-pointer" />
      </template>

      <template #body>
        <UNavigationMenu
          :items="items"
          orientation="vertical"
          variant="link"
          class="-mx-2.5"
        />
      </template>
    </UHeader>
    <UMain class="min-h-screen-height-header bg-gray-50 dark:bg-gray-800">
      <slot />
    </UMain>

    <UFooter
      class="bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700"
    >
      <UContainer>
        <UFooterColumns :columns="footerColumns" class="lg:py-4">
          <template #left>
            <div class="flex flex-col gap-2">
              <p
                class="flex gap-2 justify-center lg:justify-start text-muted text-sm"
              >
                Adoptar.cat © {{ new Date().getFullYear() }} — Informativa i
                sense ànim de lucre.
              </p>
              <div class="flex gap-2 justify-center lg:justify-start">
                <UButton
                  icon="i-lucide-cookie"
                  color="neutral"
                  variant="ghost"
                  @click="
                    () => {
                      isModalActive = true;
                    }
                  "
                  class="cursor-pointer"
                  aria-label="Política de cookies"
                />
                <UButton
                  icon="i-lucide-mail"
                  color="neutral"
                  variant="ghost"
                  href="mailto:info@adoptar.cat"
                  aria-label="Email"
                  no-rel
                />
                <UButton
                  icon="i-simple-icons-github"
                  color="neutral"
                  variant="ghost"
                  href="https://github.com/marcmortensen/protectoresCat"
                  aria-label="GitHub"
                  no-rel
                />
              </div>
            </div>
          </template>
        </UFooterColumns>
      </UContainer>
    </UFooter>
  </div>
</template>
