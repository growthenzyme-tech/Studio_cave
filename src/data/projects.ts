export type ProjectCategory =
  | "Architecture"
  | "Interior Design"
  | "Terraced Estate"
  | "Turnkey Solutions";

export interface ProjectItem {
  id: string;
  number: string;
  name: string;
  category: ProjectCategory;
  shortDescription: string;
  image: string;
  imageAlt: string;
}

export const FEATURED_PROJECTS: ProjectItem[] = [
  {
    id: "monolith",
    number: "01",
    name: "Monolith",
    category: "Architecture",
    shortDescription:
      "Steel-framed cantilevered residence pairing board-formed travertine walls, warm cedar soffits, and twilight mirror glazing.",
    image: "/images/services/arch-visualisation.webp",
    imageAlt:
      "Two-story cantilevered modern residence illuminated warmly beside a reflecting pool at dusk",
  },
  {
    id: "sanctuary",
    number: "02",
    name: "Sanctuary",
    category: "Interior Design",
    shortDescription:
      "Minimalist daylight living space crafted with full-height oak millwork, curved boucle seating, and monolithic travertine.",
    image: "/images/services/interior-design.webp",
    imageAlt:
      "Minimalist living salon featuring tall oak wall paneling, carved travertine table, and black steel courtyard windows",
  },
  {
    id: "arroyo",
    number: "03",
    name: "Arroyo",
    category: "Terraced Estate",
    shortDescription:
      "Horizontal hillside estate stepping across limestone plazas, sunken fire courts, arid gardens, and twin lap basins.",
    image: "/images/services/arch-planning.webp",
    imageAlt:
      "Elevated architectural perspective of a multi-level travertine compound with cantilevered cedar roofs and twin pools",
  },
  {
    id: "pavilion",
    number: "04",
    name: "Pavilion",
    category: "Turnkey Solutions",
    shortDescription:
      "End-to-end indoor-outdoor residence opening through pocket glass walls onto shaded travertine terraces and olive groves.",
    image: "/images/services/turnkey-solutions.webp",
    imageAlt:
      "Completed residence living pavilion extending seamlessly onto a shaded travertine terrace and garden courtyard",
  },
];
