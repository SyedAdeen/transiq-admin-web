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
import { useRegisterMutation } from "@/features/auth/hooks";
import { registerSchema, type RegisterFormValues } from "@/features/auth/schemas/auth-schemas";
import type { RegisterPayload } from "@/features/auth/types";
import { APP_ROUTES } from "@/lib/constants/routes";
import { useToastError } from "@/hooks/use-toast-error";
import { useClearFieldErrorsOnChange } from "@/hooks/use-clear-field-errors-on-change";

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
  const mutation = useRegisterMutation();
  const [currentStep, setCurrentStep] = useState(0);
  const [otpCode, setOtpCode] = useState("");
  const [otpError, setOtpError] = useState("");
  const [isOtpStep, setIsOtpStep] = useState(false);
  const [pendingRegistration, setPendingRegistration] = useState<RegisterPayload | null>(null);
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

  async function goToNextStep() {
    const isValid = await form.trigger([...STEPS[currentStep].fields]);

    if (isValid) {
      setCurrentStep((step) => Math.min(step + 1, STEPS.length - 1));
    }
  }

  async function prepareOtpStep(values: RegisterFormValues) {
    setPendingRegistration(buildRegisterPayload(values));
    setOtpCode("");
    setOtpError("");
    setIsOtpStep(true);
  }

  async function completeRegistration() {
    if (!pendingRegistration) {
      setIsOtpStep(false);
      return;
    }

    if (otpCode.trim() !== "1947") {
      setOtpError("Invalid OTP.");
      return;
    }

    try {
      const result = await mutation.mutateAsync(pendingRegistration);
      const hasToken = Boolean(result.accessToken ?? result.access_token ?? result.token);

      if (hasToken) {
        pushToast({
          title: "Account created",
          description: "You can now sign in with your new credentials.",
          tone: "success",
        });
      } else {
        pushToast({
          title: "Signup submitted",
          description: result.message ?? "Your account is pending approval. You can sign in after approval.",
          tone: "info",
        });
      }
      router.replace(APP_ROUTES.login);
    } catch (error) {
      showError(error, "Unable to register");
    }
  }

  const shellTitle = isOtpStep ? "Verify OTP" : "Create User Account";
  const shellDescription = isOtpStep
    ? "Enter the OTP to confirm this registration before we create the account."
    : "Register a secure console account for your operations team.";
  const otpDigits = Array.from({ length: 4 }, (_, index) => otpCode[index] ?? "");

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
                  className="h-14 text-center text-xl font-semibold tracking-[0.2em]"
                />
              ))}
            </div>
          </FormField>

          <div className="flex flex-col gap-3 sm:flex-row sm:justify-between">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setIsOtpStep(false);
                setOtpError("");
              }}
              disabled={mutation.isPending}
              className="w-full sm:w-auto"
            >
              Back
            </Button>
            <Button type="submit" loading={mutation.isPending} className="w-full sm:w-auto">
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
              disabled={currentStep === 0 || mutation.isPending}
              className="w-full sm:w-auto"
            >
              Previous
            </Button>
            {currentStep < STEPS.length - 1 ? (
              <Button type="button" onClick={goToNextStep} className="w-full sm:w-auto">
                Next
              </Button>
            ) : (
              <Button type="submit" loading={mutation.isPending} className="w-full sm:w-auto">
                Create account
              </Button>
            )}
          </div>
        </form>
      )}
    </AuthShell>
  );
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
    fullName: values.fullName,
    cnic: values.cnic.replace(/\D/g, ""),
    phoneNumber: values.phoneNumber,
    province: values.province,
    city: values.city,
    address: values.address,
    role: "superadmin",
  };
}
