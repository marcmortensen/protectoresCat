<script setup lang="ts">
import {
  entitySlugFromRoute,
  useContactIntentWizard,
} from "~/composables/useContactIntentWizard";

type Intent = "adopt" | "rescue" | "addEntity" | "editEntity" | "bug" | "other";

const SITE_EMAIL = "info@adoptar.cat";

const { isOpen, closeContactIntentWizard } = useContactIntentWizard();
const { trackEvent } = useGtag();
const route = useRoute();

const intent = ref<Intent | null>(null);

const entitySlug = computed(() => entitySlugFromRoute(route));

const { data: org } = useLazyAsyncData(
  "contact-intent-wizard-org",
  async () => {
    if (!entitySlug.value) return null;
    return queryCollection("organizations")
      .where("slug", "=", entitySlug.value)
      .first();
  },
  { watch: [entitySlug] }
);

watch(isOpen, (open) => {
  if (open) {
    intent.value = null;
  }
});

const intents: { id: Intent; label: string; title: string; icon: string }[] = [
  {
    id: "adopt",
    label: "Vull adoptar o preguntar per un animal",
    title: "Adopció",
    icon: "i-lucide-paw-print",
  },
  {
    id: "rescue",
    label: "He trobat un animal abandonat / necessito un rescat",
    title: "Animal abandonat",
    icon: "i-lucide-life-buoy",
  },
  {
    id: "addEntity",
    label: "Vull proposar una entitat nova",
    title: "Proposar entitat",
    icon: "i-lucide-plus",
  },
  {
    id: "editEntity",
    label: "Vull modificar una entitat del recull",
    title: "Modificar entitat",
    icon: "i-lucide-pencil",
  },
  {
    id: "bug",
    label: "He trobat un error al portal",
    title: "Error al portal",
    icon: "i-lucide-bug",
  },
  {
    id: "other",
    label: "Una altra consulta",
    title: "Altra consulta",
    icon: "i-lucide-mail",
  },
];

const selectedIntent = computed(() =>
  intents.find((item) => item.id === intent.value)
);

const currentOrg = computed(() => {
  if (!entitySlug.value || !org.value) return null;
  if (org.value.slug !== entitySlug.value) return null;
  return org.value;
});

type SocialType = "facebook" | "instagram" | "tiktok" | "twitter";

const socialIcons: Record<SocialType, { icon: string; name: string }> = {
  facebook: { icon: "i-lucide-facebook", name: "Facebook" },
  instagram: { icon: "i-lucide-instagram", name: "Instagram" },
  twitter: { icon: "", name: "Twitter" },
  tiktok: { icon: "", name: "TikTok" },
};

const socials = computed(() => {
  if (!currentOrg.value?.socials?.length) return [];
  return currentOrg.value.socials.map((social) => ({
    type: social.type as SocialType,
    name: socialIcons[social.type as SocialType].name,
    url: social.url,
    icon: socialIcons[social.type as SocialType].icon,
  }));
});

const phones = computed(() => {
  if (!currentOrg.value) return [];
  return (
    [
      {
        number: currentOrg.value.whatsAppPhone,
        type: "whatsApp" as const,
        name: "WhatsApp",
        href: currentOrg.value.whatsAppPhone
          ? `https://api.whatsapp.com/send?phone=${currentOrg.value.whatsAppPhone}`
          : undefined,
      },
      {
        number: currentOrg.value.contactPhone,
        type: "phone" as const,
        name: "Telf",
        href: currentOrg.value.contactPhone
          ? `tel:${currentOrg.value.contactPhone}`
          : undefined,
      },
      {
        number: currentOrg.value.contactPhone2,
        type: "phone" as const,
        name: "Telf",
        href: currentOrg.value.contactPhone2
          ? `tel:${currentOrg.value.contactPhone2}`
          : undefined,
      },
    ] as const
  ).filter((p) => !!p.number && !!p.href);
});

const hasEntityEmail = computed(() => !!currentOrg.value?.contactEmail);
const hasSocials = computed(() => socials.value.length > 0);
const hasPhones = computed(() => phones.value.length > 0);

const modalTitle = computed(
  () => selectedIntent.value?.title ?? "Com et podem ajudar?"
);

const modalDescription = computed(() =>
  intent.value
    ? undefined
    : "Escull l'opció que millor descriu el que necessites. Així et podrem dirigir al lloc adequat."
);

function selectIntent(id: Intent) {
  intent.value = id;
  trackEvent("click_button_contact_option_select", {
    event_category: "engagement",
    event_label: "Contact option selected",
    intent_option: id,
  });
}

function goBack() {
  intent.value = null;
}

const bugMailto = `mailto:${SITE_EMAIL}?subject=${encodeURIComponent("Error al web")}`;
const otherMailto = `mailto:${SITE_EMAIL}`;

const editEntityMailto = computed(() => {
  const subject = currentOrg.value
    ? `Modificar entitat: ${currentOrg.value.shortName}`
    : "Modificar una entitat del recull";
  return `mailto:${SITE_EMAIL}?subject=${encodeURIComponent(subject)}`;
});

const removalMailto = computed(() => {
  const subject = currentOrg.value
    ? `Vull sortir del recull: ${currentOrg.value.shortName}`
    : "Vull sortir del recull";
  return `mailto:${SITE_EMAIL}?subject=${encodeURIComponent(subject)}`;
});
</script>

<template>
  <UModal
    v-model:open="isOpen"
    :dismissible="false"
    :title="modalTitle"
    :description="modalDescription"
    :ui="{
      title: 'text-xl font-semibold',
      description: 'mt-2 text-base text-gray-600 dark:text-gray-300',
      body: 'space-y-4',
    }"
  >
    <template #body>
      <div v-if="!intent" class="flex flex-col gap-2">
        <UButton
          v-for="item in intents"
          :key="item.id"
          :icon="item.icon"
          :label="item.label"
          color="neutral"
          variant="outline"
          block
          class="justify-start cursor-pointer"
          :ui="{ leadingIcon: 'size-5 shrink-0' }"
          @click="selectIntent(item.id)"
        />
      </div>

      <div
        v-else
        class="flex flex-col gap-4 text-base text-gray-700 dark:text-gray-200"
      >
        <!-- Adopt -->
        <template v-if="intent === 'adopt'">
          <template v-if="currentOrg">
            <p>
              Adoptar.cat només visibilitza centres d'adopció; no gestionem
              animals ni tramitem adopcions. Contacta directament amb
              <strong>{{ currentOrg.shortName }}</strong
              >.
            </p>

            <template v-if="hasEntityEmail">
              <UButton
                :href="`mailto:${currentOrg.contactEmail}`"
                icon="i-lucide-mail"
                color="primary"
                :label="`Escriu a ${currentOrg.contactEmail}`"
                class="cursor-pointer"
                no-rel
              />
              <p class="text-sm text-muted">
                També trobaràs les dades de contacte a la fitxa d'aquesta
                entitat.
              </p>
            </template>

            <template v-else-if="hasSocials">
              <p>
                Aquesta entitat no publica un correu electrònic al recull, però
                la pots contactar a través de les seves xarxes socials:
              </p>
              <ul class="flex flex-wrap items-center gap-2">
                <li v-for="(social, index) in socials" :key="index">
                  <UButton
                    v-if="social.url"
                    :href="social.url"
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
              <ul v-if="hasPhones" class="flex flex-wrap items-center gap-2">
                <li v-for="(phone, index) in phones" :key="index">
                  <UButton
                    :href="phone.href"
                    size="sm"
                    color="neutral"
                    variant="outline"
                    :label="phone.number"
                    :target="phone.type === 'whatsApp' ? '_blank' : undefined"
                    no-rel
                  >
                    <template #leading>
                      <UIcon
                        v-if="phone.type === 'phone'"
                        name="i-lucide-phone"
                        class="size-4 shrink-0"
                      />
                      <SvgoSocialsWhatsApp
                        v-else
                        :font-controlled="false"
                        class="size-4 shrink-0"
                        :aria-label="phone.name"
                      />
                    </template>
                  </UButton>
                </li>
              </ul>
            </template>

            <template v-else-if="hasPhones">
              <p>
                Aquesta entitat no publica un correu electrònic al recull. Pots
                provar de contactar-la per telèfon:
              </p>
              <ul class="flex flex-wrap items-center gap-2">
                <li v-for="(phone, index) in phones" :key="index">
                  <UButton
                    :href="phone.href"
                    size="sm"
                    color="neutral"
                    variant="outline"
                    :label="phone.number"
                    :target="phone.type === 'whatsApp' ? '_blank' : undefined"
                    no-rel
                  >
                    <template #leading>
                      <UIcon
                        v-if="phone.type === 'phone'"
                        name="i-lucide-phone"
                        class="size-4 shrink-0"
                      />
                      <SvgoSocialsWhatsApp
                        v-else
                        :font-controlled="false"
                        class="size-4 shrink-0"
                        :aria-label="phone.name"
                      />
                    </template>
                  </UButton>
                </li>
              </ul>
            </template>
          </template>

          <template v-else>
            <p>
              Adoptar.cat només visibilitza centres d'adopció a Catalunya; no
              gestionem animals ni tramitem adopcions. Troba l'entitat més
              propera i contacta-la per a més informació.
            </p>
            <UButton
              to="/entitats"
              icon="i-lucide-search"
              color="primary"
              label="Troba una entitat al llistat"
              class="cursor-pointer"
              @click="closeContactIntentWizard"
            />
          </template>
        </template>

        <!-- Rescue -->
        <template v-else-if="intent === 'rescue'">
          <p>
            Si et trobes un animal domèstic abandonat, cal que truquis al
            <strong>010</strong> o a la Guàrdia Urbana perquè el rescatin i el
            portin a un centre de salut animal. Adoptar.cat no gestiona ni
            tramita rescates d'animals.
          </p>
        </template>

        <!-- Add entity -->
        <template v-else-if="intent === 'addEntity'">
          <p>
            Si coneixes una entitat que permet adopcions i que no és al nostre
            llistat, pots proposar-la amb aquest formulari.
          </p>
          <UButton
            to="/proposa-entitat"
            icon="i-lucide-plus"
            color="primary"
            label="Proposar una entitat"
            class="cursor-pointer"
            @click="closeContactIntentWizard"
          />
        </template>

        <!-- Edit entity -->
        <template v-else-if="intent === 'editEntity'">
          <p v-if="currentOrg">
            Per notificar dades errònies o demanar canvis a
            <strong>{{ currentOrg.shortName }}</strong
            >, escriu-nos i ho revisarem.
          </p>
          <p v-else>
            Per notificar dades errònies o demanar canvis a una entitat del
            recull, escriu-nos indicant el nom de l'entitat al cos del missatge.
          </p>
          <UButton
            :href="editEntityMailto"
            icon="i-lucide-mail"
            color="primary"
            :label="`Escriu a ${SITE_EMAIL}`"
            class="cursor-pointer"
            no-rel
          />
          <p class="text-sm text-muted">
            Si ets una entitat i vols sortir del recull, escriu-nos a
            <a class="text-primary" :href="removalMailto">{{ SITE_EMAIL }}</a
            >.
          </p>
        </template>

        <!-- Bug -->
        <template v-else-if="intent === 'bug'">
          <p>
            Si has trobat un error, escriu-nos amb tanta informació com sigui
            possible per ajudar-nos a reproduir-lo.
          </p>
          <UButton
            :href="bugMailto"
            icon="i-lucide-mail"
            color="primary"
            :label="`Escriu a ${SITE_EMAIL}`"
            class="cursor-pointer"
            no-rel
          />
        </template>

        <!-- Other -->
        <template v-else-if="intent === 'other'">
          <p>
            Si la teva consulta no encaixa amb les opcions anteriors, pots
            contactar amb nosaltres per correu.
          </p>
          <UButton
            :href="otherMailto"
            icon="i-lucide-mail"
            color="primary"
            :label="`Escriu a ${SITE_EMAIL}`"
            class="cursor-pointer"
            no-rel
          />
        </template>
      </div>
    </template>

    <template #footer>
      <div class="flex w-full justify-between gap-2">
        <UButton
          v-if="intent"
          label="Enrere"
          icon="i-lucide-arrow-left"
          variant="ghost"
          color="neutral"
          class="cursor-pointer"
          @click="goBack"
        />
        <span v-else />
        <UButton
          label="Tancar"
          variant="outline"
          color="neutral"
          class="cursor-pointer"
          @click="closeContactIntentWizard"
        />
      </div>
    </template>
  </UModal>
</template>
