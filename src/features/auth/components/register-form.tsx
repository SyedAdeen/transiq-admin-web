"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { useEffect, useRef, useState } from "react";

import { AuthShell } from "@/components/auth/auth-shell";
import { FormField } from "@/components/forms/form-field";
import { useToast } from "@/components/feedback/toast-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  CITY_OPTIONS_BY_PROVINCE,
  type ProvinceValue,
} from "@/features/auth/constants/register-options";
import {
  AccountInfoForm,
  AddressForm,
  BusinessInfoForm,
  OwnerDetailsForm,
} from "@/features/auth/components/register-step-sections";
import { RegisterStepper } from "@/features/auth/components/register-stepper";
import {
  useResendRegistrationOtpMutation,
  useStartRegistrationMutation,
  useVerifyRegistrationOtpMutation,
} from "@/features/auth/hooks";
import { registerSchema, type RegisterFormValues } from "@/features/auth/schemas/auth-schemas";
import type { RegisterPayload } from "@/features/auth/types";
import { APP_ROUTES } from "@/lib/constants/routes";
import { useToastError } from "@/hooks/use-toast-error";
import { useClearFieldErrorsOnChange } from "@/hooks/use-clear-field-errors-on-change";
import { stripPakPhoneNumber } from "@/lib/utils/format";
import { getErrorMessage } from "@/lib/utils/errors";

const MAX_OTP_ATTEMPTS = 5;

const STEPS = [
  { title: "Account Info", description: "Set secure credentials for your user account.", fields: ["email", "password", "confirmPassword"] as const },
  { title: "Business Info", description: "Add the business registration details for your company.", fields: ["businessName", "ntn", "strn", "businessType"] as const },
  { title: "Owner Details", description: "Capture the owner information for verification and contact.", fields: ["fullName", "cnic", "phoneNumber"] as const },
  { title: "Address", description: "Choose your province and city, then provide the address.", fields: ["province", "city", "address"] as const },
] as const;

export function RegisterForm() {
  const router = useRouter();
  const { pushToast } = useToast();
  const showError = useToastError();
  const startRegistrationMutation = useStartRegistrationMutation();
  const verifyOtpMutation = useVerifyRegistrationOtpMutation();
  const resendOtpMutation = useResendRegistrationOtpMutation();
  const [currentStep, setCurrentStep] = useState(0);
  const [otpCode, setOtpCode] = useState("");
  const [otpError, setOtpError] = useState("");
  const [isOtpStep, setIsOtpStep] = useState(false);
  const [registrationId, setRegistrationId] = useState<string | null>(null);
  const [otpExpiresInSeconds, setOtpExpiresInSeconds] = useState(0);
  const [resendCooldownSeconds, setResendCooldownSeconds] = useState(0);
  const [failedOtpAttempts, setFailedOtpAttempts] = useState(0);
  const otpInputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: "",
      password: "",
      confirmPassword: "",
      businessName: "",
      ntn: "",
      strn: "",
      businessType: "",
      logo: "",
      fullName: "",
      cnic: "",
      phoneNumber: "",
      province: "",
      city: "",
      address: "",
    },
  });
  useClearFieldErrorsOnChange(form);

  const province = useWatch({
    control: form.control,
    name: "province",
  }) as ProvinceValue | "";
  const cityOptions = province ? CITY_OPTIONS_BY_PROVINCE[province] : [];

  useEffect(() => {
    const selectedCity = form.getValues("city");
    const availableCityOptions = province ? CITY_OPTIONS_BY_PROVINCE[province] : [];

    if (selectedCity && !availableCityOptions.some((option) => option.value === selectedCity)) {
      form.setValue("city", "", {
        shouldValidate: true,
        shouldDirty: true,
      });
    }
  }, [form, province]);

  useEffect(() => {
    if (!isOtpStep || otpExpiresInSeconds <= 0) {
      return;
    }

    const timer = window.setInterval(() => {
      setOtpExpiresInSeconds((seconds) => Math.max(seconds - 1, 0));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isOtpStep, otpExpiresInSeconds]);

  useEffect(() => {
    if (!isOtpStep || resendCooldownSeconds <= 0) {
      return;
    }

    const timer = window.setInterval(() => {
      setResendCooldownSeconds((seconds) => Math.max(seconds - 1, 0));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isOtpStep, resendCooldownSeconds]);

  async function goToNextStep() {
    const isValid = await form.trigger([...STEPS[currentStep].fields]);

    if (isValid) {
      setCurrentStep((step) => Math.min(step + 1, STEPS.length - 1));
    }
  }

  async function prepareOtpStep(values: RegisterFormValues) {
    try {
      const response = await startRegistrationMutation.mutateAsync(buildRegisterPayload(values));
      setRegistrationId(response.registrationId);
      setOtpExpiresInSeconds(response.expiresInSeconds);
      setResendCooldownSeconds(60);
      setFailedOtpAttempts(0);
      setOtpCode("");
      setOtpError("");
      setIsOtpStep(true);
      pushToast({
        title: "OTP sent",
        description: response.message,
        tone: "success",
      });
    } catch (error) {
      showError(error, "Unable to register");
    }
  }

  async function completeRegistration() {
    if (!registrationId) {
      setIsOtpStep(false);
      return;
    }

    if (otpExpiresInSeconds <= 0) {
      setOtpError("This OTP has expired. Please resend a new OTP.");
      return;
    }

    if (otpCode.trim().length !== 4) {
      setOtpError("Enter the 4-digit OTP.");
      return;
    }

    try {
      const result = await verifyOtpMutation.mutateAsync({
        registrationId,
        otp: otpCode.trim(),
      });
      pushToast({
        title: "Signup submitted",
        description:
          result.message ??
          "Your Super Admin account is pending manual approval. You can sign in after approval.",
        tone: "success",
      });
      router.replace(APP_ROUTES.login);
    } catch (error) {
      const nextFailedAttempts = failedOtpAttempts + 1;
      const attemptsRemaining = Math.max(MAX_OTP_ATTEMPTS - nextFailedAttempts, 0);

      setFailedOtpAttempts(nextFailedAttempts);
      setOtpCode("");

      if (nextFailedAttempts >= MAX_OTP_ATTEMPTS) {
        pushToast({
          title: "OTP verification failed",
          description: "Too many failed attempts. Please sign in or start registration again.",
          tone: "error",
        });
        router.replace(APP_ROUTES.login);
        return;
      }

      setOtpError(
        `${getErrorMessage(error, "Invalid OTP.")} Try again. ${attemptsRemaining} ${
          attemptsRemaining === 1 ? "attempt" : "attempts"
        } remaining.`,
      );
      otpInputRefs.current[0]?.focus();
    }
  }

  async function handleResendOtp() {
    if (!registrationId || resendCooldownSeconds > 0) {
      return;
    }

    try {
      const response = await resendOtpMutation.mutateAsync({ registrationId });
      setRegistrationId(response.registrationId);
      setOtpExpiresInSeconds(response.expiresInSeconds);
      setResendCooldownSeconds(60);
      setFailedOtpAttempts(0);
      setOtpCode("");
      setOtpError("");
      otpInputRefs.current[0]?.focus();
      pushToast({
        title: "OTP resent",
        description: response.message,
        tone: "success",
      });
    } catch (error) {
      showError(error, "Unable to resend OTP");
    }
  }

  const shellTitle = isOtpStep ? "Verify OTP" : "Create User Account";
  const shellDescription = isOtpStep
    ? "Enter the OTP to confirm this registration before we create the account."
    : "Register a secure console account for your operations team.";
  const otpDigits = Array.from({ length: 4 }, (_, index) => otpCode[index] ?? "");
  const isOtpExpired = isOtpStep && otpExpiresInSeconds <= 0;
  const isRegisterLoading = startRegistrationMutation.isPending;
  const isOtpLoading = verifyOtpMutation.isPending || resendOtpMutation.isPending;

  function handleOtpChange(index: number, value: string) {
    const digit = value.replace(/\D/g, "").slice(-1);
    const nextDigits = [...otpDigits];
    nextDigits[index] = digit;
    const nextOtp = nextDigits.join("");

    setOtpCode(nextOtp);
    if (otpError) {
      setOtpError("");
    }

    if (digit && index < otpInputRefs.current.length - 1) {
      otpInputRefs.current[index + 1]?.focus();
    }
  }

  function handleOtpKeyDown(index: number, event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Backspace" && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  }

  function handleOtpPaste(event: React.ClipboardEvent<HTMLInputElement>) {
    event.preventDefault();
    const pastedDigits = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, 4);

    if (!pastedDigits) {
      return;
    }

    setOtpCode(pastedDigits);
    if (otpError) {
      setOtpError("");
    }

    const focusIndex = Math.min(pastedDigits.length, 4) - 1;
    otpInputRefs.current[focusIndex]?.focus();
  }

  return (
    <AuthShell
      title={shellTitle}
      description={shellDescription}
      footer={
        <p>
          Already have an account?{" "}
          <Link href={APP_ROUTES.login} className="font-semibold text-[var(--color-primary)]">
            Sign in
          </Link>
        </p>
      }
    >
      {isOtpStep ? (
        <form
          className="space-y-6"
          onSubmit={(event) => {
            event.preventDefault();
            void completeRegistration();
          }}
        >
          <div className="space-y-1">
            <p className="mb-4 text-lg font-semibold uppercase tracking-[0.24em] text-[var(--color-primary)]">
              OTP Verification
            </p>
            <h3 className="text-xl font-semibold tracking-tight text-slate-950">Confirm registration</h3>
            <p className="text-sm leading-6 text-slate-600">
              Use the one-time password to continue with account creation.
            </p>
            <p className={isOtpExpired ? "text-sm font-medium text-rose-600" : "text-sm font-medium text-slate-600"}>
              {isOtpExpired ? "This OTP has expired." : `OTP expires in ${formatSeconds(otpExpiresInSeconds)}.`}
            </p>
          </div>

          <FormField label="OTP" htmlFor="otp-0" error={otpError}>
            <div className="grid grid-cols-4 gap-3">
              {otpDigits.map((digit, index) => (
                <Input
                  key={index}
                  id={`otp-${index}`}
                  ref={(element) => {
                    otpInputRefs.current[index] = element;
                  }}
                  value={digit}
                  onChange={(event) => handleOtpChange(index, event.target.value)}
                  onKeyDown={(event) => handleOtpKeyDown(index, event)}
                  onPaste={handleOtpPaste}
                  inputMode="numeric"
                  autoComplete={index === 0 ? "one-time-code" : "off"}
                  maxLength={1}
                  disabled={isOtpLoading || isOtpExpired}
                  className="h-14 text-center text-xl font-semibold tracking-[0.2em]"
                />
              ))}
            </div>
          </FormField>

          <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600">
            <span>
              {resendCooldownSeconds > 0
                ? `Resend available in ${formatSeconds(resendCooldownSeconds)}.`
                : "Did not receive the OTP?"}
            </span>
            <button
              type="button"
              onClick={handleResendOtp}
              disabled={isOtpLoading || resendCooldownSeconds > 0}
              className="font-semibold text-[var(--color-primary)] disabled:text-slate-400"
            >
              Resend OTP
            </button>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:justify-between">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setIsOtpStep(false);
                setOtpError("");
                setRegistrationId(null);
                setOtpExpiresInSeconds(0);
                setResendCooldownSeconds(0);
                setFailedOtpAttempts(0);
              }}
              disabled={isOtpLoading}
              className="w-full sm:w-auto"
            >
              Back
            </Button>
            <Button type="submit" loading={verifyOtpMutation.isPending} disabled={isOtpExpired} className="w-full sm:w-auto">
              Verify OTP
            </Button>
          </div>
        </form>
      ) : (
        <form className="space-y-6" onSubmit={form.handleSubmit(prepareOtpStep)}>
          <RegisterStepper steps={STEPS} currentStep={currentStep} onStepChange={setCurrentStep} />
          <div className="space-y-1">
            <p className="mb-4 text-lg font-semibold uppercase tracking-[0.24em] text-[var(--color-primary)]">
              Step {currentStep + 1} of {STEPS.length}
            </p>
            <h3 className="text-xl font-semibold tracking-tight text-slate-950">{STEPS[currentStep].title}</h3>
            <p className="text-sm leading-6 text-slate-600">{STEPS[currentStep].description}</p>
          </div>

          {currentStep === 0 ? <AccountInfoForm form={form} /> : null}
          {currentStep === 1 ? <BusinessInfoForm form={form} /> : null}
          {currentStep === 2 ? <OwnerDetailsForm form={form} /> : null}
          {currentStep === 3 ? <AddressForm form={form} cityOptions={cityOptions} /> : null}

          <div className="flex flex-col gap-3 sm:flex-row sm:justify-between">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setCurrentStep((step) => Math.max(step - 1, 0))}
              disabled={currentStep === 0 || isRegisterLoading}
              className="w-full sm:w-auto"
            >
              Previous
            </Button>
            {currentStep < STEPS.length - 1 ? (
              <Button type="button" onClick={goToNextStep} className="w-full sm:w-auto">
                Next
              </Button>
            ) : (
              <Button type="submit" loading={isRegisterLoading} className="w-full sm:w-auto">
                Create account
              </Button>
            )}
          </div>
        </form>
      )}
    </AuthShell>
  );
}

function formatSeconds(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  if (minutes <= 0) {
    return `${seconds}s`;
  }

  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

function buildRegisterPayload(values: RegisterFormValues): RegisterPayload {
  return {
    username: values.email,
    password: values.password,
    confirmPassword: values.confirmPassword,
    businessName: values.businessName,
    ntn: values.ntn,
    strn: values.strn,
    businessType: values.businessType,
    logo: values.logo?.trim() || undefined,
    fullName: values.fullName,
    cnic: values.cnic.replace(/\D/g, ""),
    phoneNumber: stripPakPhoneNumber(values.phoneNumber),
    province: values.province,
    city: values.city,
    address: values.address,
    role: "superadmin",
  };
}
