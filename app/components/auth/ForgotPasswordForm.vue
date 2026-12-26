<template>
  <v-card rounded="lg" class="shadow-xs!" max-width="420" width="100%">
    <v-card-item class="text-center mb-3 pt-4">
      <v-card-title class="font-weight-bold">بازیابی رمز عبور</v-card-title>
      <v-card-subtitle>
        {{
          step === 1
            ? "شماره موبایل حساب مدیریت خود را وارد کنید"
            : step === 2
              ? "کد تایید ارسال‌شده را وارد کنید"
              : "رمز عبور جدید خود را تعیین کنید"
        }}
      </v-card-subtitle>
    </v-card-item>

    <v-card-text class="tw:pb-0!">
      <!-- Step 1: Phone -->
      <v-form v-if="step === 1" ref="phoneFormRef" @submit.prevent="requestResetOtp">
        <v-text-field
          v-model="phone"
          variant="outlined"
          density="compact"
          dir="ltr"
          placeholder="09121234567"
          :rules="[(v: string) => !!v?.trim() || 'شماره موبایل الزامی است']"
          class="tw:rounded-lg! tw:[&_input::placeholder]:text-gray-400/50! tw:dark:[&_input::placeholder]:text-gray-500/45! tw:[&_input::placeholder]:opacity-100!"
          rounded="lg"
        >
          <template #label>
            <span class="tw:text-[12px]">شماره موبایل</span>
            <span class="tw:text-red-900 tw:dark:text-red-400 tw:text-[10px]">
              (الزامی)
            </span>
          </template>
        </v-text-field>
      </v-form>

      <!-- Step 2: Verify OTP -->
      <v-form v-else-if="step === 2" ref="otpFormRef" @submit.prevent="verifyResetOtp">
        <div
          class="tw:mb-3! tw:flex tw:items-center tw:justify-between tw:rounded-lg tw:border tw:border-gray-200 tw:dark:border-gray-700 tw:px-3! tw:py-2! tw:text-[12px]"
        >
          <span dir="ltr" class="tw:font-medium">{{ phone }}</span>
          <v-btn
            variant="text"
            size="x-small"
            color="primary"
            @click="editPhone"
          >
            تغییر شماره
          </v-btn>
        </div>

        <div dir="ltr" class="tw:my-2!">
          <v-otp-input
            v-model="otpCode"
            :length="6"
            type="number"
            variant="outlined"
            density="comfortable"
            rounded="lg"
            autofocus
            :disabled="authStore.loading"
            @finish="verifyResetOtp"
          />
        </div>

        <div class="tw:mb-2! tw:flex tw:items-center tw:justify-between tw:text-[12px] tw:text-gray-500">
          <span v-if="countdown > 0">
            ارسال مجدد کد تا
            <span dir="ltr" class="tw:font-mono tw:font-semibold">{{ formattedCountdown }}</span>
          </span>
          <v-btn
            v-else
            variant="text"
            size="x-small"
            color="primary"
            :disabled="authStore.loading"
            @click="requestResetOtp"
          >
            ارسال مجدد کد
          </v-btn>
        </div>
      </v-form>

      <!-- Step 3: New Password -->
      <v-form v-else ref="passwordFormRef" @submit.prevent="submitResetPassword">
        <v-text-field
          v-model="newPassword"
          variant="outlined"
          density="compact"
          :type="showNewPassword ? 'text' : 'password'"
          :append-inner-icon="showNewPassword ? 'mdi-eye-off' : 'mdi-eye'"
          @click:append-inner="showNewPassword = !showNewPassword"
          :rules="[
            (v: string) => !!v || 'رمز عبور جدید الزامی است',
            (v: string) => v.length >= 8 || 'رمز عبور باید حداقل ۸ کاراکتر باشد',
          ]"
          class="tw:rounded-lg!"
          rounded="lg"
        >
          <template #label>
            <span class="tw:text-[12px]">رمز عبور جدید</span>
            <span class="tw:text-red-900 tw:dark:text-red-400 tw:text-[10px]">
              (الزامی)
            </span>
          </template>
        </v-text-field>

        <v-text-field
          v-model="confirmPassword"
          variant="outlined"
          density="compact"
          :type="showConfirmPassword ? 'text' : 'password'"
          :append-inner-icon="showConfirmPassword ? 'mdi-eye-off' : 'mdi-eye'"
          @click:append-inner="showConfirmPassword = !showConfirmPassword"
          :rules="[
            (v: string) => !!v || 'تکرار رمز عبور الزامی است',
            (v: string) => v === newPassword || 'رمز عبور و تکرار آن مطابقت ندارند',
          ]"
          class="tw:rounded-lg!"
          rounded="lg"
        >
          <template #label>
            <span class="tw:text-[12px]">تکرار رمز عبور جدید</span>
            <span class="tw:text-red-900 tw:dark:text-red-400 tw:text-[10px]">
              (الزامی)
            </span>
          </template>
        </v-text-field>
      </v-form>
    </v-card-text>

    <v-card-actions class="flex-column px-4 pb-4 ga-2">
      <v-btn
        v-if="step === 1"
        block
        :loading="authStore.loading"
        :disabled="authStore.loading"
        class="tw:bg-primary-dark! tw:dark:bg-secondary-dark! tw:text-white! tw:rounded-md!"
        @click="requestResetOtp"
      >
        ارسال کد بازیابی
      </v-btn>

      <v-btn
        v-else-if="step === 2"
        block
        :loading="authStore.loading"
        :disabled="authStore.loading"
        class="tw:bg-primary-dark! tw:dark:bg-secondary-dark! tw:text-white! tw:rounded-md!"
        @click="verifyResetOtp"
      >
        تایید کد
      </v-btn>

      <v-btn
        v-else
        block
        :loading="authStore.loading"
        :disabled="authStore.loading"
        class="tw:bg-primary-dark! tw:dark:bg-secondary-dark! tw:text-white! tw:rounded-md!"
        @click="submitResetPassword"
      >
        ذخیره رمز عبور جدید
      </v-btn>

      <v-btn
        variant="text"
        size="small"
        :disabled="authStore.loading"
        @click="$emit('back')"
      >
        بازگشت به صفحه ورود
      </v-btn>
    </v-card-actions>
  </v-card>
</template>

<script setup lang="ts">
import { useAuthStore } from "~/store/auth";
import { useHandlerStore } from "~/store/handler";

const authStore = useAuthStore();
const handlerStore = useHandlerStore();
const emit = defineEmits<{ (e: "back"): void }>();

const step = ref<1 | 2 | 3>(1);
const phoneFormRef = ref<any>(null);
const otpFormRef = ref<any>(null);
const passwordFormRef = ref<any>(null);

const phone = ref("");
const otpCode = ref("");
const otpVerificationToken = ref("");
const newPassword = ref("");
const confirmPassword = ref("");
const showNewPassword = ref(false);
const showConfirmPassword = ref(false);

const countdown = ref(0);
let countdownTimer: ReturnType<typeof setInterval> | null = null;

const stopCountdown = () => {
  if (countdownTimer) {
    clearInterval(countdownTimer);
    countdownTimer = null;
  }
};

const startCountdown = (seconds: number) => {
  stopCountdown();
  countdown.value = Math.max(0, Math.floor(seconds));
  if (countdown.value <= 0) return;
  countdownTimer = setInterval(() => {
    if (countdown.value <= 1) {
      countdown.value = 0;
      stopCountdown();
      return;
    }
    countdown.value -= 1;
  }, 1000);
};

onBeforeUnmount(() => {
  stopCountdown();
});

const formattedCountdown = computed(() => {
  const mins = Math.floor(countdown.value / 60);
  const secs = countdown.value % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
});

const requestResetOtp = async () => {
  if (step.value === 1 && phoneFormRef.value) {
    const { valid } = await phoneFormRef.value.validate();
    if (!valid) return;
  }
  const res = await authStore.requestOtp({
    phone: phone.value.trim(),
    purpose: "RESET_PASSWORD",
  });
  if (res.ok) {
    step.value = 2;
    otpCode.value = "";
    startCountdown(res.resendAvailableInSeconds);
  }
};

const verifyResetOtp = async () => {
  if (authStore.loading) return;
  const code = otpCode.value.trim();
  if (code.length < 6) {
    handlerStore.setError("کد تایید باید ۶ رقم عددی باشد");
    return;
  }
  const res = await authStore.verifyOtp({
    phone: phone.value.trim(),
    purpose: "RESET_PASSWORD",
    code,
  });
  if (res.ok) {
    otpVerificationToken.value = res.otpVerificationToken;
    stopCountdown();
    countdown.value = 0;
    step.value = 3;
  }
};

const editPhone = () => {
  stopCountdown();
  countdown.value = 0;
  otpCode.value = "";
  otpVerificationToken.value = "";
  step.value = 1;
};

const submitResetPassword = async () => {
  if (passwordFormRef.value) {
    const { valid } = await passwordFormRef.value.validate();
    if (!valid) return;
  }
  const ok = await authStore.resetPassword({
    otpVerificationToken: otpVerificationToken.value,
    newPassword: newPassword.value,
  });
  if (ok) {
    emit("back");
  }
};
</script>
