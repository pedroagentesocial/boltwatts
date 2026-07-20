import { useEffect, useRef, useState } from "react";
import type { Dictionary } from "../../i18n/config";
import type { HubServiceCategory } from "../../data/hub";

type Props = {
  dict: Dictionary;
  contactPath: string;
  privacyPath: string;
  termsPath: string;
  serviceCategories: HubServiceCategory[];
};

type FormValues = {
  fullName: string;
  email: string;
  phone: string;
  message: string;
  consent: boolean;
  honeypot: string;
};

const initialValues: FormValues = {
  fullName: "",
  email: "",
  phone: "",
  message: "",
  consent: false,
  honeypot: "",
};

type FormErrors = Partial<Record<keyof FormValues | "submit" | "rateLimit", string>>;
type PopupState = {
  isOpen: boolean;
  title: string;
  message: string;
  isError: boolean;
};

export default function ContactForm({
  dict,
  contactPath,
  privacyPath,
  termsPath,
  serviceCategories,
}: Props) {
  const [values, setValues] = useState<FormValues>(initialValues);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastSubmitAt, setLastSubmitAt] = useState(0);
  const [popup, setPopup] = useState<PopupState>({
    isOpen: false,
    title: "",
    message: "",
    isError: false,
  });
  const [routingContext, setRoutingContext] = useState<{ division: string; serviceCategory: string }>({
    division: "",
    serviceCategory: "",
  });
  const popupCloseRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!popup.isOpen) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const { body } = document;
    const previousOverflow = body.style.overflow;
    body.style.overflow = "hidden";
    popupCloseRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setPopup((prev) => ({ ...prev, isOpen: false }));
      } else if (event.key === "Tab") {
        event.preventDefault();
        popupCloseRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, [popup.isOpen]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const serviceParam = params.get("service") || params.get("serviceCategory");
    const divisionParam = params.get("division") || params.get("projectType") || "";
    const descriptionParam = params.get("description") || "";
    const matchedService = serviceParam ? serviceCategories.find((item) => item.id === serviceParam) : null;

    setValues((prev) => ({ ...prev, message: descriptionParam || prev.message }));
    setRoutingContext({
      division: matchedService?.division || divisionParam,
      serviceCategory: matchedService?.id || serviceParam || "",
    });
  }, [serviceCategories]);

  const getInputClass = (field: keyof FormValues) =>
    `mt-2 w-full rounded-xl border px-3 py-2.5 text-sm text-bw-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bw-primary/60 ${
      errors[field] ? "border-bw-secondary" : "border-bw-lightgray"
    } bg-white`;

  const setFieldValue = (field: keyof FormValues, value: string | boolean) => {
    setValues((prev) => ({
      ...prev,
      [field]: value as never,
    }));
    setErrors((prev) => ({ ...prev, [field]: undefined, submit: undefined, rateLimit: undefined }));
  };

  const formatPhoneInput = (rawValue: string) => {
    const digits = rawValue.replace(/\D/g, "").slice(0, 10);
    if (digits.length === 0) return "";
    if (digits.length <= 3) return `(${digits}`;
    if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  };

  const phoneDigits = values.phone.replace(/\D/g, "");

  const validate = () => {
    const nextErrors: FormErrors = {};
    if (!values.fullName.trim()) nextErrors.fullName = dict.contactPage.form.validation.requiredField;
    if (!values.phone.trim()) nextErrors.phone = dict.contactPage.form.validation.requiredField;
    if (values.phone && phoneDigits.length !== 10) {
      nextErrors.phone = dict.contactPage.form.validation.invalidPhone;
    }
    if (!values.email.trim()) nextErrors.email = dict.contactPage.form.validation.requiredField;
    if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
      nextErrors.email = dict.contactPage.form.validation.invalidEmail;
    }
    if (!values.consent) nextErrors.consent = dict.contactPage.form.validation.consentRequired;
    if (values.honeypot.trim()) nextErrors.honeypot = dict.contactPage.form.validation.honeypot;
    if (Date.now() - lastSubmitAt < 15000) nextErrors.rateLimit = dict.contactPage.form.validation.rateLimit;
    return nextErrors;
  };

  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim());
  const isPhoneValid = phoneDigits.length === 10;
  const missingRequirements: string[] = [];

  if (!values.fullName.trim()) missingRequirements.push(dict.contactPage.form.fields.fullName);
  if (!values.email.trim()) {
    missingRequirements.push(dict.contactPage.form.fields.email);
  } else if (!isEmailValid) {
    missingRequirements.push(dict.contactPage.form.validation.invalidEmail);
  }
  if (!values.phone.trim()) {
    missingRequirements.push(dict.contactPage.form.fields.phone);
  } else if (!isPhoneValid) {
    missingRequirements.push(dict.contactPage.form.validation.invalidPhone);
  }
  if (!values.consent) missingRequirements.push(dict.contactPage.form.requirements.consentLabel);

  const isFormReadyToSubmit =
    Boolean(values.fullName.trim()) &&
    Boolean(values.email.trim()) &&
    Boolean(values.phone.trim()) &&
    isEmailValid &&
    isPhoneValid &&
    values.consent &&
    !isSubmitting;

  const resetForm = () => {
    setValues(initialValues);
    setErrors({});
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const defaultWebhookUrl =
      "https://services.leadconnectorhq.com/hooks/s3YxbcZjp8BD1NDGotxK/webhook-trigger/93765362-14b2-4ecb-b777-d2f9a1f78965";
    const webhookUrl = String(import.meta.env.PUBLIC_GHL_WEBHOOK_URL ?? defaultWebhookUrl).trim();
    if (!webhookUrl) {
      setPopup({
        isOpen: true,
        title: dict.contactPage.form.popup.errorTitle,
        message: dict.contactPage.form.validation.webhookUnavailable,
        isError: true,
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        message: values.message.trim(),
        consent: true,
        consentText: dict.contactPage.form.legal.smsConsentText,
        privacyPolicyPath: privacyPath,
        termsPath,
        routingContext,
        source: "boltwatts-contact-form",
        pageUrl: window.location.href,
        submittedAt: new Date().toISOString(),
      };

      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const reason = (await response.text().catch(() => "")).trim();
        throw new Error(
          reason || dict.contactPage.form.validation.webhookStatus.replace("{{status}}", String(response.status))
        );
      }

      setLastSubmitAt(Date.now());
      setPopup({
        isOpen: true,
        title: dict.contactPage.form.popup.successTitle,
        message: dict.contactPage.form.popup.successMessage,
        isError: false,
      });
    } catch (error) {
      const reason = error instanceof Error && error.message ? error.message : dict.contactPage.form.validation.submitFailed;
      setPopup({
        isOpen: true,
        title: dict.contactPage.form.popup.errorTitle,
        message: `${dict.contactPage.form.popup.errorMessage} ${reason}`,
        isError: true,
      });
    } finally {
      setIsSubmitting(false);
      resetForm();
    }
  };

  return (
    <section className="py-12 border-t border-bw-lightgray sm:py-14" aria-labelledby="contact-form-title">
      <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-[#111827] via-[#1f2937] to-[#0f172a] p-4 shadow-[0_24px_60px_rgba(3,25,52,0.34)] sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-10 h-44 w-44 rounded-full bg-red-500/20 blur-3xl"></div>
        <div className="pointer-events-none absolute -bottom-16 left-2 h-52 w-52 rounded-full bg-blue-500/20 blur-3xl"></div>
        <div className="relative z-10 rounded-2xl border border-white/30 bg-white/95 p-5 shadow-[0_12px_32px_rgba(3,25,52,0.16)] sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="contact-form-title" className="text-2xl font-semibold text-bw-navy">
              {dict.contactPage.form.title}
            </h2>
            <a
              href={contactPath}
              data-quote-open="true"
              data-campaign="contact"
              className="inline-flex items-center rounded-full border border-bw-lightgray px-4 py-2 text-sm font-semibold text-bw-navy hover:bg-bw-lightblue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bw-primary/60"
            >
              {dict.contactPage.form.routeRequest}
            </a>
          </div>
        <p className="mt-2 text-sm text-bw-gray">{dict.contactPage.form.requiredNote}</p>

        <form className="mt-6 grid gap-4" onSubmit={handleSubmit} noValidate>
          <div>
            <label htmlFor="contact-full-name" className="text-sm font-semibold text-bw-navy">
              {dict.contactPage.form.fields.fullName}
            </label>
            <input
              id="contact-full-name"
              name="fullName"
              type="text"
              value={values.fullName}
              onChange={(event) => setFieldValue("fullName", event.target.value)}
              className={getInputClass("fullName")}
              placeholder={dict.contactPage.form.placeholders.fullName}
              aria-describedby={errors.fullName ? "contact-full-name-error" : undefined}
            />
            {errors.fullName ? <p id="contact-full-name-error" className="mt-1 text-xs text-bw-secondary">{errors.fullName}</p> : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="contact-email" className="text-sm font-semibold text-bw-navy">
                {dict.contactPage.form.fields.email}
              </label>
              <input
                id="contact-email"
                name="email"
                type="email"
                value={values.email}
                onChange={(event) => setFieldValue("email", event.target.value)}
                className={getInputClass("email")}
                placeholder={dict.contactPage.form.placeholders.email}
                aria-describedby={errors.email ? "contact-email-error" : undefined}
              />
              {errors.email ? <p id="contact-email-error" className="mt-1 text-xs text-bw-secondary">{errors.email}</p> : null}
            </div>
            <div>
              <label htmlFor="contact-phone" className="text-sm font-semibold text-bw-navy">
                {dict.contactPage.form.fields.phone}
              </label>
              <input
                id="contact-phone"
                name="phone"
                type="tel"
                value={values.phone}
                onChange={(event) => setFieldValue("phone", formatPhoneInput(event.target.value))}
                className={getInputClass("phone")}
                placeholder={dict.contactPage.form.placeholders.phone}
                aria-describedby={errors.phone ? "contact-phone-error" : undefined}
              />
              {errors.phone ? <p id="contact-phone-error" className="mt-1 text-xs text-bw-secondary">{errors.phone}</p> : null}
            </div>
          </div>

          <div>
            <label htmlFor="contact-message" className="text-sm font-semibold text-bw-navy">
              {dict.contactPage.form.fields.message}
            </label>
            <textarea
              id="contact-message"
              name="message"
              rows={5}
              value={values.message}
              onChange={(event) => setFieldValue("message", event.target.value)}
              className={getInputClass("message")}
              placeholder={dict.contactPage.form.placeholders.message}
            />
            {errors.message ? <p className="mt-1 text-xs text-bw-secondary">{errors.message}</p> : null}
          </div>

          <div className={`rounded-xl border p-3 ${errors.consent ? "border-bw-secondary bg-red-50" : "border-bw-lightgray bg-bw-lightblue/20"}`}>
            <label htmlFor="contact-consent" className="flex items-start gap-3 text-sm text-bw-gray">
              <input
                id="contact-consent"
                name="consent"
                type="checkbox"
                checked={values.consent}
                onChange={(event) => setFieldValue("consent", event.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-bw-lightgray text-bw-primary focus:ring-bw-primary"
              />
              <span>
                {dict.contactPage.form.legal.smsConsentText}
                {" "}
                {dict.contactPage.form.legal.linksPrefix}
                {" "}
                <a href={privacyPath} className="font-semibold text-bw-primary underline underline-offset-2 hover:text-bw-navy">
                  {dict.contactPage.form.legal.privacyLabel}
                </a>
                {" "}
                {dict.contactPage.form.legal.andLabel}
                {" "}
                <a href={termsPath} className="font-semibold text-bw-primary underline underline-offset-2 hover:text-bw-navy">
                  {dict.contactPage.form.legal.termsLabel}
                </a>
                .
              </span>
            </label>
            {errors.consent ? <p className="mt-2 text-xs text-bw-secondary">{errors.consent}</p> : null}
          </div>

          <div className="sr-only" aria-hidden="true">
            <label htmlFor="contact-company">{dict.contactPage.form.honeypotLabel}</label>
            <input
              id="contact-company"
              name="company"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={values.honeypot}
              onChange={(event) => setFieldValue("honeypot", event.target.value)}
            />
          </div>

          {errors.rateLimit ? <p className="text-sm text-bw-secondary">{errors.rateLimit}</p> : null}
          {!isFormReadyToSubmit ? (
            <p className="text-sm text-bw-gray">
              {dict.contactPage.form.requirements.prefix}
              {" "}
              {missingRequirements.join(", ")}.
            </p>
          ) : null}

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={!isFormReadyToSubmit}
              className="inline-flex items-center rounded-full bg-red-500 px-5 py-2.5 text-sm font-semibold text-white shadow transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
            >
              {isSubmitting ? dict.contactPage.form.sending : dict.contactPage.form.submit}
            </button>
            <button
              type="button"
              onClick={() => {
                resetForm();
              }}
              className="inline-flex items-center rounded-full border border-bw-lightgray px-5 py-2.5 text-sm font-semibold text-bw-navy hover:bg-bw-lightblue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bw-primary/60"
            >
              {dict.contactPage.form.clear}
            </button>
          </div>
        </form>

        {popup.isOpen ? (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-bw-navy/60 p-4">
            <div
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="contact-popup-title"
              aria-describedby="contact-popup-message"
              className="w-full max-w-md rounded-2xl border border-bw-lightgray bg-white p-5 shadow-xl"
            >
              <h3 id="contact-popup-title" className={`text-xl font-semibold ${popup.isError ? "text-bw-secondary" : "text-bw-navy"}`}>{popup.title}</h3>
              <p id="contact-popup-message" className="mt-2 text-sm text-bw-gray">{popup.message}</p>
              <div className="mt-4 flex justify-end">
                <button
                  ref={popupCloseRef}
                  type="button"
                  onClick={() => setPopup((prev) => ({ ...prev, isOpen: false }))}
                  className="inline-flex items-center rounded-full bg-red-500 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
                >
                  {dict.contactPage.form.popup.close}
                </button>
              </div>
            </div>
          </div>
        ) : null}
        </div>
      </div>
    </section>
  );
}
