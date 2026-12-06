<template>
  <div dir="rtl" class="tw:flex tw:items-center tw:justify-center tw:py-16">
    <v-card class="tw:rounded-xl! tw:max-w-md tw:w-full">
      <v-card-text class="tw:flex tw:flex-col tw:items-center tw:text-center tw:gap-3 tw:py-10!">
        <icon-lock class="tw:text-[42px] tw:text-color-lighter" />
        <div class="tw:text-[18px] tw:font-bold">عدم دسترسی (۴۰۳)</div>
        <div class="tw:text-[13px] tw:text-color-lighter">
          شما دسترسی لازم برای مشاهده یا انجام این عملیات را ندارید.
        </div>
        <div class="tw:flex tw:items-center tw:gap-2 tw:mt-3">
          <v-btn
            variant="outlined"
            class="tw:rounded-md!"
            @click="router.back()"
          >
            بازگشت
          </v-btn>
          <v-btn
            class="tw:bg-secondary-dark! tw:text-white! tw:rounded-md!"
            @click="router.push('/')"
          >
            صفحه اصلی
          </v-btn>
        </div>
      </v-card-text>
    </v-card>
  </div>
</template>

<script setup lang="ts">
const router = useRouter();
const { setPageTitle } = usePageTitle();

onMounted(() => {
  setPageTitle("عدم دسترسی");
});
</script>
