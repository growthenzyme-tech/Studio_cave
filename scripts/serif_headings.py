from pathlib import Path

root = Path(r"C:\Users\Victus\OneDrive\Desktop\studio\Studio_cave\src\components")
old = 'text-[11px] font-semibold uppercase tracking-[0.26em] text-[#151717]'
new = 'font-[family-name:var(--font-playfair)] text-2xl sm:text-[1.75rem] md:text-3xl font-normal uppercase tracking-[0.06em] text-[#4a3728]'
files = [
    "AboutStudioCave.tsx",
    "Services.tsx",
    "FeaturedVideo.tsx",
    "Projects.tsx",
    "WhyChooseStudioCave.tsx",
    "FaqSection.tsx",
    "ContactSection.tsx",
    "OurProcess.tsx",
    "BlogListing.tsx",
]
for name in files:
    p = root / name
    t = p.read_text(encoding="utf-8")
    n = t.count(old)
    if n:
        p.write_text(t.replace(old, new), encoding="utf-8")
        print(f"{name}: {n}")
    else:
        print(f"{name}: NO MATCH")
