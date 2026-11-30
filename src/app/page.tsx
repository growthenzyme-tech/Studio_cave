
import Hero from "@/components/Hero";
import AboutStudioCave from "@/components/AboutStudioCave";
import Services from "@/components/Services";
import FeaturedVideo from "@/components/FeaturedVideo";
import Projects from "@/components/Projects";
import WhyChooseStudioCave from "@/components/WhyChooseStudioCave";
import FaqSection from "@/components/FaqSection";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";
import OurProcess from "@/components/OurProcess";

export default function Home() {
  return (
    <main>
      <Hero />
      <AboutStudioCave />
      <Services />
      <FeaturedVideo />
      <Projects />
      <OurProcess />
      <WhyChooseStudioCave />
      <FaqSection />
      <ContactSection />
      <Footer />
    </main>
  );
}
