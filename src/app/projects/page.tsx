import type { Metadata } from "next";
import ProjectsPage from "@/components/ProjectsPage";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Studio Cave projects by service — architecture, interior design, project construction, and turnkey solutions.",
  alternates: { canonical: "/projects" },
  openGraph: {
    title: "Studio Cave Projects | Architecture, Interiors & Construction",
    description:
      "Browse Studio Cave project photography organised by service category.",
    url: "/projects",
    type: "website",
  },
};

export default function ProjectsRoute() {
  return (
    <>
      <ProjectsPage />
      <Footer />
    </>
  );
}
