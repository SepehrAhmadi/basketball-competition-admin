import { useAuthStore } from "~/store/auth";
import { useHandlerStore } from "~/store/handler";

export default defineNuxtRouteMiddleware((to) => {
  const token = useCookie("token").value;

  const authStore = useAuthStore();
  const handlerStore = useHandlerStore();

  // Boot plugin hasn't finished the silent resume attempt yet.
  // Shouldn't normally happen (Nuxt awaits it), but safe to bail out.
  if (!authStore.isReady) return;

  // unauthorized (from axios plugin interceptor)
  if (handlerStore.unauthorized) {
    handlerStore.clearFlags();
    return navigateTo("/auth");
  }

  // forbidden (from axios plugin interceptor)
  if (handlerStore.forbidden) {
    handlerStore.clearFlags();
    return navigateTo("/403");
  }

  // if have redirect path from backend
  if (handlerStore.redirectTo) {
    const target = handlerStore.redirectTo;
    handlerStore.clearFlags();
    return navigateTo(target);
  }

  // guest guard
  if ((!token || !authStore.isAdmin) && to.path !== "/auth") {
    if (token && !authStore.isAdmin) {
      authStore.clearSession();
    }
    return navigateTo("/auth");
  }

  // logged-in admin shouldn't see auth page
  if (token && authStore.isAdmin && to.path === "/auth") {
    return navigateTo("/");
  }
});
