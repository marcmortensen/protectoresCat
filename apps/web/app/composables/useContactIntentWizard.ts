import type { RouteLocationNormalizedLoaded } from "vue-router";

export function useContactIntentWizard() {
  const isOpen = useState("contact-intent-wizard-open", () => false);

  function openContactIntentWizard() {
    isOpen.value = true;
  }

  function closeContactIntentWizard() {
    isOpen.value = false;
  }

  return {
    isOpen,
    openContactIntentWizard,
    closeContactIntentWizard,
  };
}

/** Slug when on `/entitats/:slug` detail (not the list). */
export function entitySlugFromRoute(
  route: RouteLocationNormalizedLoaded
): string | null {
  if (route.name !== "entitats-slug") {
    return null;
  }
  const slug = route.params.slug;
  return typeof slug === "string" && slug.length > 0 ? slug : null;
}
