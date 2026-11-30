export interface StudioStrength {
  index: string;
  title: string;
  description: string;
  thumbnail?: {
    src: string;
    alt: string;
  };
}

export const WHY_CHOOSE_CONTENT = {
  heading: "Why Choose Studio Cave",
  supportingStatementLead:
    "Every project is shaped with thoughtful design, precise planning, and a commitment ",
  supportingStatementAccent:
    "to creating spaces that feel distinctive, functional, and beautifully finished.",
  backdropImage: {
    src: "/images/services/residential-interior-4k.webp",
    alt: "Warm ivory architectural residence living space with floor-to-ceiling windows, stone floors, and cove ceiling illumination",
  },
} as const;

export const STUDIO_STRENGTHS: StudioStrength[] = [
  {
    index: "01",
    title: "Innovative Design Solutions",
    description:
      "Original architectural concepts balancing proportion, natural daylight, and contemporary materiality.",
    thumbnail: {
      src: "/images/services/arch-concept.webp",
      alt: "Handcrafted architectural timber scale model on a warm oak studio table",
    },
  },
  {
    index: "02",
    title: "Personalised Project Planning",
    description:
      "Tailored spatial strategies and custom schedules shaped around your lifestyle, site, and budget.",
    thumbnail: {
      src: "/images/services/space-planning-4k.webp",
      alt: "Contemporary residence exterior integrating landscape paths, timber soffits, and stone facade",
    },
  },
  {
    index: "03",
    title: "Attention to Detail",
    description:
      "Disciplined precision across joinery lines, lighting junctions, surface finishes, and tactile hardware.",
    thumbnail: {
      src: "/images/services/lighting-aesthetic-4k.webp",
      alt: "Precision fluted wood joinery, backlit shadow-gap cabinetry, and vein-matched marble backsplash detail",
    },
  },
  {
    index: "04",
    title: "Quality-Focused Execution",
    description:
      "Craftsmanship-led construction standards ensuring enduring structural integrity and refined finishes.",
    thumbnail: {
      src: "/images/services/material-furniture-4k.webp",
      alt: "Curated interior craftsmanship featuring fluted wood paneling, carved marble table, and warm architectural lighting",
    },
  },
  {
    index: "05",
    title: "End-to-End Project Management",
    description:
      "Seamless single-point coordination from early feasibility and approvals through turnkey handover.",
    thumbnail: {
      src: "/images/services/turnkey-handover-4k.webp",
      alt: "Completed turnkey interior foyer with custom walnut door millwork, brass inlay, and polished marble flooring",
    },
  },
];
