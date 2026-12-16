<template>
  <div class="header-sidebar">
    <v-app-bar
      app
      color="transparent"
      class="tw:px-4.5! tw:bg-white! tw:dark:bg-primary-dark!"
    >
      <div class="tw:flex tw:justify-between tw:items-center tw:w-full">
        <div>
          <button
            icon
            variant="text"
            @click="handleSidebar"
            class="tw:bg-gray-200! tw:dark:bg-secondary-dark! tw:hover:bg-secondary-dark!/80! tw:group tw:p-2! tw:rounded-full"
          >
            <icon-more-vertical
              v-if="rail"
              class="tw:text-[23px] tw:text-secondary-dark tw:dark:text-white"
            />
            <icon-menu
              v-else
              class="tw:text-[23px] tw:text-secondary-dark tw:dark:text-white!"
            />
          </button>
        </div>
        <div class="tw:flex tw:justify-start tw:items-center tw:gap-4">
          <app-header-theme-switcher />
          <app-header-notification />
          <app-header-account-center />
        </div>
      </div>
    </v-app-bar>

    <v-navigation-drawer
      v-model="drawer"
      :rail="rail"
      width="250"
      rail-width="70"
      app
      :temporary="$vuetify.display.smAndDown"
      class="tw:bg-white! tw:dark:bg-primary-dark!"
    >
      <div
        class="tw:flex tw:flex-col tw:justify-start tw:items-start tw:gap-2 tw:m-4.25! tw:mt-1!"
      >
        <div
          v-for="(item, index) in menuItems"
          :key="item.id"
          class="tw:w-full"
        >
          <!-- main items -->
          <div
            v-tooltip:end="{ text: item.title, disabled: !rail }"
            class="tw:relative tw:flex tw:justify-between tw:items-center tw:gap-2 tw:cursor-pointer tw:group tw:w-full tw:py-2! tw:px-2.5!"
            :class="{
              'tw:bg-gray-200! tw:dark:bg-secondary-dark! tw:rounded-lg tw:border-b tw:border-slate-400':
                activeItem === item.id && !rail,
            }"
            @click="onMainItemClick(item)"
          >
            <div class="tw:flex tw:justify-center tw:items-center tw:gap-2">
              <component
                :is="item.icon"
                class="tw:text-[20px] tw:text-secondary-dark tw:dark:text-white! tw:group-hover:text-gray-900! tw:dark:group-hover:text-gray-100! tw:transition tw:duration-150"
              />
              <transition name="slide-text">
                <div
                  class="tw:text-secondary-dark tw:dark:text-white! tw:group-hover:text-gray-900! tw:dark:group-hover:text-gray-100! tw:transition tw:duration-150 tw:text-[13px] tw:text-nowrap!"
                  v-if="!rail"
                >
                  {{ item.title }}
                </div>
              </transition>
            </div>
            <div class="tw:flex tw:justify-center tw:items-center">
              <icon-arrow-down
                v-if="item.subItems && !rail"
                class="tw:text-[16px] tw:text-secondary-dark tw:dark:text-white! tw:group-hover:text-gray-900! tw:dark:group-hover:text-gray-100! tw:transition tw:duration-150"
                :class="{ 'tw:rotate-180': openGroup === item.id }"
              />
            </div>

            <!-- active icon when slider in minimum size -->
            <icon-circle
              class="tw:hidden tw:text-[6px] tw:text-secondary-dark tw:dark:text-white! tw:group-hover:text-gray-900! tw:dark:group-hover:text-gray-100! tw:absolute tw:top-3.75"
              :class="{
                'tw:md:block!':
                  rail && (activeItem === item.id || isAnySubItemActive(item)),
                'tw:right-0': true,
                'tw:left-0': false,
              }"
            />
          </div>

          <!-- wrapper div for subItems -->
          <transition name="submenu">
            <div
              v-show="item.subItems && openGroup === item.id && !rail"
              class="tw:flex tw:flex-col tw:gap-1"
            >
              <div
                v-for="subItem in item.subItems"
                :key="subItem.id"
                class="tw:relative tw:flex tw:justify-between tw:items-center tw:gap-2 tw:cursor-pointer tw:group tw:w-full tw:py-2! tw:px-2.5!"
                :class="{
                  'tw:bg-gray-200! tw:dark:bg-secondary-dark! tw:rounded-lg tw:border-b tw:border-gray-300 tw:dark:border-gray-500':
                    activeItem === subItem.id && !rail,
                }"
                @click="onSubItemClick(item as any, subItem)"
              >
                <div class="tw:flex tw:justify-center tw:items-center tw:gap-3">
                  <icon-arrow-down-left
                    class="tw:text-[16px] tw:text-secondary-dark tw:dark:text-white! tw:group-hover:text-gray-900! tw:dark:group-hover:text-gray-100! tw:transition tw:duration-150"
                  />
                  <transition name="slide-text">
                    <div
                      v-if="!rail"
                      class="tw:flex tw:items-center tw:justify-between tw:gap-2 tw:w-full tw:min-w-0"
                    >
                      <span
                        class="tw:text-secondary-dark tw:dark:text-white! tw:group-hover:text-gray-900! tw:dark:group-hover:text-gray-100! tw:transition tw:duration-150 tw:text-[13px] tw:text-nowrap tw:truncate"
                      >
                        {{ subItem.title }}
                      </span>
                      <span
                        v-if="
                          subItem.id === 'registration-requests' &&
                          registrationRequestStore.pendingCount > 0
                        "
                        class="tw:px-1.5! tw:py-0.5! tw:rounded-full tw:bg-red-500 tw:text-white tw:text-[10px] tw:font-bold tw:leading-none tw:shrink-0"
                      >
                        {{
                          registrationRequestStore.pendingCount > 99
                            ? "99+"
                            : registrationRequestStore.pendingCount
                        }}
                      </span>
                    </div>
                  </transition>
                </div>
              </div>
            </div>
          </transition>
        </div>
      </div>
    </v-navigation-drawer>
  </div>
</template>

<script setup lang="ts">
import dashboardIcon from "~/components/icon/dashboard.vue";
import dateIcon from "../icon/date.vue";
import buildingIcon from "../icon/building.vue";
import alignRight from "../icon/alignRight.vue";
import checkShield from "../icon/checkShield.vue";
import usersIcon from "../icon/users.vue";
import layerIcon from "../icon/layer.vue";
import cupIcon from "../icon/cup.vue";
import chartIcon from "../icon/chart.vue";
import { useRegistrationRequestStore } from "~/store/registrationRequest";

const isDesktop = ref(false);
const drawer = ref(true);
const rail = ref(false);

// Collapse requested by pages (e.g. live scoresheet when recording is possible)
const collapseRequest = useState<number>("sidebar-collapse-request", () => 0);
watch(collapseRequest, () => {
  if (isDesktop.value) {
    rail.value = true;
  } else {
    drawer.value = false;
  }
});

const activeItem = ref<string | null>(null);
const openGroup = ref<string | null>(null);

const route = useRoute();
const router = useRouter();

// ─── Permissions ──
const { hasPermission } = usePermission();
const registrationRequestStore = useRegistrationRequestStore();

interface SubItem {
  id: string;
  title: string;
  routeName: string;
  permission?: string;
}

interface MainItem {
  id: string;
  title: string;
  icon: Component;
  routeName?: string;
  subItems?: SubItem[] | null;
}
const menuItems = computed(() => {
  const items: MainItem[] = [
    {
      id: "dashboard",
      title: "داشبورد",
      icon: dashboardIcon,
      routeName: "index",
      subItems: null,
    },
    {
      id: "seasons",
      title: "مدیریت فصل ها",
      icon: dateIcon,
      routeName: "seasons",
      subItems: null,
    },
    {
      id: "age-categories",
      title: "مدیریت رده‌های سنی",
      icon: alignRight,
      routeName: "age-categories",
      subItems: null,
    },

    {
      id: "organizations",
      title: "مدیریت سازمان ها",
      icon: buildingIcon,
      routeName: "organizations",
      subItems: null,
    },
    {
      id: "teams",
      title: "مدیریت تیم‌ها",
      icon: checkShield,
      routeName: "teams",
      subItems: null,
    },
    {
      id: "league-management",
      title: "مدیریت لیگ",
      icon: layerIcon,
      subItems: [
        { id: "league-series", title: "مدیریت لیگ‌ها", routeName: "league-series", permission: "league-series.view" },
        { id: "league-editions", title: "مدیریت دوره‌های لیگ", routeName: "leagues", permission: "leagues.view" },
        { id: "registration-requests", title: "درخواست‌های ثبت‌نام", routeName: "registration-requests", permission: "league-registrations.view" },
      ],
    },
    {
      id: "competition",
      title: "مدیریت مسابقات",
      icon: cupIcon,
      routeName: "competition",
      subItems: null,
    },
    {
      id: "reports",
      title: "گزارشات",
      icon: chartIcon,
      subItems: [
        { id: "reports-players", title: "گزارش بازیکنان", routeName: "reports-players", permission: "reports.view" },
        { id: "reports-teams", title: "گزارش تیم‌ها", routeName: "reports-teams", permission: "reports.view" },
        { id: "reports-competitions", title: "مسابقات و لیگ‌ها", routeName: "reports-competitions", permission: "reports.view" },
        { id: "reports-organizations", title: "گزارش سازمان‌ها", routeName: "reports-organizations", permission: "reports.view" },
        { id: "reports-audit", title: "ممیزی و کنترل کیفیت", routeName: "reports-audit", permission: "reports.audit.view" },
      ],
    },
    {
      id: "users",
      title: "مدیریت کاربران",
      icon: usersIcon,
      routeName: "users",
      subItems: null,
    },
  ];

  return items.flatMap((item) => {
    if (item.id === "league-management" || item.id === "reports") {
      const subItems = item.subItems?.filter(
        (sub) => sub.permission && hasPermission(sub.permission),
      );
      return subItems?.length ? [{ ...item, subItems }] : [];
    }
    if (item.id === "users") return hasPermission("users.view") ? [item] : [];
    if (item.id === "organizations") return hasPermission("organizations.view") ? [item] : [];
    if (item.id === "seasons") return hasPermission("seasons.view") ? [item] : [];
    if (item.id === "age-categories")
      return hasPermission("age-categories.view") ? [item] : [];
    if (item.id === "teams") return hasPermission("teams.view") ? [item] : [];
    if (item.id === "competition") return hasPermission("competition.view") ? [item] : [];
    return [item];
  });
});

function updateIsDesktop() {
  isDesktop.value = window.innerWidth >= 1024;
  if (isDesktop.value) {
    drawer.value = true;
    rail.value = false;
  } else {
    drawer.value = false;
    rail.value = false;
  }
}

function handleSidebar() {
  if (isDesktop.value) {
    rail.value = !rail.value;
    console.log("rail:", rail.value);
  } else {
    drawer.value = !drawer.value;
    console.log("drawer:", drawer.value);
  }
}

function onMainItemClick(item: any) {
  if (!item.subItems) {
    activeItem.value = item.id;
    openGroup.value = null;

    router.push({ name: item.routeName });
    return;
  }

  openGroup.value = openGroup.value === item.id ? null : item.id;
}

function onSubItemClick(parent: MainItem, sub: SubItem) {
  activeItem.value = sub.id;
  openGroup.value = parent.id;

  router.push({ name: sub.routeName });
}

function isAnySubItemActive(item: any) {
  if (!item.subItems) return false;
  return item.subItems.some((sub: any) => sub.id === activeItem.value);
}

watch(
  () => route.name,
  () => {
    const currentName = String(route.name ?? "");
    for (const item of menuItems.value) {
      if (
        item.routeName &&
        (item.routeName === currentName ||
          (item.routeName !== "index" &&
            currentName.startsWith(`${item.routeName}-`)))
      ) {
        activeItem.value = item.id;
        openGroup.value = null;
      }

      if (item.subItems) {
        for (const sub of item.subItems) {
          if (
            sub.routeName &&
            (sub.routeName === currentName ||
              currentName.startsWith(`${sub.routeName}-`))
          ) {
            activeItem.value = sub.id;
            openGroup.value = item.id;
          }
        }
      }
    }
  },
  { immediate: true },
);

onMounted(() => {
  window.addEventListener("resize", updateIsDesktop);
  updateIsDesktop();
  if (hasPermission("league-registrations.view")) {
    registrationRequestStore.getSummary();
  }
});

onBeforeUnmount(() => {
  window.removeEventListener("resize", updateIsDesktop);
});
</script>

<style>
/* change vuetify components style */
.v-app-bar.v-toolbar {
  box-shadow: none !important;
}

.v-navigation-drawer--temporary.v-navigation-drawer--active {
  box-shadow: none !important;
}

.v-navigation-drawer--left,
.v-navigation-drawer--right {
  border: none !important;
}

/* tooltip text size */
.v-tooltip > .v-overlay__content {
  font-size: 12px !important;
  line-height: 1.6;
}

/* slide-text transition */
.slide-text-enter-active,
.slide-text-leave-active {
  transition:
    transform 0.3s ease,
    opacity 0.3s ease,
    color 0.2s;
}

.slide-text-enter-from {
  transform: translateX(-10px);
  opacity: 0;
}

.slide-text-enter-to {
  transform: translateX(0);
  opacity: 1;
}

.slide-text-leave-from {
  transform: translateX(0);
  opacity: 1;
}

.slide-text-leave-to {
  transform: translateX(-10px);
  opacity: 0;
}

.submenu-enter-active,
.submenu-leave-active {
  transition: all 0.4s ease;
}

.submenu-enter-from,
.submenu-leave-to {
  opacity: 0;
  transform: translateY(-8px);
  max-height: 0;
}

.submenu-enter-to,
.submenu-leave-from {
  opacity: 1;
  transform: translateY(0);
  max-height: 1000px;
  /* کافی برای همه subItemها */
}
</style>
