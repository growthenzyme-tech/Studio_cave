
import Hero from "@/components/Hero";
import AboutStudioCave from "@/components/AboutStudioCave";
import Services from "@/components/Services";
import FeaturedVideo from "@/components/FeaturedVideo";
import WhyChooseStudioCave from "@/components/WhyChooseStudioCave";
import FaqSection from "@/components/FaqSection";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <main>
      <Hero />
      <AboutStudioCave />
      <Services />
      <FeaturedVideo />
      <WhyChooseStudioCave />
      <FaqSection />
      <ContactSection />
      <Footer />
    </main>
  );
}
