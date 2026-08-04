import { Navbar } from "@/components/site/navbar";
import { Footer } from "@/components/site/footer";
import { Hero } from "@/components/landing/hero";
import { Sponsors } from "@/components/landing/sponsors";
import { About } from "@/components/landing/about";
import { Highlights } from "@/components/landing/highlights";
import { Speakers } from "@/components/landing/speakers";
import { Venue } from "@/components/landing/venue";
import { Packages } from "@/components/landing/packages";
import { Testimonials } from "@/components/landing/testimonials";
import { Faq } from "@/components/landing/faq";
import { CtaBand } from "@/components/landing/cta";

export default function Home() {
  return (
    <>
      <Navbar />
      <main id="main">
        <Hero />
        <Sponsors />
        <About />
        <Highlights />
        <Speakers />
        <Venue />
        <Packages />
        <Testimonials />
        <Faq />
        <CtaBand />
      </main>
      <Footer />
    </>
  );
}
