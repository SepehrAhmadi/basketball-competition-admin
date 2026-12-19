import tailwindcss from "@tailwindcss/vite";
import vuetify, { transformAssetUrls } from "vite-plugin-vuetify";

export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },
  runtimeConfig: {
    public: {
      BASE_URL: process.env.NUXT_PUBLIC_BASE_URL,
      API_URL: process.env.NUXT_PUBLIC_API_URL,
    },
  },
  css: ["~/assets/style/main.css"],
  build: {
    transpile: ["vuetify"],
  },
  vite: {
    plugins: [tailwindcss(), vuetify({ autoImport: true })],
    optimizeDeps: {
      include: [
        "vuetify/components/VOverlay",
        "vuetify/components/VDialog",
        "vuetify/components/VMenu",
        "vuetify/components/VSelect",
        "vuetify/components/VTooltip",
      ],
    },
    vue: {
      template: {
        transformAssetUrls,
      },
    },
  },
  modules: ["@pinia/nuxt", "@vueuse/nuxt"],
  app: {
    head: {
      link: [{ rel: "stylesheet", href: "/layers.css" }],
    },
    pageTransition: { name: "page", mode: "out-in" },
    layoutTransition: { name: "layout", mode: "out-in" },
  },
});
