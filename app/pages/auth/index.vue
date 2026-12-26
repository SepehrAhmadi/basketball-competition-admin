<template>
  <v-container
    class="d-flex justify-center align-center"
    style="min-height: 100vh"
    dir="rtl"
  >
    <auth-ForgotPasswordForm
      v-if="mode === 'forgot-password'"
      @back="mode = 'password'"
    />

    <v-card v-else rounded="lg" class="shadow-xs!" max-width="420" width="100%">
      <v-card-item class="text-center mb-3 pt-4">
        <v-card-title class="font-weight-bold">خوش آمدید</v-card-title>
        <v-card-subtitle>
          {{
            mode === "password"
              ? "به پنل مدیریت وارد شوید"
              : otpStep === 1
                ? "ورود با کد یکبارمصرف پیامکی"
                : "کد تایید ارسال‌شده را وارد کنید"
          }}
        </v-card-subtitle>
      </v-card-item>

      <v-card-text class="tw:pb-0!">
        <!-- Default: Password login -->
        <v-form v-if="mode === 'password'" ref="formRef" @submit.prevent="submitPassword">
          <v-text-field
            v-model="identifier"
            variant="outlined"
            density="compact"
            :rules="[(v: string) => !!v || '']"
            class="tw:rounded-lg!"
            rounded="lg"
          >
            <template #label>
              <span class="tw:text-[12px]"> شماره موبایل یا ایمیل </span>
              <span class="tw:text-red-900 tw:dark:text-red-400 tw:text-[10px]">
                (الزامی)
              </span>
            </template>
          </v-text-field>
          <v-text-field
            v-model="password"
            variant="outlined"
            density="compact"
            :type="showPassword ? 'text' : 'password'"
            :append-inner-icon="showPassword ? 'mdi-eye-off' : 'mdi-eye'"
            @click:append-inner="showPassword = !showPassword"
            :rules="[(v: string) => !!v || '']"
            class="tw:rounded-lg!"
            rounded="lg"
            @keyup.enter="submitPassword"
          >
            <template #label>
              <span class="tw:text-[12px]"> رمز عبور </span>
              <span class="tw:text-red-900 tw:dark:text-red-400 tw:text-[10px]">
                (الزامی)
              </span>
            </template>
          </v-text-field>
          <div class="tw:flex tw:justify-end tw:mb-2!">
            <v-btn
              variant="text"
              size="x-small"
              class="tw:text-[11px]!"
              @click="mode = 'forgot-password'"
            >
              رمز عبور را فراموش کرده‌اید؟
            </v-btn>
          </div>
        </v-form>

        <!-- OTP login -->
        <v-form v-else ref="otpFormRef" @submit.prevent="onOtpSubmit">
          <template v-if="otpStep === 1">
            <v-text-field
              v-model="otpPhone"
              variant="outlined"
              density="compact"
              dir="ltr"
              placeholder="09121234567"
              :rules="[(v: string) => !!v?.trim() || 'شماره موبایل الزامی است']"
              class="tw:rounded-lg! tw:[&_input::placeholder]:text-gray-400/50! tw:dark:[&_input::placeholder]:text-gray-500/45! tw:[&_input::placeholder]:opacity-100!"
              rounded="lg"
              @keyup.enter="requestAdminOtp"
            >
              <template #label>
                <span class="tw:text-[12px]">شماره موبایل</span>
                <span class="tw:text-red-900 tw:dark:text-red-400 tw:text-[10px]">
                  (الزامی)
                </span>
              </template>
            </v-text-field>
          </template>

          <template v-else>
            <div
              class="tw:mb-3! tw:flex tw:items-center tw:justify-between tw:rounded-lg tw:border tw:border-gray-200 tw:dark:border-gray-700 tw:px-3! tw:py-2! tw:text-[12px]"
            >
              <span dir="ltr" class="tw:font-medium">{{ otpPhone }}</span>
              <v-btn
                variant="text"
                size="x-small"
                color="primary"
                @click="editOtpPhone"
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
                @finish="submitOtpLogin"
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
                @click="requestAdminOtp"
              >
                ارسال مجدد کد
              </v-btn>
            </div>
          </template>
        </v-form>
      </v-card-text>

      <v-card-actions class="flex-column px-4 pb-4 ga-2">
        <v-btn
          v-if="mode === 'password'"
          block
          :loading="authStore.loading"
          :disabled="authStore.loading"
          class="tw:bg-primary-dark! tw:dark:bg-secondary-dark! tw:text-white! tw:rounded-md!"
          @click="submitPassword"
        >
          <icon-login class="tw:text-[20px]" />
          <span class="tw:mr-1!">ورود</span>
        </v-btn>

        <v-btn
          v-else-if="otpStep === 1"
          block
          :loading="authStore.loading"
          :disabled="authStore.loading"
          class="tw:bg-primary-dark! tw:dark:bg-secondary-dark! tw:text-white! tw:rounded-md!"
          @click="requestAdminOtp"
        >
          دریافت کد تایید
        </v-btn>

        <v-btn
          v-else
          block
          :loading="authStore.loading"
          :disabled="authStore.loading"
          class="tw:bg-primary-dark! tw:dark:bg-secondary-dark! tw:text-white! tw:rounded-md!"
          @click="submitOtpLogin"
        >
          <icon-login class="tw:text-[20px]" />
          <span class="tw:mr-1!">ورود</span>
        </v-btn>

        <v-btn
          v-if="mode === 'password'"
          variant="outlined"
          block
          class="tw:rounded-md!"
          :disabled="authStore.loading"
          @click="switchMode('otp')"
        >
          <span class="tw:text-[12px]">ورود با کد یکبارمصرف (OTP)</span>
        </v-btn>

        <v-btn
          v-else
          variant="outlined"
          block
          class="tw:rounded-md!"
          :disabled="authStore.loading"
          @click="switchMode('password')"
        >
          <span class="tw:text-[12px]">ورود با رمز عبور</span>
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-container>
</template>

<script setup lang="ts">
import { useAuthStore } from "~/store/auth";
import { useHandlerStore } from "~/store/handler";
const authStore = useAuthStore();
const handlerStore = useHandlerStore();

definePageMeta({
  layout: "auth",
});

const { setPageTitle } = usePageTitle();
watchEffect(() => {
  setPageTitle("ورود");
});

const mode = ref<"password" | "otp" | "forgot-password">("password");
const otpStep = ref<1 | 2>(1);

const formRef = ref<any>(null);
const otpFormRef = ref<any>(null);

const identifier = ref<string>("");
const password = ref<string>("");
const showPassword = ref<boolean>(false);

const otpPhone = ref<string>("");
const otpCode = ref<string>("");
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

const switchMode = (nextMode: "password" | "otp") => {
  mode.value = nextMode;
  if (nextMode === "otp") {
    otpStep.value = 1;
    otpCode.value = "";
    stopCountdown();
    countdown.value = 0;
  }
};

const submitPassword = async () => {
  const { valid } = await formRef.value!.validate();
  if (!valid) return;

  authStore.adminLogin({
    identifier: identifier.value,
    password: password.value,
  });
};

const requestAdminOtp = async () => {
  if (otpStep.value === 1 && otpFormRef.value) {
    const { valid } = await otpFormRef.value.validate();
    if (!valid) return;
  }

  const res = await authStore.requestOtp({
    phone: otpPhone.value.trim(),
    purpose: "ADMIN_LOGIN",
  });
  if (res.ok) {
    otpStep.value = 2;
    otpCode.value = "";
    startCountdown(res.resendAvailableInSeconds);
  }
};

const editOtpPhone = () => {
  stopCountdown();
  countdown.value = 0;
  otpCode.value = "";
  otpStep.value = 1;
};

const submitOtpLogin = async () => {
  if (authStore.loading) return;
  const code = otpCode.value.trim();
  if (code.length < 6) {
    handlerStore.setError("کد تایید باید ۶ رقم عددی باشد");
    return;
  }

  authStore.adminLoginWithOtp({
    phone: otpPhone.value.trim(),
    code,
  });
};

const onOtpSubmit = () => {
  if (otpStep.value === 1) {
    void requestAdminOtp();
  } else {
    void submitOtpLogin();
  }
};
</script>
