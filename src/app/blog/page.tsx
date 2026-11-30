import type { Metadata } from "next";
import BlogListing from "@/components/BlogListing";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Architecture, Interior Design & Construction Journal",
  description:
    "Read Studio Cave's practical guides to architecture design, interior planning, construction management and turnkey building solutions.",
  keywords: [
    "architecture design blog",
    "interior design ideas",
    "construction planning guide",
    "turnkey construction",
    "Studio Cave journal",
  ],
  alternates: { canonical: "/blog" },
  openGraph: {
    title: "Studio Cave Journal | Architecture, Interiors & Construction",
    description:
      "Ideas and practical guidance for architecture, interior design, construction planning and turnkey delivery.",
    url: "/blog",
    type: "website",
  },
};

export default function BlogPage() {
  return <><BlogListing /><Footer /></>;
}
