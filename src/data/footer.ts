export interface FooterLink {
  label: string;
  href: string;
  external?: boolean;
}

export const FOOTER_CONTENT = {
  brandName: "STUDIO CAVE",
  briefDescription:
    "Share your site, spatial goals, and timeline with Studio Cave. Our architectural and turnkey execution team responds within one business day.",
  newsletter: {
    heading: "Subscribe to our Newsletter!",
    placeholder: "Enter address",
    successMessage: "Thank you — your address is noted for Studio Cave updates.",
    invalidMessage: "Please enter a valid email address.",
  },
  copyright: "© 2026 Studio Cave",
} as const;

export const FOOTER_NAV_LINKS: FooterLink[] = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Services", href: "#services" },
  { label: "Projects", href: "/projects" },
  { label: "Blog", href: "/blog" },
  { label: "FAQ", href: "#faq" },
  { label: "Contact", href: "#contact" },
];

export const FOOTER_SERVICE_LINKS: FooterLink[] = [
  { label: "Architecture", href: "#service-architecture" },
  { label: "Interior Design", href: "#service-interior-design" },
  { label: "Project Construction", href: "#service-project-construction" },
  { label: "Turnkey Solutions", href: "#service-turnkey-solutions" },
];

export const FOOTER_SOCIAL_LINKS: FooterLink[] = [
  { label: "Facebook", href: "#contact" },
  { label: "Instagram", href: "#contact" },
  {
    label: "Youtube",
    href: "https://youtu.be/xkvjBSUiRIE",
    external: true,
  },
  { label: "Linkedin", href: "#contact" },
];

export const FOOTER_LEGAL_LINKS: FooterLink[] = [
  { label: "Privacy Policy", href: "#footer" },
  { label: "Terms & Conditions", href: "#footer" },
  { label: "Accessibility", href: "#footer" },
  { label: "Cookies", href: "#footer" },
];
