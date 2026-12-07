export const SERVICE_ENQUIRY_OPTIONS = [
  "Architecture",
  "Interior Design",
  "Project Construction",
  "Turnkey Solutions",
  "Architecture & Turnkey Delivery",
] as const;

export const STUDIO_CONTACT_INFO = {
  eyebrow: "Contact Us",
  headingLead: "Get ",
  headingAccent: "aligned!",
  formTitle: "Send an enquiry",
  introLead:
    "Share your site, spatial goals, and timeline with Studio Cave. Our architectural and turnkey execution ",
  introAccent: "team responds within one business day.",
  address: {
    label: "Office",
    lines: [
      "Studio Cave Design Atelier, Level 3",
      "Residency Road, Bengaluru 560025",
    ],
  },
  phone: {
    label: "Phone",
    display: "+91 80562 81456",
    href: "tel:+918056281456",
  },
  whatsapp: {
    number: "918056281456",
    consultationHref:
      "https://wa.me/918056281456?text=Hello%20Studio%20Cave%2C%20I%20would%20like%20to%20book%20a%20free%20consultation.",
  },
  email: {
    label: "Email",
    display: "hello@studiocave.in",
    href: "mailto:hello@studiocave.in",
  },
  business: {
    label: "Business Hours",
    hours: "Mon – Sat · 10:00 AM – 7:00 PM IST",
    scope: "Residential, Commercial & Turnkey Commissions",
  },
  image: {
    src: "/images/service/contactus.png",
    alt: "Modern limestone and warm cedar louver residence facade illuminated at dusk",
  },
} as const;
