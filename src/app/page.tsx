
import Hero from "@/components/Hero";
import AboutStudioCave from "@/components/AboutStudioCave";
import Services from "@/components/Services";
import FeaturedVideo from "@/components/FeaturedVideo";
import Projects from "@/components/Projects";

export default function Home() {
  return (
    <main>
      <Hero />
      <AboutStudioCave />
      <Services />
      <FeaturedVideo />
      <Projects />
    </main>
  );
}
