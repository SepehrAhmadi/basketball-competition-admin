<template>
  <v-btn
    @click="handleClick"
    :size="size"
    variant="outlined"
    rounded="lg"
    class="tw:group tw:dark:border-gray-300! tw:dark:text-gray-300!"
    :class="size === 'small' ? 'tw:px-3!' : 'tw:px-4!'"
  >
    <div :class="size === 'small' ? 'tw:text-[11px]!' : 'tw:text-[12px]!'">
      بارگشت
    </div>
    <icon-arrow-left
      class="tw:ms-1! tw:group-hover:-translate-x-1.5 tw:transition tw:duration-200"
      :class="size === 'small' ? 'tw:text-[16px]!' : 'tw:text-[18px]!'"
    />
  </v-btn>
</template>

<script setup lang="ts">
const props = defineProps({
  color: {
    type: String,
    default: "white",
  },
  size: {
    type: String,
    default: undefined,
  },
});

const router = useRouter();
const handleClick = () => {
  router.go(-1);
};
</script>
