"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import { CheckCircle2, Clock, Mail, MapPin, Phone } from "lucide-react";
import {
  SERVICE_ENQUIRY_OPTIONS,
  STUDIO_CONTACT_INFO,
} from "@/data/contact";

interface EnquiryFormValues {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  service: string;
  requirements: string;
}

type FormErrors = Partial<
  Record<keyof EnquiryFormValues | "name", string>
>;

const INITIAL_VALUES: EnquiryFormValues = {
  firstName: "",
  lastName: "",
  phone: "",
  email: "",
  service: "",
  requirements: "",
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validateEnquiry(values: EnquiryFormValues): FormErrors {
  const errors: FormErrors = {};

  if (values.firstName.trim().length < 2) {
    errors.name = "Please enter your first and last name.";
  }

  const phoneDigits = values.phone.replace(/\D/g, "");
  if (phoneDigits.length < 7 || phoneDigits.length > 15) {
    errors.phone = "Please enter a valid 7 to 15 digit phone number.";
  }

  if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }

  if (!values.service) {
    errors.service = "Please select a required service.";
  }

  if (values.requirements.trim().length < 10) {
    errors.requirements =
      "Please share a few details about your project requirements.";
  }

  return errors;
}

/**
 * Studio Cave Contact section reproducing the reference split composition:
 * left-bleeding architectural image with top-left social icons overlapped
 * across its seam by the white enquiry card, paired with contact details right.
 */
export default function ContactSection() {
  const [values, setValues] = useState<EnquiryFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submittedEnquiry, setSubmittedEnquiry] = useState<{
    fullName: string;
    phone: string;
    email: string;
    service: string;
    requirements: string;
  } | null>(null);

  const handleFieldChange = (field: keyof EnquiryFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (field === "firstName" || field === "lastName") {
      if (errors.name) {
        setErrors((prev) => ({ ...prev, name: undefined }));
      }
    } else if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nextErrors = validateEnquiry(values);

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setSubmittedEnquiry(null);
      return;
    }

    const fullName = [values.firstName.trim(), values.lastName.trim()]
      .filter(Boolean)
      .join(" ");

    setErrors({});
    setSubmittedEnquiry({
      fullName,
      phone: values.phone.trim(),
      email: values.email.trim(),
      service: values.service,
      requirements: values.requirements.trim(),
    });
    setValues(INITIAL_VALUES);
  };

  const inputBaseClass = (hasError: boolean) =>
    `w-full rounded-none border px-3.5 py-2.5 text-sm text-[#171815] transition-colors placeholder:text-[#78858A]/75 focus:outline-none ${hasError
      ? "border-[#b43c2e] bg-[#fdf7f6] focus:border-[#b43c2e]"
      : "border-[#171815]/12 bg-[#f5f7f9] focus:border-[#171815]/45 focus:bg-white"
    }`;

  return (
    <section
      id="contact"
      aria-label="Contact Studio Cave"
      className="relative z-40 w-full scroll-mt-16 overflow-x-clip bg-[linear-gradient(180deg,#ffffff_0%,#f2f5f8_52%,#dbe4ee_100%)] font-sans text-[#171815] md:scroll-mt-20"
    >
      {/* Editorial Top Header: CONTACT US on left, Get aligned! on right */}
      <div className="w-full px-4 pb-8 pt-14 sm:px-8 sm:pb-10 sm:pt-20 md:px-12 md:pb-12 md:pt-24 lg:px-16 lg:pb-14 lg:pt-28">
        <div className="flex flex-col gap-3.5 border-b border-[#171815]/14 pb-6 sm:gap-5 sm:pb-8 md:flex-row md:items-end md:justify-between md:gap-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#151717] md:pb-1.5">
            {STUDIO_CONTACT_INFO.eyebrow}
          </p>

          <h2
            style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
            className="ml-auto max-w-2xl text-right text-[1.75rem] font-semibold leading-[1.05] tracking-[-0.04em] sm:text-4xl md:text-[3.35rem] md:leading-[56.28px] md:tracking-[-2.144px]"
          >
            <span className="text-[#171815]">
              {STUDIO_CONTACT_INFO.headingLead}
            </span>
            <span className="text-[#78858A]">
              {STUDIO_CONTACT_INFO.headingAccent}
            </span>
          </h2>
        </div>
      </div>

      {/* Main Split Composition: Left Details | Right Image Strip + Seam-Overlapping Card */}
      <div className="w-full">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-12 xl:gap-16">
          {/* LEFT: Studio Cave Business Contact Details */}
          <div className="order-2 px-4 pb-16 sm:px-8 md:px-12 lg:order-1 lg:col-span-5 lg:py-16 lg:pl-16 lg:pr-0">
            <p
              style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
              className="max-w-lg text-[1.25rem] font-medium leading-[32px]"
            >
              <span className="text-black">
                {STUDIO_CONTACT_INFO.introLead}
              </span>
              <span className="text-[#78858A]">
                {STUDIO_CONTACT_INFO.introAccent}
              </span>
            </p>

            <div className="mt-8 divide-y divide-[#171815]/10 border-t border-[#171815]/10">
              <div className="py-5">
                <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#78858A]">
                  <MapPin size={14} strokeWidth={1.7} aria-hidden="true" />
                  <span>{STUDIO_CONTACT_INFO.address.label}</span>
                </div>
                <p className="mt-2 text-base font-normal leading-[1.6] text-[#171815] sm:text-[17px]">
                  {STUDIO_CONTACT_INFO.address.lines.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </p>
              </div>

              <div className="py-5">
                <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#78858A]">
                  <Phone size={14} strokeWidth={1.7} aria-hidden="true" />
                  <span>{STUDIO_CONTACT_INFO.phone.label}</span>
                </div>
                <a
                  href={STUDIO_CONTACT_INFO.phone.href}
                  className="mt-2 inline-block text-base font-normal text-[#171815] transition-opacity hover:opacity-65 sm:text-[17px]"
                >
                  {STUDIO_CONTACT_INFO.phone.display}
                </a>
              </div>

              <div className="py-5">
                <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#78858A]">
                  <Mail size={14} strokeWidth={1.7} aria-hidden="true" />
                  <span>{STUDIO_CONTACT_INFO.email.label}</span>
                </div>
                <a
                  href={STUDIO_CONTACT_INFO.email.href}
                  className="mt-2 inline-block text-base font-normal text-[#171815] transition-opacity hover:opacity-65 sm:text-[17px]"
                >
                  {STUDIO_CONTACT_INFO.email.display}
                </a>
              </div>

              <div className="py-5">
                <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#78858A]">
                  <Clock size={14} strokeWidth={1.7} aria-hidden="true" />
                  <span>{STUDIO_CONTACT_INFO.business.label}</span>
                </div>
                <p className="mt-2 text-sm font-normal leading-[1.6] text-[#171815] sm:text-[15px]">
                  {STUDIO_CONTACT_INFO.business.hours}
                </p>
                <p className="mt-0.5 text-xs font-normal text-[#78858A] sm:text-[13px]">
                  {STUDIO_CONTACT_INFO.business.scope}
                </p>
              </div>

              {/* Follow Us Social Links */}
              <div className="pt-6">
                <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#78858A]">
                  Follow us
                </p>
                <div className="mt-3 flex items-center gap-4 text-[#171815]">
                  <a
                    href="#contact"
                    aria-label="Studio Cave on Instagram"
                    className="flex h-9 w-9 items-center justify-center border border-[#171815]/14 bg-white/75 transition-colors hover:border-[#171815] hover:bg-[#171815] hover:text-white"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4"
                      aria-hidden="true"
                    >
                      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                    </svg>
                  </a>
                  <a
                    href="https://youtu.be/xkvjBSUiRIE"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Studio Cave on YouTube"
                    className="flex h-9 w-9 items-center justify-center border border-[#171815]/14 bg-white/75 transition-colors hover:border-[#171815] hover:bg-[#171815] hover:text-white"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-[17px] w-[17px]"
                      aria-hidden="true"
                    >
                      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
                      <path d="m10 15 5-3-5-3v6z" />
                    </svg>
                  </a>
                  <a
                    href="#contact"
                    aria-label="Studio Cave on LinkedIn"
                    className="flex h-9 w-9 items-center justify-center border border-[#171815]/14 bg-white/75 transition-colors hover:border-[#171815] hover:bg-[#171815] hover:text-white"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4"
                      aria-hidden="true"
                    >
                      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                      <rect width="4" height="12" x="2" y="9" />
                      <circle cx="4" cy="4" r="2" />
                    </svg>
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Right-Edge Bleeding Image + Floating White Form Card straddling seam */}
          <div className="relative order-1 pb-10 pl-4 pr-4 pt-10 sm:pb-14 sm:pl-8 sm:pr-10 sm:pt-14 md:pl-12 md:pr-14 lg:order-2 lg:col-span-7 lg:py-20 lg:pl-0 lg:pr-20">
            {/* Tall background architectural image panel anchored along the right edge */}
            <div className="pointer-events-none absolute inset-y-0 right-0 w-full overflow-hidden bg-[#1f1e1c] sm:w-[70%] md:w-[68%]">
              <Image
                src={STUDIO_CONTACT_INFO.image.src}
                alt={STUDIO_CONTACT_INFO.image.alt}
                fill
                unoptimized
                sizes="(max-width: 1024px) 100vw, 48vw"
                className="object-cover object-center brightness-[0.86] contrast-[1.03]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/25"
              />
            </div>

            {/* Crisp White Floating Enquiry Form Card straddling the right edge of the photo */}
            <div className="relative z-10 w-full max-w-[540px] rounded-none bg-white p-6 shadow-[0_28px_72px_-22px_rgba(23,24,21,0.2)] sm:p-9 lg:p-11">
              <h3 className="text-2xl font-medium tracking-[-0.03em] text-[#171815] sm:text-[1.85rem]">
                {STUDIO_CONTACT_INFO.formTitle}
              </h3>

              {submittedEnquiry ? (
                <div
                  role="status"
                  className="mt-6 border border-[#171815]/12 bg-[#f6f5f2] p-5"
                >
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      size={20}
                      className="mt-0.5 shrink-0 text-[#171815]"
                    />
                    <div>
                      <p className="text-sm font-semibold text-[#171815]">
                        Enquiry validated for {submittedEnquiry.fullName}
                      </p>
                      <p className="mt-1.5 text-xs leading-[1.65] text-[#5c6569]">
                        Thank you for sharing your{" "}
                        <span className="font-medium text-[#171815]">
                          {submittedEnquiry.service}
                        </span>{" "}
                        requirements. Live delivery will be wired once the final
                        submission destination is confirmed.
                      </p>
                      <dl className="mt-4 space-y-1 border-t border-[#171815]/10 pt-3 text-xs text-[#5c6569]">
                        <div>
                          <dt className="inline font-medium text-[#171815]">
                            Phone:{" "}
                          </dt>
                          <dd className="inline">{submittedEnquiry.phone}</dd>
                        </div>
                        <div>
                          <dt className="inline font-medium text-[#171815]">
                            Email:{" "}
                          </dt>
                          <dd className="inline">{submittedEnquiry.email}</dd>
                        </div>
                      </dl>
                      <button
                        type="button"
                        onClick={() => setSubmittedEnquiry(null)}
                        className="mt-5 cursor-pointer border-b-[1.5px] border-[#171815] pb-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#171815] transition-opacity hover:opacity-65"
                      >
                        Send Another Message
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="mt-6 space-y-4"
                >
                  {/* Split First / Last Name matching reference */}
                  <div>
                    <p className="mb-1.5 block text-xs font-medium text-[#171815]">
                      Name <span className="text-[#78858A]">*</span>
                    </p>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <input
                          id="contact-first-name"
                          name="firstName"
                          type="text"
                          autoComplete="given-name"
                          aria-label="First name"
                          value={values.firstName}
                          onChange={(e) =>
                            handleFieldChange("firstName", e.target.value)
                          }
                          aria-invalid={Boolean(errors.name)}
                          className={inputBaseClass(Boolean(errors.name))}
                        />
                        <label
                          htmlFor="contact-first-name"
                          className="mt-1 block text-[11px] text-[#78858A]"
                        >
                          First
                        </label>
                      </div>

                      <div>
                        <input
                          id="contact-last-name"
                          name="lastName"
                          type="text"
                          autoComplete="family-name"
                          aria-label="Last name"
                          value={values.lastName}
                          onChange={(e) =>
                            handleFieldChange("lastName", e.target.value)
                          }
                          className={inputBaseClass(false)}
                        />
                        <label
                          htmlFor="contact-last-name"
                          className="mt-1 block text-[11px] text-[#78858A]"
                        >
                          Last
                        </label>
                      </div>
                    </div>
                    {errors.name && (
                      <p className="mt-1 text-[11.5px] text-[#b43c2e]">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  {/* Phone Number */}
                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="mb-1.5 block text-xs font-medium text-[#171815]"
                    >
                      Phone number <span className="text-[#78858A]">*</span>
                    </label>
                    <input
                      id="contact-phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      value={values.phone}
                      onChange={(e) =>
                        handleFieldChange("phone", e.target.value)
                      }
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={
                        errors.phone ? "contact-phone-error" : undefined
                      }
                      className={inputBaseClass(Boolean(errors.phone))}
                    />
                    {errors.phone && (
                      <p
                        id="contact-phone-error"
                        className="mt-1 text-[11.5px] text-[#b43c2e]"
                      >
                        {errors.phone}
                      </p>
                    )}
                  </div>

                  {/* Email */}
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="mb-1.5 block text-xs font-medium text-[#171815]"
                    >
                      Email address <span className="text-[#78858A]">*</span>
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={values.email}
                      onChange={(e) =>
                        handleFieldChange("email", e.target.value)
                      }
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={
                        errors.email ? "contact-email-error" : undefined
                      }
                      className={inputBaseClass(Boolean(errors.email))}
                    />
                    {errors.email && (
                      <p
                        id="contact-email-error"
                        className="mt-1 text-[11.5px] text-[#b43c2e]"
                      >
                        {errors.email}
                      </p>
                    )}
                  </div>

                  {/* Required Service */}
                  <div>
                    <label
                      htmlFor="contact-service"
                      className="mb-1.5 block text-xs font-medium text-[#171815]"
                    >
                      Required service <span className="text-[#78858A]">*</span>
                    </label>
                    <select
                      id="contact-service"
                      name="service"
                      value={values.service}
                      onChange={(e) =>
                        handleFieldChange("service", e.target.value)
                      }
                      aria-invalid={Boolean(errors.service)}
                      aria-describedby={
                        errors.service ? "contact-service-error" : undefined
                      }
                      className={inputBaseClass(Boolean(errors.service))}
                    >
                      <option value="">Select a service</option>
                      {SERVICE_ENQUIRY_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                    {errors.service && (
                      <p
                        id="contact-service-error"
                        className="mt-1 text-[11.5px] text-[#b43c2e]"
                      >
                        {errors.service}
                      </p>
                    )}
                  </div>

                  {/* Project Requirements */}
                  <div>
                    <label
                      htmlFor="contact-requirements"
                      className="mb-1.5 block text-xs font-medium text-[#171815]"
                    >
                      Project requirements{" "}
                      <span className="text-[#78858A]">*</span>
                    </label>
                    <textarea
                      id="contact-requirements"
                      name="requirements"
                      rows={4}
                      value={values.requirements}
                      onChange={(e) =>
                        handleFieldChange("requirements", e.target.value)
                      }
                      aria-invalid={Boolean(errors.requirements)}
                      aria-describedby={
                        errors.requirements
                          ? "contact-requirements-error"
                          : undefined
                      }
                      className={inputBaseClass(Boolean(errors.requirements))}
                    />
                    {errors.requirements && (
                      <p
                        id="contact-requirements-error"
                        className="mt-1 text-[11.5px] text-[#b43c2e]"
                      >
                        {errors.requirements}
                      </p>
                    )}
                  </div>

                  {/* Submit link-style button matching reference */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      className="cursor-pointer border-b-[1.5px] border-[#171815]/75 pb-1 text-[13px] font-medium tracking-[0.02em] text-[#171815] transition-all hover:border-[#171815] hover:opacity-70"
                    >
                      Submit Enquiry
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
