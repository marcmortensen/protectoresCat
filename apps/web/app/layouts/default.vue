<script setup lang="ts">
import type { FooterColumn, NavigationMenuItem } from "@nuxt/ui";
import { isOrganizationsLandingRoute } from "~/utils/organizationsUrl";

const { isModalActive } = useCookieControl();
const { openContactIntentWizard } = useContactIntentWizard();

const footerColumns = computed<FooterColumn[]>(() => [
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
        label: "Contacta amb nosaltres",
        icon: "i-lucide-mail",
        onClick: (e: MouseEvent) => {
          e.preventDefault();
          openContactIntentWizard();
        },
      },
      {
        label: "Preguntes freqüents",
        icon: "i-lucide-circle-question-mark",
        to: { name: "preguntes-frequents" },
      },
      {
        label: "Proposar una entitat",
        icon: "i-lucide-plus",
        to: { name: "proposa-entitat" },
      },
    ],
  },
]);

const route = useRoute();

function isOrganizationsSectionActive(): boolean {
  return (
    route.path.startsWith("/entitats") ||
    isOrganizationsLandingRoute(route.path)
  );
}

function isDogsSectionActive(): boolean {
  return route.path === "/gossos" || route.path.startsWith("/gossos/");
}

function isCatsSectionActive(): boolean {
  return route.path === "/gats" || route.path.startsWith("/gats/");
}

const items = computed<NavigationMenuItem[]>(() => [
  {
    label: "Inici",
    icon: "i-lucide-home",
    to: { name: "index" },
  },
  {
    label: "On adoptar",
    icon: "i-lucide-paw-print",
    to: { name: "entitats" },
    defaultOpen: true,
    active: isOrganizationsSectionActive(),
    children: [
      {
        label: "Gossos",
        to: "/gossos",
        icon: "i-lucide-dog",
        description: "Troba entitats que permeten l'adopció",
        active: isDogsSectionActive(),
      },
      {
        label: "Gats",
        to: "/gats",
        icon: "i-lucide-cat",
        description: "Troba entitats que permeten l'adopció",
        active: isCatsSectionActive(),
      },
    ],
  },
  {
    label: "Preguntes freqüents",
    icon: "i-lucide-circle-question-mark",
    to: { name: "preguntes-frequents" },
  },
]);
</script>
<template>
  <div class="relative">
    <UHeader
      :ui="{
        root: 'bg-white dark:bg-gray-900 border-b border-gray-200',
        container: 'bg-white dark:bg-gray-900',
      }"
      title="Adoptar.cat"
    >
      <template #left>
        <UColorModeButton class="cursor-pointer flex lg:hidden" />
        <NuxtLink to="/" aria-label="Adoptar.cat">
          <SvgoLogo
            filled
            :font-controlled="false"
            class="absolute inset-x-0 mx-auto lg:ml-4 lg:left-0 top-1 z-10 shadow-md h-16 w-56 sm:h-18 bg-white dark:bg-gray-900 flex items-center justify-center hover:text-red-400 text-[#D3B99E] transition-all duration-300 active:text-red-400"
            alt="logo"
          />
        </NuxtLink>
      </template>

      <UNavigationMenu variant="link" :items="items" class="w-full" />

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
                <UColorModeButton class="cursor-pointer" />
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
                  aria-label="Email"
                  class="cursor-pointer"
                  @click="openContactIntentWizard"
                />
                <UButton
                  icon="i-simple-icons-github"
                  color="neutral"
                  variant="ghost"
                  href="https://github.com/marcmortensen/protectoresCat"
                  aria-label="GitHub"
                  target="_blank"
                  rel="noopener noreferrer"
                  external
                />
              </div>
            </div>
          </template>
        </UFooterColumns>
      </UContainer>
    </UFooter>
    <ContactIntentWizard />
  </div>
</template>
