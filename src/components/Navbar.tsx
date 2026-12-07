"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";

type SectionTheme =
  | "hero-top"
  | "hero"
  | "about"
  | "services"
  | "featured-film"
  | "projects"
  | "why-choose"
  | "faq-dark"
  | "faq-light"
  | "contact"
  | "footer"
  | "blog-top"
  | "blog"
  | "blog-light"
  | "blog-dark";

const SECTION_NAV_STYLES: Record<
  SectionTheme,
  { header: string; drawer: string }
> = {
  "hero-top": {
    header: "border-b border-transparent bg-transparent",
    drawer: "bg-[#b6d0e6]/95",
  },
  hero: {
    header:
      "border-b border-[#171815]/10 bg-[#b6d0e6]/82 shadow-[0_10px_30px_-18px_rgba(23,24,21,0.22)] backdrop-blur-md",
    drawer: "bg-[#b6d0e6]/95",
  },
  about: {
    header:
      "border-b border-[#171815]/10 bg-white/90 shadow-[0_10px_30px_-18px_rgba(23,24,21,0.18)] backdrop-blur-md",
    drawer: "bg-white/95",
  },
  services: {
    header:
      "border-b border-white/12 bg-black/90 shadow-[0_10px_30px_-18px_rgba(0,0,0,0.65)] backdrop-blur-md",
    drawer: "bg-black/95",
  },
  "featured-film": {
    header:
      "border-b border-[#171815]/10 bg-white/90 shadow-[0_10px_30px_-18px_rgba(23,24,21,0.18)] backdrop-blur-md",
    drawer: "bg-white/95",
  },
  projects: {
    header:
      "border-b border-[#171815]/10 bg-white/90 shadow-[0_10px_30px_-18px_rgba(23,24,21,0.18)] backdrop-blur-md",
    drawer: "bg-white/95",
  },
  "why-choose": {
    header:
      "border-b border-[#171815]/10 bg-[#f6f4ef]/90 shadow-[0_10px_30px_-18px_rgba(23,24,21,0.16)] backdrop-blur-md",
    drawer: "bg-[#f6f4ef]/95",
  },
  "faq-dark": {
    header:
      "border-b border-white/12 bg-[#1f1e1c]/92 shadow-[0_10px_30px_-18px_rgba(0,0,0,0.6)] backdrop-blur-md",
    drawer: "bg-[#1f1e1c]/95",
  },
  "faq-light": {
    header:
      "border-b border-[#171815]/10 bg-[#f8f5f0]/92 shadow-[0_10px_30px_-18px_rgba(23,24,21,0.16)] backdrop-blur-md",
    drawer: "bg-[#f8f5f0]/95",
  },
  contact: {
    header:
      "border-b border-[#171815]/10 bg-white/90 shadow-[0_10px_30px_-18px_rgba(23,24,21,0.18)] backdrop-blur-md",
    drawer: "bg-[#f2f5f8]/95",
  },
  footer: {
    header:
      "border-b border-white/12 bg-[#111111]/92 shadow-[0_10px_30px_-18px_rgba(0,0,0,0.65)] backdrop-blur-md",
    drawer: "bg-[#111111]/95",
  },
  "blog-top": {
    header: "border-b border-transparent bg-transparent",
    drawer: "bg-[#f5f4f0]/98",
  },
  blog: {
    header:
      "border-b border-[#171815]/10 bg-[#f5f4f0]/92 shadow-[0_10px_30px_-18px_rgba(23,24,21,0.16)] backdrop-blur-md",
    drawer: "bg-[#f5f4f0]/98",
  },
  "blog-light": {
    header:
      "border-b border-[#171815]/10 bg-white/92 shadow-[0_10px_30px_-18px_rgba(23,24,21,0.18)] backdrop-blur-md",
    drawer: "bg-white/95",
  },
  "blog-dark": {
    header:
      "border-b border-white/12 bg-[#20211f]/92 shadow-[0_10px_30px_-18px_rgba(0,0,0,0.65)] backdrop-blur-md",
    drawer: "bg-[#20211f]/95",
  },
};

export default function Navbar() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(true);
  const [sectionTheme, setSectionTheme] = useState<SectionTheme>("hero-top");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let lastScrollY = window.scrollY;

    const resolveSectionTheme = (scrollY: number): SectionTheme => {
      const probeY = 72;
      const footerEl = document.getElementById("footer");

      if (pathname.startsWith("/blog")) {
        if (footerEl && footerEl.getBoundingClientRect().top <= probeY) {
          return "footer";
        }

        const blogCtaEl = document.getElementById("blog-cta");
        if (blogCtaEl && blogCtaEl.getBoundingClientRect().top <= probeY) {
          return "blog-dark";
        }

        const blogWhiteSection = document.querySelector<HTMLElement>(
          'section[aria-labelledby="latest-articles"], section[aria-labelledby="more-articles"]'
        );
        if (
          blogWhiteSection &&
          blogWhiteSection.getBoundingClientRect().top <= probeY
        ) {
          return "blog-light";
        }

        return scrollY <= 24 ? "blog-top" : "blog";
      }

      if (scrollY <= 24) return "hero-top";

      if (footerEl && footerEl.getBoundingClientRect().top <= probeY) {
        return "footer";
      }

      const contactEl = document.getElementById("contact");
      if (contactEl && contactEl.getBoundingClientRect().top <= probeY) {
        return "contact";
      }

      const faqEl = document.getElementById("faq");
      if (faqEl && faqEl.getBoundingClientRect().top <= probeY) {
        const faqBannerEl = document.getElementById("faq-banner");
        if (faqBannerEl && faqBannerEl.getBoundingClientRect().bottom > probeY) {
          return "faq-dark";
        }
        return "faq-light";
      }

      const whyChooseEl = document.getElementById("why-choose");
      if (whyChooseEl && whyChooseEl.getBoundingClientRect().top <= probeY) {
        return "why-choose";
      }

      const projectsEl = document.getElementById("projects");
      if (projectsEl && projectsEl.getBoundingClientRect().top <= probeY) {
        return "projects";
      }

      const featuredEl = document.getElementById("featured-film");
      if (featuredEl && featuredEl.getBoundingClientRect().top <= probeY) {
        return "featured-film";
      }

      const servicesEl = document.getElementById("services");
      if (servicesEl && servicesEl.getBoundingClientRect().top <= probeY) {
        return "services";
      }

      const aboutEl = document.querySelector<HTMLElement>(
        'section[aria-label="About Studio Cave"]'
      );
      if (aboutEl && aboutEl.getBoundingClientRect().top <= probeY) {
        return "about";
      }

      return "hero";
    };

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const nextTheme = resolveSectionTheme(currentScrollY);
      setSectionTheme((prev) => (prev === nextTheme ? prev : nextTheme));

      if (currentScrollY <= 10) {
        setVisible(true);
      } else if (currentScrollY > lastScrollY + 3) {
        setVisible(false);
        setMenuOpen(false);
      } else if (currentScrollY < lastScrollY - 3) {
        setVisible(true);
      }

      lastScrollY = currentScrollY;
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, [pathname]);

  const closeMenu = () => setMenuOpen(false);

  const homePath = pathname === "/" ? "" : "/";
  const links = [
    { label: "Home", href: `${homePath}#home` },
    { label: "About", href: `${homePath}#about` },
    { label: "Services", href: `${homePath}#services` },
    { label: "Blog", href: "/blog" },
    { label: "Contact", href: `${homePath}#contact` },
  ];

  const activeTheme: SectionTheme =
    menuOpen && sectionTheme === "hero-top"
      ? "hero"
      : menuOpen && sectionTheme === "blog-top"
        ? "blog"
        : sectionTheme;
  const activeStyle = SECTION_NAV_STYLES[activeTheme];
  const isCompact =
    (activeTheme !== "hero-top" && activeTheme !== "blog-top") || menuOpen;
  const isDarkTheme =
    activeTheme === "services" ||
    activeTheme === "faq-dark" ||
    activeTheme === "blog-dark" ||
    activeTheme === "footer";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-[100] w-full transition-all duration-500 ease-in-out ${visible ? "translate-y-0" : "-translate-y-full"
        } ${activeStyle.header}`}
    >
      <div
        className={`flex items-center justify-between px-5 transition-[padding] duration-300 sm:px-6 md:px-12 lg:px-20 ${isCompact ? "py-3.5 md:py-4" : "py-4 md:py-6"
          }`}
      >
        {/* LOGO */}
        <Link
          href="/"
          onClick={closeMenu}
          className={`text-2xl font-semibold tracking-tight transition-colors duration-300 ${isDarkTheme ? "text-white" : "text-[#171815]"
            }`}
        >
          STUDIO CAVE
        </Link>

        {/* DESKTOP NAVIGATION */}
        <nav
          className={`hidden items-center gap-8 text-sm transition-colors duration-300 md:flex ${isDarkTheme ? "text-[#f5f3ee]" : "text-[#171815]"
            }`}
        >
          {links.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="transition-opacity hover:opacity-60"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* DESKTOP BUTTON */}
        <Link
          href={`${homePath}#contact`}
          className={`hidden items-center gap-2 rounded-full px-5 py-3 text-sm transition md:flex ${isDarkTheme
            ? "bg-white text-[#171815] hover:bg-[#e9e8e3]"
            : "bg-[#171815] text-white hover:bg-[#45483d]"
            }`}
        >
          Get in Touch
          <ArrowUpRight size={16} />
        </Link>

        {/* MOBILE HAMBURGER */}
        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          className={`flex items-center justify-center transition-colors duration-300 md:hidden ${isDarkTheme ? "text-white" : "text-[#171815]"
            }`}
        >
          {menuOpen ? <X size={27} /> : <Menu size={27} />}
        </button>
      </div>

      {/* MOBILE MENU */}
      <div
        className={`absolute left-0 right-0 top-full overflow-hidden backdrop-blur-xl transition-all duration-300 md:hidden ${activeStyle.drawer
          } ${menuOpen
            ? "max-h-[400px] opacity-100"
            : "max-h-0 opacity-0 pointer-events-none"
          }`}
      >
        <nav className="flex flex-col px-6 pb-6 pt-2">
          {links.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              onClick={closeMenu}
              className={`border-b py-4 text-base font-medium ${isDarkTheme
                ? "border-white/12 text-white"
                : "border-[#171815]/10 text-[#171815]"
                }`}
            >
              {link.label}
            </Link>
          ))}

          <Link
            href={`${homePath}#contact`}
            onClick={closeMenu}
            className={`mt-5 flex w-fit items-center gap-2 rounded-full px-5 py-3 text-sm ${isDarkTheme
              ? "bg-white text-[#171815]"
              : "bg-[#171815] text-white"
              }`}
          >
            Get in
            <ArrowUpRight size={16} />
          </Link>
        </nav>
      </div>
    </header>
  );
}
