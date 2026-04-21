"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { useEffect, useState } from "react";

import { AuthShell } from "@/components/auth/auth-shell";
import { useToast } from "@/components/feedback/toast-provider";
import { Button } from "@/components/ui/button";
import { CITY_OPTIONS_BY_PROVINCE } from "@/features/auth/constants/register-options";
import {
  AccountInfoForm,
  AddressForm,
  BusinessInfoForm,
  OwnerDetailsForm,
} from "@/features/auth/components/register-step-sections";
import { RegisterStepper } from "@/features/auth/components/register-stepper";
import { useRegisterMutation } from "@/features/auth/hooks";
import { registerSchema, type RegisterFormValues } from "@/features/auth/schemas/auth-schemas";
import { APP_ROUTES } from "@/lib/constants/routes";
import { useToastError } from "@/hooks/use-toast-error";

const STEPS = [
  { title: "Account Info", description: "Set secure credentials for your admin account.", fields: ["email", "password", "confirmPassword"] as const },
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

  const province = useWatch({
    control: form.control,
    name: "province",
  });
  const cityOptions = province && province in CITY_OPTIONS_BY_PROVINCE ? CITY_OPTIONS_BY_PROVINCE[province] : [];

  useEffect(() => {
    const selectedCity = form.getValues("city");
    const availableCityOptions =
      province && province in CITY_OPTIONS_BY_PROVINCE ? CITY_OPTIONS_BY_PROVINCE[province] : [];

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

  async function onSubmit(values: RegisterFormValues) {
    try {
      console.log("Registration details", values);
      await mutation.mutateAsync({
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
      });
      pushToast({
        title: "Account created",
        description: "You can now sign in with your new credentials.",
        tone: "success",
      });
      router.replace(APP_ROUTES.login);
    } catch (error) {
      showError(error, "Unable to register");
    }
  }

  return (
    <AuthShell
      title="Create Admin Account"
      description="Register a secure console account for your operations team."
      footer={
        <p>
          Already have an account?{" "}
          <Link href={APP_ROUTES.login} className="font-semibold text-[var(--color-primary)]">
            Sign in
          </Link>
        </p>
      }
    >
      <form className="space-y-6" onSubmit={form.handleSubmit(onSubmit)}>
        <RegisterStepper steps={STEPS} currentStep={currentStep} onStepChange={setCurrentStep} />
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--color-primary)]">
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
    </AuthShell>
  );
}
