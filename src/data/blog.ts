export type BlogSectionImage = { src: string; alt: string; caption: string };

export function formatArticleDate(date: string) {
  const parsed = new Date(`${date}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return date;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(parsed);
}

export type BlogArticle = {
  slug: string;
  title: string;
  description: string;
  category: string;
  author: string;
  publishedAt: string;
  image: string;
  imageAlt: string;
  readTime: string;
  contentImages: { afterSection: number; src: string; alt: string; caption: string }[];
  keywords: string[];
  intro: string;
  closingParagraph?: string;
  sections: { heading: string; paragraphs: string[]; images?: BlogSectionImage[] }[];
};

export const BLOG_ARTICLES: BlogArticle[] = [
  {
    slug: "architecture-design-process-from-brief-to-blueprint",
    title: "From First Brief to Final Blueprint: A Better Architecture Design Process",
    description:
      "See how a thoughtful architecture design process turns your brief, site and budget into a practical, distinctive home or commercial space.",
    category: "Architecture & Planning",
    author: "Studio Cave Editorial Team",
    publishedAt: "2026-11-24",
    image: "/images/about-architecture-4k.webp",
    imageAlt: "Contemporary residential architecture with clean lines and considered materials",
    readTime: "6 min read",
    contentImages: [
      { afterSection: 0, src: "/images/services/arch-concept.webp", alt: "Early architectural concept development for a residential project", caption: "A clear concept translates the project brief into a direction the client and design team can evaluate." },
      { afterSection: 1, src: "/images/services/arch-planning.webp", alt: "Architectural planning drawing prepared before construction", caption: "Coordinated plans help resolve layout and technical decisions before work begins on site." },
    ],
    keywords: ["architectural design", "architecture planning", "residential architecture"],
    intro:
      "A successful building begins long before the first drawing. The strongest architecture responds to the way you live, the character of the site and the realities of construction. A clear design process brings those decisions together early, so the finished space feels considered and works in everyday life.",
    sections: [
      { heading: "Start with the brief and the site", paragraphs: [
        "The first conversations establish priorities: how many people will use the space, what needs to happen in each room, which views matter, and what the project can realistically spend. A site visit adds its own brief. Sunlight, access, levels, neighbouring buildings and local conditions all shape the right response.",
        "When an architect understands these constraints at the outset, the concept can solve real problems instead of simply looking good in a presentation. Clear priorities also help the team make confident choices when trade-offs arise."
      ] },
      { heading: "Develop a concept you can test", paragraphs: [
        "Early plans and 3D views let you compare layout options before they become expensive changes on site. The design team tests circulation, room proportions, daylight and material direction against your brief, then refines the strongest concept with your feedback.",
        "This stage is where residential architecture becomes personal. A custom home should reflect its owners while remaining comfortable, durable and straightforward to maintain."
      ] },
      { heading: "Coordinate drawings before construction", paragraphs: [
        "Once the concept is approved, detailed architectural and engineering drawings give contractors the information they need. Coordinating structure, services, finishes and joinery before work begins reduces clashes, protects the budget and makes construction planning more reliable.",
        "At Studio Cave, architecture, interior design and project execution are planned as connected parts of one process. That continuity helps carry the original intent from the first brief through to handover."
      ] }
    ]
  },
  {
    slug: "interior-design-space-planning-that-works-every-day",
    title: "Interior Design That Works Every Day: The Value of Space Planning",
    description:
      "Discover how interior space planning improves movement, storage, daylight and comfort before materials and furniture are selected.",
    category: "Interior Design",
    author: "Studio Cave Editorial Team",
    publishedAt: "2026-11-17",
    image: "/images/service/space planning.jpg",
    imageAlt: "Interior space planning for a calm and functional contemporary room",
    readTime: "5 min read",
    contentImages: [
      { afterSection: 0, src: "/images/services/space-planning-4k.webp", alt: "Space planning for a functional contemporary interior", caption: "A considered room layout makes circulation, furniture and everyday routines work together." },
      { afterSection: 1, src: "/images/services/residential-interior-4k.webp", alt: "Residential interior design with balanced light and materials", caption: "Daylight and material choices become easier to coordinate once the plan is resolved." },
    ],
    keywords: ["interior design", "space planning", "residential interior design"],
    intro:
      "Beautiful finishes matter, but the best interior design starts with how a room feels to move through. Space planning gives every activity, route and piece of furniture a place before the palette is chosen.",
    sections: [
      { heading: "Map the way you use each room", paragraphs: [
        "A good plan begins with routines. Where do you arrive home? How does the family share the kitchen? Does a guest room also need to work as an office? Answering these questions reveals which spaces should connect, where privacy matters and what storage needs to be built in.",
        "This functional foundation is just as valuable for an apartment renovation as it is for a new house. It can help a compact footprint feel generous without adding a single square metre."
      ] },
      { heading: "Make circulation and light part of the design", paragraphs: [
        "Clear routes reduce friction in daily life. Furniture should support conversation and activity while leaving comfortable paths between doors and shared spaces. Window positions, screens and reflective surfaces can then be considered to bring daylight deeper into the plan.",
        "Thoughtful interior space planning connects these practical decisions with proportion, texture and colour, creating rooms that feel cohesive rather than crowded."
      ] },
      { heading: "Coordinate the details before installation", paragraphs: [
        "Once the layout works, the designer can coordinate lighting, electrical points, cabinetry and finish transitions. Making these decisions together reduces last-minute site changes and helps the finished interior match the design intent.",
        "Studio Cave develops interiors alongside architecture and construction, helping clients move from a clear plan to a well-resolved finished space."
      ] }
    ]
  },
  {
    slug: "construction-planning-how-to-protect-your-project-budget",
    title: "Construction Planning: Practical Ways to Protect Your Project Budget",
    description:
      "Learn how construction planning, clear drawings and early coordination can reduce rework and keep a building project on track.",
    category: "Construction & Project Management",
    author: "Studio Cave Editorial Team",
    publishedAt: "2026-11-10",
    image: "/images/service/construction.jpg",
    imageAlt: "Residential construction work being carefully coordinated on site",
    readTime: "7 min read",
    contentImages: [
      { afterSection: 0, src: "/images/services/construction-planning-4k.webp", alt: "Construction plans and project information coordinated before site work", caption: "Clear construction information gives contractors a shared basis for pricing and delivery." },
      { afterSection: 1, src: "/images/services/project-coordination-4k.webp", alt: "Project team coordinating construction activities", caption: "Early coordination helps the project team resolve conflicts before they create rework." },
    ],
    keywords: ["construction planning", "project management", "building construction"],
    intro:
      "A realistic construction budget is built through decisions, not guesswork. Early planning helps identify what the project includes, what materials cost, and how the work should be sequenced before those choices reach the site.",
    sections: [
      { heading: "Define scope before requesting prices", paragraphs: [
        "Contractor estimates are only useful when they are based on a shared scope. Coordinated drawings, material specifications and a clear schedule of work make it easier to compare bids and spot exclusions before construction begins.",
        "When design information is incomplete, allowances and assumptions can hide the true cost of a project. Resolving major decisions early gives owners a more dependable view of investment."
      ] },
      { heading: "Sequence work and coordinate the team", paragraphs: [
        "Construction planning sets the order for procurement, site preparation, structure, services and finishes. It also clarifies which decisions must be made before the next trade can proceed. This reduces avoidable waiting and helps materials arrive when they are needed.",
        "Regular coordination between architects, engineers, contractors and suppliers helps catch clashes early. Small issues are usually simpler to resolve on a drawing than after finishes have been installed."
      ] },
      { heading: "Track changes and quality as work progresses", paragraphs: [
        "A project manager can maintain a record of approvals, variations, progress and quality checks. This gives clients a clear picture of decisions that affect time or cost, while giving the site team a consistent reference.",
        "Studio Cave brings design coordination and site execution together so each stage can be reviewed against the agreed scope, quality and project goals."
      ] }
    ]
  },
  {
    slug: "turnkey-construction-what-is-included",
    title: "Turnkey Construction Explained: What Should Be Included?",
    description:
      "Understand what turnkey construction covers, from design and procurement through site execution, quality checks and final handover.",
    category: "Turnkey Solutions",
    author: "Studio Cave Editorial Team",
    publishedAt: "2026-11-03",
    image: "/images/service/turnkey.png",
    imageAlt: "Turnkey building project moving from construction toward a completed residence",
    readTime: "6 min read",
    contentImages: [
      { afterSection: 0, src: "/images/services/turnkey-design-planning-4k.webp", alt: "Design planning for a coordinated turnkey project", caption: "A complete scope connects the design decisions with the work required to deliver them." },
      { afterSection: 2, src: "/images/services/turnkey-handover-4k.webp", alt: "Completed turnkey project prepared for handover", caption: "A documented handover brings the delivery process to a clear close for the client." },
    ],
    keywords: ["turnkey construction", "turnkey solutions", "end-to-end project execution"],
    intro:
      "Turnkey construction gives a client one coordinated route from an approved idea to a space ready to use. The exact scope varies, so a clear agreement is essential: it should explain who is responsible for each decision, supply and stage of work.",
    sections: [
      { heading: "Design and documentation", paragraphs: [
        "A complete turnkey scope often begins with architectural layouts, interior design, engineering coordination and construction drawings. These documents establish the design intent and give the execution team a reliable basis for scheduling and pricing.",
        "Before work starts, confirm which approvals, consultant services and authority submissions are included. Clear boundaries help prevent misunderstandings later."
      ] },
      { heading: "Procurement and on-site execution", paragraphs: [
        "Material selection, samples, supplier coordination and delivery scheduling can all sit within turnkey project management. The agreement should identify quality standards, selected products and how substitutions will be approved.",
        "During execution, site supervision coordinates trades and monitors progress against the drawings. Regular updates make it easier for clients to understand what is complete and what decisions are coming next."
      ] },
      { heading: "Quality checks and handover", paragraphs: [
        "A considered handover includes a snag inspection, operating information for installed systems, relevant warranties and a clear close-out list. These steps help ensure the project is ready for occupation, rather than simply finished on site.",
        "Studio Cave offers integrated design, construction and turnkey delivery, with the scope shaped around each client's brief and project requirements."
      ] }
    ]
  },
  {
    slug: "residential-architecture-designing-for-climate-and-comfort",
    title: "Residential Architecture for Climate, Daylight and Everyday Comfort",
    description:
      "Explore how orientation, shading, ventilation and material choices shape comfortable, climate-aware residential architecture.",
    category: "Architecture & Planning",
    author: "Studio Cave Editorial Team",
    publishedAt: "2026-10-27",
    image: "/images/projects/nocturne-monolith-villa-4k.webp",
    imageAlt: "Modern villa designed with deep overhangs and carefully composed openings",
    readTime: "5 min read",
    contentImages: [
      { afterSection: 0, src: "/images/services/building-design-4k.webp", alt: "Residential building design shaped around the site", caption: "Site orientation can guide room placement, daylight and views from the earliest design stage." },
      { afterSection: 1, src: "/images/services/architecture.webp", alt: "Climate-aware residential architecture", caption: "Shading and ventilation work best when they are part of the architectural concept." },
    ],
    keywords: ["residential architecture", "modern house design", "climate responsive architecture"],
    intro:
      "A home responds to more than its floor plan. Sun, wind, rain, views and privacy all influence how comfortable a building feels throughout the year. Considering these conditions early can improve the experience of a house and guide more durable design choices.",
    sections: [
      { heading: "Orient rooms around light and use", paragraphs: [
        "The direction and size of openings influence daylight, glare and heat gain. Placing frequently used rooms to make the most of softer light, while shading exposed elevations, can support comfort without relying on mechanical systems alone.",
        "The best approach depends on the site and local climate. A careful site study helps the architect balance views, privacy and the daily patterns of the household."
      ] },
      { heading: "Use shade, ventilation and material wisely", paragraphs: [
        "Overhangs, screens, courtyards and thoughtfully placed windows can help manage sun and encourage air movement. Material choices also matter: they affect maintenance, thermal performance and how the building ages.",
        "These elements work best as part of one architectural idea, instead of being added as isolated features after the plan is fixed."
      ] },
      { heading: "Connect environmental decisions to construction", paragraphs: [
        "Details such as waterproofing, window installation and shading supports need to be documented clearly and built carefully. Coordinating design and construction helps preserve the intended performance once the project reaches site.",
        "Studio Cave considers site conditions, buildability and the way clients use their homes throughout the architecture and project execution process."
      ] }
    ]
  },
  {
    slug: "interior-material-selection-durable-finish-guide",
    title: "Choosing Interior Finishes: A Guide to Durable, Timeless Materials",
    description:
      "A practical guide to selecting interior materials that balance appearance, maintenance, performance and long-term value.",
    category: "Interior Design",
    author: "Studio Cave Editorial Team",
    publishedAt: "2026-10-20",
    image: "/images/service/tile.png",
    imageAlt: "Carefully selected surface materials for a contemporary interior design scheme",
    readTime: "5 min read",
    contentImages: [
      { afterSection: 0, src: "/images/services/material-furniture-4k.webp", alt: "Interior material and furniture selections for a residential project", caption: "Material samples should be reviewed in context, with the room's use and lighting in mind." },
      { afterSection: 1, src: "/images/services/interior-design.webp", alt: "Coordinated interior design palette and finishes", caption: "A restrained palette helps finishes, furniture and lighting feel connected throughout the home." },
    ],
    keywords: ["interior materials", "interior design finishes", "material selection"],
    intro:
      "Material selection shapes the mood of an interior, but it also affects cleaning, repair and long-term performance. Choosing finishes as a coordinated palette helps a home feel consistent while keeping practical needs in view.",
    sections: [
      { heading: "Match material to the room", paragraphs: [
        "A surface that works beautifully on a wall may not suit a busy kitchen floor. Consider moisture, sunlight, wear, cleaning products and how often a material will be touched. Sample finishes in the actual room where possible, because daylight and surrounding colours change how they appear.",
        "For high-use spaces, durability and repairability are just as important as the initial look."
      ] },
      { heading: "Build a balanced palette", paragraphs: [
        "A clear palette usually combines a few complementary materials rather than competing finishes everywhere. Repeating a timber tone or metal detail can connect rooms, while texture and contrast add character without visual clutter.",
        "A designer can coordinate flooring, cabinetry, counters, paint and lighting so the choices work together at full scale."
      ] },
      { heading: "Confirm samples and specifications", paragraphs: [
        "Before procurement, approve samples, dimensions, edges, grout, installation patterns and finish schedules. These details reduce ambiguity for suppliers and installers and make it easier to maintain consistency across the project.",
        "Studio Cave integrates interior design and execution so material choices are reviewed for both their appearance and their suitability on site."
      ] }
    ]
  }
];

export function getArticleBySlug(slug: string) {
  return BLOG_ARTICLES.find((article) => article.slug === slug);
}
