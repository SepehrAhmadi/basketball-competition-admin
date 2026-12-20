import { useAuthStore } from "~/store/auth";
import { useHandlerStore } from "~/store/handler";

export default defineNuxtRouteMiddleware(async (to) => {
  const authStore = useAuthStore();
  const handlerStore = useHandlerStore();

  // Bootstrap the session from the httpOnly refresh cookie on the client only
  // (server-side requests can't send browser cookies).
  if (!authStore.isReady) {
    if (!import.meta.client) return;
    await authStore.bootstrapSession();
  }

  const token = useCookie("token").value;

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
