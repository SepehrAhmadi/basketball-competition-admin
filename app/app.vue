<template>
  <v-app>
    <Loader />

    <Alert />

    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </v-app>
</template>

<script setup lang="ts">
import { useHandlerStore } from "~/store/handler";

const handlerStore = useHandlerStore();
const route = useRoute();

// Redirect immediately when a runtime 401 refresh fails (set by axios plugin).
if (import.meta.client) {
  watch(
    () => handlerStore.unauthorized,
    (isUnauthorized) => {
      if (isUnauthorized && route.path !== "/auth") {
        handlerStore.clearFlags();
        void navigateTo("/auth");
      }
    },
  );
}
</script>

<style>
/* page transition */
.page-enter-active,
.page-leave-active {
  transition: all 0.3s ease;
}

.page-enter-from,
.page-leave-to {
  opacity: 0;
  transform: translateY(50px);
}

/* layout transition */
.layout-enter-active,
.layout-leave-active {
  transition: all 0.3s ease;
}

.layout-enter-from,
.layout-leave-to {
  opacity: 0;
  transform: scale(0.98);
}
</style>
