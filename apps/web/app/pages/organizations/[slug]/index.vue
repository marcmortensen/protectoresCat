<script setup lang="ts">
import { useOrganizationBreadcrumbs } from "~/composables/useOrganizationBreadcrumbs";

const { trackEvent } = useGtag();

const onClick = () => {
  if (!org.value?.adoptAnimalsURL) return;
  trackEvent("click_button_adopt_url", {
    event_category: "engagement",
    event_label: "Adopt button clicked",
    href: org.value.adoptAnimalsURL,
  });
};

const route = useRoute();
const router = useRouter();

const slug = computed(() => route.params.slug as string);

function goBack() {
  if (router.options.history.state.back) {
    router.back();
    return;
  }
  router.push({ name: "organizations" });
}

const { data: org, pending: orgPending } = useOrganization(slug);

const { data: regions, pending: regionsPending } = useRegions();

const currentRegion = computed(() =>
  regions.value?.find((r) => r.id === org.value?.region)
);

const detailBreadcrumbs = useOrganizationBreadcrumbs(computed(() => org.value));

const site = useSiteConfig();

useSchemaOrg([
  computed(() =>
    defineBreadcrumb({
      itemListElement: [
        ...detailBreadcrumbs.value.map(
          (crumb: { label: string; to?: string }, index: number) => ({
            name: crumb.label,
            item: crumb.to ? `${site.url}${crumb.to}` : undefined,
            position: index + 1,
          })
        ),
      ],
    })
  ),
]);

type Org = NonNullable<typeof org.value>;
type Social = NonNullable<NonNullable<Org>["socials"]>[number]["type"];
const socialIcons: Record<Social, { icon: string; name: string }> = {
  facebook: { icon: "i-lucide-facebook", name: "Facebook" },
  instagram: { icon: "i-lucide-instagram", name: "Instagram" },
  twitter: { icon: "", name: "Twitter" },
  tiktok: { icon: "", name: "TikTok" },
};

const socials = computed(() => {
  if (!org.value || !org.value.socials) {
    return [];
  }
  return org.value.socials.map((social) => {
    return {
      type: social.type,
      name: socialIcons[social.type].name,
      url: social.url,
      icon: socialIcons[social.type].icon,
    };
  });
});

const phoneIcons: Record<"phone" | "whatsApp", { icon: string; name: string }> =
  {
    phone: { icon: "i-lucide-phone", name: "Telf" },
    whatsApp: { icon: "", name: "WhatsApp" },
  };

type Phone = {
  number: string | undefined;
  type: "phone" | "whatsApp";
};

const phones = computed(() => {
  if (!org.value) {
    return [];
  }
  return (
    [
      { number: org.value.whatsAppPhone, type: "whatsApp" },
      { number: org.value.contactPhone, type: "phone" },
      { number: org.value.contactPhone2, type: "phone" },
    ] as Phone[]
  )
    .filter((phone) => !!phone.number)
    .map((phone) => ({
      type: phone.type,
      name: phoneIcons[phone.type].name,
      icon: phoneIcons[phone.type].icon,
      number: phone.number,
      href:
        phone.type === "phone"
          ? `tel:${phone.number}`
          : `https://api.whatsapp.com/send?phone=${phone.number}`,
    }));
});

const showidZoologicalNucleus = false;

useAppSeo({
  title: computed(() => org.value?.shortName),
  description: computed(() => org.value?.description),
  ogImage: computed(() =>
    org.value?.enabledLogoUsage
      ? getOrganizationLogoPath(org.value.slug)
      : undefined
  ),
  articleModifiedTime: computed(() => org.value?.lastUpdate),
});

useSchemaOrg([
  defineOrganization({
    "@id": computed(
      () => `${site.url}/organizations/${org.value?.slug || ""}#org`
    ),
    name: computed(() => org.value?.shortName),
    legalName: computed(() => org.value?.name),
    url: computed(() => `${site.url}/organizations/${org.value?.slug || ""}`),
    logo: computed(() =>
      org.value?.enabledLogoUsage && org.value?.slug
        ? getOrganizationLogoPath(org.value.slug)
        : undefined
    ),
    description: computed(() => org.value?.description),
    email: computed(() => org.value?.contactEmail),
    telephone: computed(() => org.value?.contactPhone),
    address: computed(() => ({
      "@type": "PostalAddress",
      addressLocality: org.value?.municipality,
      addressRegion: currentRegion.value?.name || "",
      addressCountry: "ES",
    })),
    sameAs: computed(() =>
      (org.value?.socials || []).map((social) => social.url)
    ) as any,
  }),
]);
</script>

<template>
  <div
    v-if="orgPending"
    class="bg-white dark:bg-gray-800 px-6 py-8 xl:py-6 max-w-4xl mx-auto rounded shadow flex flex-col gap-4 pb-12"
  >
    <div class="h-7 w-10">
      <USkeleton class="h-9 w-9 rounded-lg" />
    </div>
    <USkeleton class="h-20 w-full rounded-lg" />
    <header
      class="flex flex-col lg:flex-row justify-between gap-6 w-full items-start"
    >
      <div class="flex gap-4 w-full flex-col sm:flex-row">
        <USkeleton class="h-48 w-full sm:w-48 lg:shrink-0 rounded-lg" />
        <div class="flex flex-col justify-center gap-3 grow min-w-0">
          <USkeleton class="h-8 w-3/4 max-w-sm rounded-md" />
          <USkeleton class="h-4 w-full max-w-md rounded-md" />
          <USkeleton class="h-4 w-48 rounded-md" />
          <div class="flex flex-wrap gap-2 pt-1">
            <USkeleton class="h-8 w-24 rounded-full" />
            <USkeleton class="h-8 w-20 rounded-full" />
            <USkeleton class="h-9 w-32 rounded-md" />
          </div>
        </div>
      </div>
      <USkeleton class="h-48 w-full sm:w-48 lg:shrink-0 rounded-lg" />
    </header>
    <div class="flex flex-col gap-3">
      <USkeleton class="h-6 w-18 rounded-md" />
      <USkeleton class="h-6 w-24 rounded-md" />
      <USkeleton class="h-6 w-10 rounded-md" />
      <USkeleton class="h-6 w-32 rounded-md" />
      <USkeleton class="h-6 w-20 rounded-md" />
      <USkeleton class="h-6 w-28 rounded-md" />
      <USkeleton class="h-6 w-18 rounded-md" />
      <USkeleton class="h-6 w-32 rounded-md" />
      <USkeleton class="h-6 w-full rounded-md" />
      <USkeleton class="h-6 w-5/6 rounded-md" />
      <USkeleton class="h-6 w-3/4 rounded-md" />
    </div>
  </div>
  <div
    v-else-if="org"
    class="bg-white dark:bg-gray-800 px-6 py-8 xl:py-6 max-w-4xl mx-auto rounded shadow flex flex-col gap-4"
  >
    <div class="h-7">
      <ClientOnly>
        <UButton
          icon="i-lucide-chevron-left"
          size="md"
          color="primary"
          variant="soft"
          @click="goBack"
          class="cursor-pointer"
          >Tornar al llistat</UButton
        >
      </ClientOnly>
    </div>
    <article v-if="org" class="flex flex-col gap-4">
      <UBreadcrumb :items="detailBreadcrumbs" color="neutral">
        <template #separator>
          <span class="mx-1 text-muted">/</span>
        </template></UBreadcrumb
      >
      <header
        class="flex flex-col lg:flex-row justify-start lg:justify-between gap-6 w-full h-full items-start"
      >
        <div class="flex gap-4 w-full flex-col sm:flex-row">
          <div
            class="lg:shrink-0 h-48 lg:h-48 sm:h-full w-full sm:w-auto lg:w-48 flex items-center justify-center"
          >
            <NuxtPicture
              v-if="org.enabledLogoUsage"
              format="avif,webp"
              :src="getOrganizationLogoPath(org.slug)"
              :alt="`Logo of ${org.name}`"
              :img-attrs="{
                class: 'h-48 sm:w-full lg:h-full lg:w-48 max-h-48',
              }"
            />
            <template v-else>
              <SvgoAnimalsCat1
                v-if="
                  org.animalFocus === 'cats&dogs' || org.animalFocus === 'cats'
                "
                :font-controlled="false"
                class="h-24 md:h-48"
              />
              <SvgoAnimalsDog5
                v-if="
                  org.animalFocus === 'cats&dogs' || org.animalFocus === 'dogs'
                "
                :font-controlled="false"
                class="h-24 md:h-48"
              />
            </template>
          </div>
          <div class="flex flex-col justify-center gap-1">
            <h1 class="text-2xl font-bold mb-1">
              {{ org.shortName }}
            </h1>
            <p
              v-if="org.name !== org.shortName"
              class="text-gray-600 dark:text-gray-300 italic"
            >
              {{ org.name }}
            </p>
            <div class="flex items-center gap-2">
              <UIcon name="i-lucide-map-pin" class="size-4 shrink-0" />
              <span>
                {{ org.municipality
                }}<template v-if="regionsPending"
                  >,
                  <USkeleton
                    class="inline-block h-4 w-24 align-middle" /></template
                ><template v-else-if="currentRegion"
                  >, {{ currentRegion.name }}</template
                >
              </span>
            </div>
            <span class="flex gap-2">
              <UBadge
                v-if="org.isMunicipal"
                color="neutral"
                variant="soft"
                icon="i-lucide-building"
                >Municipal</UBadge
              >
              <UBadge
                v-if="
                  org.animalFocus === 'cats&dogs' || org.animalFocus === 'dogs'
                "
                color="neutral"
                variant="soft"
                icon="i-lucide-dog"
                >Gossos</UBadge
              >
              <UBadge
                v-if="
                  org.animalFocus === 'cats&dogs' || org.animalFocus === 'cats'
                "
                color="neutral"
                variant="soft"
                icon="i-lucide-cat"
                >Gats</UBadge
              >
              <UButton
                v-if="org.adoptAnimalsURL"
                :href="org.adoptAnimalsURL"
                target="_blank"
                rel="noopener"
                color="primary"
                icon="i-lucide-paw-print"
                label="Vull adoptar"
                :ui="{ leadingIcon: 'size-4' }"
                @click="onClick"
              />
            </span>
          </div>
        </div>
        <div
          class="flex lg:w-1/4 w-full items-start lg:items-center justify-start flex-col-reverse lg:flex-col gap-x-2"
        >
          <div class="flex h-24 lg:h-40 w-full">
            <USkeleton v-if="regionsPending" class="h-full w-full rounded-lg" />
            <RegionsMap
              v-else-if="regions"
              :model-value="[org.region, ...(org.additionalRegions || [])]"
              :regions="regions"
              read-only
              class="w-full h-full text-gray-300 opacity-70"
            />
          </div>
          <dl class="flex lg:justify-center flex-col lg:flex-row">
            <dt class="font-semibold lg:hidden">Comarca:</dt>
            <dd class="ml-2.5 lg:ml-0">
              <USkeleton v-if="regionsPending" class="inline-block h-4 w-28" />
              <template v-else-if="currentRegion">{{
                currentRegion.name
              }}</template>
            </dd>
          </dl>
        </div>
      </header>
      <div class="flex flex-col gap-3">
        <UAlert
          :description="`Segueix les pautes marcades per ${org.shortName} (cita prèvia, formulari d'adopcions...), i fes ús responsable de les vies de comunicació començant per les menys disruptives (formularis, emails, WhatsApp...)`"
          class="w-full"
          orientation="horizontal"
          color="neutral"
          variant="outline"
          icon="i-lucide-triangle-alert"
          :ui="{
            description: 'text-base text-gray-600 dark:text-gray-300',
            icon: 'size-6',
          }"
        />
        <div v-if="socials && socials.length > 0">
          <dt class="font-semibold">Xarxes socials:</dt>
          <dd class="ml-2.5">
            <ul class="flex items-center gap-2">
              <li v-for="(social, index) in socials" :key="index">
                <UButton
                  v-if="social.url"
                  :href="social.url"
                  class="text-gray-700 dark:text-gray-200"
                  target="_blank"
                  rel="noopener"
                  size="sm"
                  color="neutral"
                  variant="outline"
                  :label="social.name"
                >
                  <template #leading>
                    <UIcon
                      v-if="social.icon"
                      :name="social.icon"
                      class="size-4 shrink-0"
                      :aria-label="social.name"
                    />
                    <SvgoSocialsTikTok
                      v-if="social.type === 'tiktok'"
                      :font-controlled="false"
                      class="size-4 shrink-0"
                    />
                    <div
                      v-if="social.type === 'twitter'"
                      class="size-4 flex items-center justify-center"
                    >
                      𝕏
                    </div>
                  </template>
                </UButton>
              </li>
            </ul>
          </dd>
        </div>

        <div v-if="phones && phones.length > 0">
          <dt class="font-semibold">
            {{ `Telèfon${phones.length === 1 ? "" : "s"}:` }}
          </dt>
          <dd class="ml-2.5">
            <ul class="flex items-center gap-2">
              <li v-for="(phone, index) in phones" :key="index">
                <UButton
                  :href="phone.href"
                  class="text-gray-700 dark:text-gray-200"
                  no-rel
                  size="sm"
                  color="neutral"
                  variant="outline"
                  :label="phone.number"
                  :target="phone.type === 'whatsApp' ? '_blank' : undefined"
                >
                  <template #leading>
                    <UIcon
                      v-if="phone.icon"
                      :name="phone.icon"
                      class="size-4 shrink-0"
                      :aria-label="phone.name"
                    />
                    <SvgoSocialsWhatsApp
                      v-if="phone.type === 'whatsApp'"
                      :font-controlled="false"
                      class="size-4 shrink-0"
                      :aria-label="phone.name"
                    />
                  </template>
                </UButton>
              </li>
            </ul>
          </dd>
        </div>

        <dl v-if="org.dateOfInscription" class="hidden">
          <dt class="font-semibold">Data d'inscripció:</dt>
          <dd class="ml-2.5 inline">
            {{ formatFullDate(new Date(org.dateOfInscription)) }}
          </dd>
        </dl>

        <dl v-if="org.website">
          <dt class="font-semibold">Pàgina web:</dt>
          <dd>
            <UButton
              class="text-gray-700 dark:text-gray-200 w-full"
              :href="org.website"
              color="primary"
              variant="link"
              rel="noopener"
              target="_blank"
              :label="org.website"
            />
          </dd>
        </dl>

        <dl v-if="org.contactEmail">
          <dt class="font-semibold">Email:</dt>
          <dd>
            <a
              class="text-gray-700 dark:text-gray-200 hover:text-primary"
              :href="`mailto:${org.contactEmail}`"
              >{{ org.contactEmail }}</a
            >
          </dd>
        </dl>

        <dt class="font-semibold">Descripció:</dt>
        <dd class="ml-2 text-gray-700 dark:text-gray-200 flex flex-col gap-2">
          <p v-if="org.associativeInscriptionNumber">
            Entitat legal jurídica registrada al Registre d'entitats de
            Catalunya amb número {{ org.associativeInscriptionNumber }} a
            {{ org.municipalityInscription }} el
            {{ formatFullDate(new Date(org.dateOfInscription!)) }}.
          </p>
          <p>
            {{ org.description }}
          </p>
        </dd>
        <div v-if="org.idZoologicalNucleus && showidZoologicalNucleus">
          <dt class="font-semibold">Núm. zoològic:</dt>
          <dd class="ml-2.5">
            {{ org.idZoologicalNucleus }}
          </dd>
        </div>
      </div>
      <div v-if="org.shelter && org.shelter.length > 0">
        <div class="font-semibold">
          {{ org.shelter.length === 1 ? "Refugi:" : "Refugis:" }}
        </div>
        <ul class="divide-y">
          <li
            v-for="(shelter, index) in org.shelter"
            :key="index"
            class="flex flex-col justify-center gap-1 p-2"
          >
            <div class="flex items-center gap-1.5 px-2.5 py-1.5">
              <UIcon name="i-lucide-building" class="size-4 shrink-0" />
              <span class="flex text-gray-700 dark:text-gray-200">
                {{ shelter.adress }}
              </span>
            </div>
            <div
              class="flex items-start sm:items-center gap-4 flex-col sm:flex-row xl:gap-8"
            >
              <UButton
                v-if="shelter.phone"
                class="text-gray-700 dark:text-gray-200"
                :href="`tel:${shelter.phone}`"
                icon="i-lucide-phone"
                color="primary"
                variant="link"
                no-rel
                :label="shelter.phone"
              />
              <UButton
                v-if="shelter.googleMapsLink"
                class="text-gray-700 dark:text-gray-200"
                :href="shelter.googleMapsLink"
                icon="i-lucide-map-pin"
                color="primary"
                variant="link"
                no-rel
                target="_blank"
                label="Google Maps"
              />
              <UButton
                v-if="shelter.openingHoursURL"
                class="text-gray-700 dark:text-gray-200"
                :href="shelter.openingHoursURL"
                icon="i-lucide-clock"
                color="primary"
                variant="link"
                rel="noopener"
                target="_blank"
                label="Horari"
              />
            </div>
          </li>
        </ul>
      </div>

      <div class="pt-2">
        <time :datetime="org.lastUpdate" class="italic"
          >Última actualització
          {{ formatTextDate(new Date(org.lastUpdate)) }}</time
        >
      </div>
    </article>
  </div>
</template>
