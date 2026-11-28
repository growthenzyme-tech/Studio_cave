"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Menu, X } from "lucide-react";

type SectionTheme = "hero-top" | "hero" | "about" | "services" | "featured-film";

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
      "border-b border-[#171815]/10 bg-[#e9e8e3]/88 shadow-[0_10px_30px_-18px_rgba(23,24,21,0.22)] backdrop-blur-md",
    drawer: "bg-[#e9e8e3]/95",
  },
  services: {
    header:
      "border-b border-[#171815]/10 bg-[#dbe4ee]/88 shadow-[0_10px_30px_-18px_rgba(23,24,21,0.22)] backdrop-blur-md",
    drawer: "bg-[#dbe4ee]/95",
  },
  "featured-film": {
    header:
      "border-b border-[#171815]/10 bg-[#f1ded0]/88 shadow-[0_10px_30px_-18px_rgba(23,24,21,0.22)] backdrop-blur-md",
    drawer: "bg-[#f1ded0]/95",
  },
};

export default function Navbar() {
  const [visible, setVisible] = useState(true);
  const [sectionTheme, setSectionTheme] = useState<SectionTheme>("hero-top");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let lastScrollY = window.scrollY;

    const resolveSectionTheme = (scrollY: number): SectionTheme => {
      if (scrollY <= 24) return "hero-top";

      const probeY = 72;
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
  }, []);

  const closeMenu = () => setMenuOpen(false);

  const links = [
    { label: "Home", href: "#home" },
    { label: "About", href: "#about" },
    { label: "Services", href: "#services" },
    { label: "Blog", href: "/blog" },
    { label: "Contact", href: "#contact" },
  ];

  const activeTheme: SectionTheme =
    menuOpen && sectionTheme === "hero-top" ? "hero" : sectionTheme;
  const activeStyle = SECTION_NAV_STYLES[activeTheme];
  const isCompact = activeTheme !== "hero-top" || menuOpen;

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
          className="text-2xl font-semibold tracking-tight text-[#171815]"
        >
          STUDIO CAVE
        </Link>

        {/* DESKTOP NAVIGATION */}
        <nav className="hidden items-center gap-8 text-sm text-[#171815] md:flex">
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
          href="#contact"
          className="hidden items-center gap-2 rounded-full bg-[#171815] px-5 py-3 text-sm text-white transition hover:bg-[#45483d] md:flex"
        >
          Sign in
          <ArrowUpRight size={16} />
        </Link>

        {/* MOBILE HAMBURGER */}
        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          className="flex items-center justify-center text-[#171815] md:hidden"
        >
          {menuOpen ? <X size={27} /> : <Menu size={27} />}
        </button>
      </div>

      {/* MOBILE MENU */}
      <div
        className={`absolute left-0 right-0 top-full overflow-hidden backdrop-blur-xl transition-all duration-300 md:hidden ${
          activeStyle.drawer
        } ${
          menuOpen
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
              className="border-b border-[#171815]/10 py-4 text-base font-medium text-[#171815]"
            >
              {link.label}
            </Link>
          ))}

          <Link
            href="#contact"
            onClick={closeMenu}
            className="mt-5 flex w-fit items-center gap-2 rounded-full bg-[#171815] px-5 py-3 text-sm text-white"
          >
            Sign in
            <ArrowUpRight size={16} />
          </Link>
        </nav>
      </div>
    </header>
  );
}
