import { getRedirectTarget } from "~/utils/organizationsUrl";

export default defineNuxtRouteMiddleware(async (to) => {
  if (to.path !== "/organizations") {
    return;
  }

  const provinces = await queryCollection("provinces").all();
  const target = getRedirectTarget(to.path, to.query, provinces);

  if (target) {
    return navigateTo(target, { redirectCode: 301 });
  }
});
