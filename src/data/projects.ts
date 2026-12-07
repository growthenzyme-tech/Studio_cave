export interface ProjectPhoto {
  id: string;
  image: string;
  imageAlt: string;
}

export interface ProjectCategoryGroup {
  slug: string;
  number: string;
  title: string;
  photos: ProjectPhoto[];
}

/**
 * Portfolio grouped by Studio Cave service categories.
 * Photo paths are placeholders from existing public assets —
 * replace with final client project photography when available.
 */
export const PROJECT_CATEGORY_GROUPS: ProjectCategoryGroup[] = [
  {
    slug: "architecture",
    number: "01",
    title: "Architecture",
    photos: [
      {
        id: "arch-nocturne",
        image: "/images/projects/nocturne-monolith-villa-4k.webp",
        imageAlt:
          "Cantilevered modern villa illuminated at dusk beside a reflecting pool",
      },
      {
        id: "arch-main",
        image: "/images/services/architecture.webp",
        imageAlt:
          "Contemporary architectural residence with warm travertine stone and timber soffit",
      },
      {
        id: "arch-visualisation",
        image: "/images/services/arch-visualisation.webp",
        imageAlt:
          "Two-story cantilevered residence with twilight mirror glazing",
      },
      {
        id: "arch-planning",
        image: "/images/services/arch-planning.webp",
        imageAlt:
          "Multi-level travertine compound with cantilevered cedar roofs and pools",
      },
      {
        id: "arch-concept",
        image: "/images/services/arch-concept.webp",
        imageAlt:
          "Architectural scale massing model in pale basswood and travertine",
      },
      {
        id: "arch-building-design",
        image: "/images/services/building-design-4k.webp",
        imageAlt: "Building design study with warm material palette",
      },
    ],
  },
  {
    slug: "interior-design",
    number: "02",
    title: "Interior Design",
    photos: [
      {
        id: "interior-main",
        image: "/images/services/interior-design.webp",
        imageAlt:
          "Minimalist living salon with oak wall paneling and travertine table",
      },
      {
        id: "interior-residential",
        image: "/images/services/residential-interior-4k.webp",
        imageAlt: "Warm residential interior with floor-to-ceiling windows",
      },
      {
        id: "interior-space-opt",
        image: "/images/services/space-optimisation-4k.webp",
        imageAlt: "Optimised open-plan interior layout",
      },
      {
        id: "interior-material",
        image: "/images/services/material-furniture-4k.webp",
        imageAlt: "Material and furniture selection detail",
      },
      {
        id: "interior-lighting",
        image: "/images/services/lighting-aesthetic-4k.webp",
        imageAlt: "Aesthetic architectural lighting design",
      },
      {
        id: "interior-space-planning",
        image: "/images/services/space-planning-4k.webp",
        imageAlt: "Interior space planning perspective",
      },
    ],
  },
  {
    slug: "project-construction",
    number: "03",
    title: "Project Construction",
    photos: [
      {
        id: "construction-main",
        image: "/images/services/project-construction.webp",
        imageAlt: "Project construction site with structural framework",
      },
      {
        id: "construction-planning",
        image: "/images/services/construction-planning-4k.webp",
        imageAlt: "Construction planning and sequencing",
      },
      {
        id: "construction-commercial",
        image: "/images/services/commercial-construction-4k.webp",
        imageAlt: "Commercial construction project in progress",
      },
      {
        id: "construction-site",
        image: "/images/services/site-execution-wide-4k.webp",
        imageAlt: "Wide view of site execution",
      },
      {
        id: "construction-coordination",
        image: "/images/services/project-coordination-4k.webp",
        imageAlt: "On-site project coordination",
      },
      {
        id: "construction-quality",
        image: "/images/services/construction-quality-full-4k.webp",
        imageAlt: "Construction quality management and finish detail",
      },
    ],
  },
  {
    slug: "turnkey-solutions",
    number: "04",
    title: "Turnkey Solutions",
    photos: [
      {
        id: "turnkey-main",
        image: "/images/services/turnkey-solutions.webp",
        imageAlt: "Completed turnkey residence living pavilion and terrace",
      },
      {
        id: "turnkey-design",
        image: "/images/services/turnkey-design-planning-4k.webp",
        imageAlt: "Turnkey design and planning stage",
      },
      {
        id: "turnkey-procurement",
        image: "/images/services/turnkey-procur-4k.webp",
        imageAlt: "Material procurement for turnkey delivery",
      },
      {
        id: "turnkey-construction",
        image: "/images/services/turnkey-construction-execution-4k.webp",
        imageAlt: "Turnkey construction execution on site",
      },
      {
        id: "turnkey-interior",
        image: "/images/services/turnkey-interior-execution-4k.webp",
        imageAlt: "Turnkey interior execution and finishes",
      },
      {
        id: "turnkey-management",
        image: "/images/services/turnkey-project-management-4k.webp",
        imageAlt: "Turnkey project management coordination",
      },
      {
        id: "turnkey-handover",
        image: "/images/services/turnkey-handover-4k.webp",
        imageAlt: "Completed foyer ready for final handover",
      },
    ],
  },
];
