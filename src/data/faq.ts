export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "services-provided",
    question: "What services does Studio Cave provide?",
    answer:
      "Studio Cave offers end-to-end architecture, bespoke interior design, civil construction, and complete turnkey solutions — guiding every residence and commercial space from initial spatial concept to final handover.",
  },
  {
    id: "residential-commercial",
    question: "Do you undertake residential and commercial projects?",
    answer:
      "Yes. We design and execute private residences, villas, apartments, boutique offices, retail flagships, and hospitality interiors, tailoring materiality and structural planning to each site and brief.",
  },
  {
    id: "turnkey-included",
    question: "What is included in a turnkey project?",
    answer:
      "A Studio Cave turnkey engagement covers architectural and interior design, 3D visualisation, structural & MEP coordination, civil work, custom millwork, material procurement, lighting, site supervision, and move-in-ready styling.",
  },
  {
    id: "customise-design",
    question: "Can I customise my architectural or interior design?",
    answer:
      "Every Studio Cave project is custom-developed from scratch. Floor layouts, elevations, joinery profiles, finishes, stone selections, and lighting schemes are crafted around your functional needs, plot orientation, and aesthetic preference.",
  },
  {
    id: "start-project",
    question: "How do I start a project with Studio Cave?",
    answer:
      "Begin by sharing your site location, approximate area, and project goals through our Contact or WhatsApp inquiry. We schedule an initial consultation to review scope, timelines, and engagement models before moving into concept design.",
  },
  {
    id: "project-timeline",
    question: "How long does a typical project take?",
    answer:
      "Interior design and execution typically span 3 to 6 months depending on bespoke finishes and scale, while full architectural and turnkey villa projects usually take 9 to 16 months from concept drawings through handover.",
  },
];
