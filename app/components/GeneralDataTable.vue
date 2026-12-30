<script setup lang="ts">
import { computed } from "vue";

interface Props {
  headers: any[];
  items: any[];
  itemsLength: number;
  loading?: boolean;
  height?: string | number;
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  height: undefined,
});

const hasExplicitHeight = computed(() => props.height !== undefined);

const page = defineModel<number>("page", {
  default: 1,
});

const itemsPerPage = defineModel<number>("itemsPerPage", {
  default: 10,
});

const emit = defineEmits<{
  updateOptions: [
    options: {
      page: number;
      itemsPerPage: number;
    },
  ];
}>();

const onOptionsChange = (options: { page: number; itemsPerPage: number }) => {
  page.value = options.page;
  itemsPerPage.value = options.itemsPerPage;

  emit("updateOptions", options);
};
</script>

<template>
  <v-card
    class="general-data-table-card tw:rounded-xl!"
    :class="{ 'general-data-table-card--viewport': !hasExplicitHeight }"
  >
    <v-data-table-server
      v-model:page="page"
      v-model:items-per-page="itemsPerPage"
      :items-length="itemsLength"
      :items="items"
      :headers="headers"
      :loading="loading"
      :height="hasExplicitHeight ? props.height : undefined"
      fixed-header
      fixed-footer
      hide-default-footer
      class="general-data-table tw:bg-white! tw:dark:bg-primary-dark!"
      :class="{ 'general-data-table--viewport': !hasExplicitHeight }"
      @update:options="onOptionsChange"
    >

      <template #item="slotProps">
        <slot name="item" v-bind="slotProps" />
      </template>

      <template #no-data>
        <slot name="no-data">
          <div
            class="tw:h-full! tw:flex tw:justify-center tw:items-center tw:gap-2"
          >
            <icon-row-chart class="tw:text-color-lighter tw:text-[35px]" />

            <div class="tw:text-color-lighter tw:text-[14px]">
              اطلاعاتی یافت نشد
            </div>
          </div>
        </slot>
      </template>

      <template #bottom>
        <Pagination
          v-model:page="page"
          v-model:items-per-page="itemsPerPage"
          :items-length="itemsLength"
          @update-options="onOptionsChange"
        >
          <template #pagination-info="{ page: p, itemsPerPage: ipp, itemsLength: il }">
            <slot
              name="pagination-info"
              :page="p"
              :items-per-page="ipp"
              :items-length="il"
            />
          </template>
        </Pagination>
      </template>
    </v-data-table-server>
  </v-card>
</template>

<style>
/* Match card height (header + rows + pagination footer) to visible viewport below app bar */
.general-data-table-card--viewport {
  display: flex;
  flex-direction: column;
  height: calc(100dvh - var(--v-layout-top, 64px) - 32px);
  min-height: 320px;
  overflow: hidden;
}

.general-data-table--viewport {
  flex: 1 1 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.general-data-table--viewport > .v-table__wrapper {
  flex: 1 1 0;
  min-height: 0;
  overflow: auto;
}

/* Fix Chromium RTL bug: sticky on <thead> freezes horizontal scroll; apply sticky to <th> instead */
.general-data-table.v-table--fixed-header > .v-table__wrapper > table > thead {
  position: static !important;
}

.general-data-table.v-table--fixed-header > .v-table__wrapper > table > thead > tr > th {
  position: sticky !important;
  top: 0 !important;
  z-index: 2 !important;
  background-color: #ffffff !important;
}

.dark .general-data-table.v-table--fixed-header > .v-table__wrapper > table > thead > tr > th {
  background-color: var(--color-primary-dark) !important;
}

/* tiny scrollbar for data table */
.general-data-table .v-table__wrapper::-webkit-scrollbar {
  width: 4px;
  height: 4px;
}

.general-data-table .v-table__wrapper::-webkit-scrollbar-track {
  background: transparent;
}

.general-data-table .v-table__wrapper::-webkit-scrollbar-thumb {
  background-color: rgba(100, 116, 139, 0.5);
  border-radius: 9999px;
}

.general-data-table .v-table__wrapper::-webkit-scrollbar-thumb:hover {
  background-color: rgba(100, 116, 139, 0.8);
}

.general-data-table .v-table__wrapper::-webkit-scrollbar-corner {
  background: transparent;
}

/* firefox */
.general-data-table .v-table__wrapper {
  scrollbar-width: thin;
  scrollbar-color: rgba(100, 116, 139, 0.5) transparent;
}
</style>
