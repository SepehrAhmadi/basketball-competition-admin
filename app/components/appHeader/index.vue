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
        class="tw:flex tw:flex-col tw:justify-start tw:items-start tw:gap-1 tw:m-4.25! tw:mt-1! tw:pb-6!"
      >
        <div
          v-for="(section, sectionIndex) in menuSections"
          :key="section.id"
          class="tw:w-full tw:flex tw:flex-col section-group"
          :class="{ 'section-group--spaced': !rail && sectionIndex > 0 }"
        >
          <!-- static category header (only when expanded, non-collapsible) -->
          <transition name="category-header">
            <div v-if="section.title && !rail" class="category-header">
              <div class="category-header__inner">
                <div
                  class="tw:flex tw:items-center tw:gap-1.5 tw:px-2.5! tw:pb-2! tw:select-none"
                >
                  <component
                    v-if="section.icon"
                    :is="section.icon"
                    class="tw:text-[14px] tw:text-gray-400 tw:dark:text-gray-400 tw:shrink-0"
                  />
                  <span
                    class="tw:text-[11px] tw:font-semibold tw:tracking-tight tw:text-gray-500 tw:dark:text-gray-400 tw:text-nowrap"
                  >
                    {{ section.title }}
                  </span>
                  <span
                    class="tw:h-px tw:flex-1 tw:bg-gray-200/80 tw:dark:bg-white/10 tw:ms-1"
                  />
                </div>
              </div>
            </div>
          </transition>

          <div class="tw:w-full tw:flex tw:flex-col tw:gap-1">
            <div
              v-for="item in section.items"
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
              <div
                class="tw:flex tw:justify-start tw:items-center tw:gap-2 tw:flex-1 tw:min-w-0"
              >
                <component
                  :is="item.icon"
                  class="tw:text-[20px] tw:shrink-0 tw:text-secondary-dark tw:dark:text-white! tw:group-hover:text-gray-900! tw:dark:group-hover:text-gray-100! tw:transition tw:duration-150"
                />
                <transition name="slide-text">
                  <div
                    v-if="!rail"
                    class="tw:flex tw:items-center tw:justify-between tw:gap-2 tw:flex-1 tw:min-w-0"
                  >
                    <span
                      class="tw:text-secondary-dark tw:dark:text-white! tw:group-hover:text-gray-900! tw:dark:group-hover:text-gray-100! tw:transition tw:duration-150 tw:text-[13px] tw:text-nowrap tw:truncate"
                    >
                      {{ item.title }}
                    </span>
                    <span
                      v-if="showPendingBadge(item.id)"
                      class="tw:px-1.5! tw:py-0.5! tw:rounded-full tw:bg-red-500 tw:text-white tw:text-[10px] tw:font-bold tw:leading-none tw:shrink-0"
                    >
                      {{ pendingBadgeText }}
                    </span>
                  </div>
                </transition>
              </div>
              <div
                v-if="item.subItems && !rail"
                class="tw:flex tw:justify-center tw:items-center tw:shrink-0"
              >
                <icon-arrow-down
                  class="tw:text-[16px] tw:text-secondary-dark tw:dark:text-white! tw:group-hover:text-gray-900! tw:dark:group-hover:text-gray-100! tw:transition tw:duration-150"
                  :class="{ 'tw:rotate-180': openGroup === item.id }"
                />
              </div>

              <!-- pending dot when sidebar in rail mode -->
              <span
                v-if="rail && showPendingBadge(item.id)"
                class="tw:absolute tw:top-1.5 tw:left-2.5 tw:w-2 tw:h-2 tw:rounded-full tw:bg-red-500"
              />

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
                          v-if="showPendingBadge(subItem.id)"
                          class="tw:px-1.5! tw:py-0.5! tw:rounded-full tw:bg-red-500 tw:text-white tw:text-[10px] tw:font-bold tw:leading-none tw:shrink-0"
                        >
                          {{ pendingBadgeText }}
                        </span>
                      </div>
                    </transition>
                  </div>
                </div>
              </div>
            </transition>
            </div>
          </div>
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
import databaseIcon from "../icon/database.vue";
import boxIcon from "../icon/box.vue";
import listIcon from "../icon/list.vue";
import documentsIcon from "../icon/documents.vue";
import documentAddIcon from "../icon/documentAdd.vue";
import userCircleIcon from "../icon/userCircle.vue";
import rowChartIcon from "../icon/rowChart.vue";
import pieChartIcon from "../icon/pieChart.vue";
import documentIcon from "../icon/document.vue";
import fileCheckIcon from "../icon/fileCheck.vue";
import lockIcon from "../icon/lock.vue";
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
  permission?: string;
  subItems?: SubItem[] | null;
}

interface MenuSection {
  id: string;
  title?: string;
  icon?: Component;
  items: MainItem[];
}

const pendingBadgeText = computed(() =>
  registrationRequestStore.pendingCount > 99
    ? "99+"
    : String(registrationRequestStore.pendingCount),
);

function showPendingBadge(id: string) {
  return (
    id === "registration-requests" && registrationRequestStore.pendingCount > 0
  );
}

const menuSections = computed<MenuSection[]>(() => {
  const sections: MenuSection[] = [
    {
      id: "overview-section",
      items: [
        {
          id: "dashboard",
          title: "داشبورد",
          icon: dashboardIcon,
          routeName: "index",
          subItems: null,
        },
      ],
    },
    {
      id: "base-info-section",
      title: "اطلاعات پایه",
      icon: databaseIcon,
      items: [
        {
          id: "seasons",
          title: "مدیریت فصل‌ها",
          icon: dateIcon,
          routeName: "seasons",
          permission: "seasons.view",
          subItems: null,
        },
        {
          id: "age-categories",
          title: "مدیریت رده‌های سنی",
          icon: alignRight,
          routeName: "age-categories",
          permission: "age-categories.view",
          subItems: null,
        },
      ],
    },
    {
      id: "entities-section",
      title: "سازمان‌ها و تیم‌ها",
      icon: boxIcon,
      items: [
        {
          id: "organizations",
          title: "مدیریت سازمان‌ها",
          icon: buildingIcon,
          routeName: "organizations",
          permission: "organizations.view",
          subItems: null,
        },
        {
          id: "teams",
          title: "مدیریت تیم‌ها",
          icon: checkShield,
          routeName: "teams",
          permission: "teams.view",
          subItems: null,
        },
      ],
    },
    {
      id: "league-section",
      title: "مدیریت لیگ",
      icon: layerIcon,
      items: [
        {
          id: "league-series",
          title: "مدیریت لیگ‌ها",
          icon: listIcon,
          routeName: "league-series",
          permission: "league-series.view",
          subItems: null,
        },
        {
          id: "league-editions",
          title: "مدیریت دوره‌های لیگ",
          icon: documentsIcon,
          routeName: "leagues",
          permission: "leagues.view",
          subItems: null,
        },
        {
          id: "registration-requests",
          title: "درخواست‌های ثبت‌نام",
          icon: documentAddIcon,
          routeName: "registration-requests",
          permission: "league-registrations.view",
          subItems: null,
        },
      ],
    },
    {
      id: "competition-section",
      title: "مسابقات",
      icon: cupIcon,
      items: [
        {
          id: "competition",
          title: "مدیریت مسابقات",
          icon: cupIcon,
          routeName: "competition",
          permission: "competition.view",
          subItems: null,
        },
      ],
    },
    {
      id: "reports-section",
      title: "گزارشات",
      icon: chartIcon,
      items: [
        {
          id: "reports-players",
          title: "گزارش بازیکنان",
          icon: userCircleIcon,
          routeName: "reports-players",
          permission: "reports.view",
          subItems: null,
        },
        {
          id: "reports-teams",
          title: "گزارش تیم‌ها",
          icon: rowChartIcon,
          routeName: "reports-teams",
          permission: "reports.view",
          subItems: null,
        },
        {
          id: "reports-competitions",
          title: "مسابقات و لیگ‌ها",
          icon: pieChartIcon,
          routeName: "reports-competitions",
          permission: "reports.view",
          subItems: null,
        },
        {
          id: "reports-organizations",
          title: "گزارش سازمان‌ها",
          icon: documentIcon,
          routeName: "reports-organizations",
          permission: "reports.view",
          subItems: null,
        },
        {
          id: "reports-audit",
          title: "ممیزی و کنترل کیفیت",
          icon: fileCheckIcon,
          routeName: "reports-audit",
          permission: "reports.audit.view",
          subItems: null,
        },
      ],
    },
    {
      id: "access-section",
      title: "کاربران و دسترسی",
      icon: lockIcon,
      items: [
        {
          id: "users",
          title: "مدیریت کاربران",
          icon: usersIcon,
          routeName: "users",
          permission: "users.view",
          subItems: null,
        },
      ],
    },
  ];

  return sections
    .map((section) => {
      const items = section.items.flatMap((item) => {
        if (item.subItems?.length) {
          const subItems = item.subItems.filter(
            (sub) => !sub.permission || hasPermission(sub.permission),
          );
          return subItems.length ? [{ ...item, subItems }] : [];
        }
        if (item.permission && !hasPermission(item.permission)) {
          return [];
        }
        return [item];
      });
      return { ...section, items };
    })
    .filter((section) => section.items.length > 0);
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
  [() => route.name, menuSections],
  () => {
    const currentName = String(route.name ?? "");
    const allItems = menuSections.value.flatMap((section) => section.items);
    for (const item of allItems) {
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

/* section spacing & category header transitions */
.section-group {
  margin-top: 0;
  transition: margin-top 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

.section-group--spaced {
  margin-top: 12px;
}

.category-header {
  display: grid;
  grid-template-rows: 1fr;
}

.category-header__inner {
  overflow: hidden;
  min-height: 0;
}

.category-header-enter-active,
.category-header-leave-active {
  transition:
    grid-template-rows 0.2s cubic-bezier(0.4, 0, 0.2, 1),
    opacity 0.15s ease,
    transform 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.category-header-enter-from,
.category-header-leave-to {
  grid-template-rows: 0fr;
  opacity: 0;
  transform: translateY(-4px);
}

.category-header-enter-to,
.category-header-leave-from {
  grid-template-rows: 1fr;
  opacity: 1;
  transform: translateY(0);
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
