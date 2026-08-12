import * as React from "react";
import { Navbar } from "@/components/site/navbar";
import { Footer } from "@/components/site/footer";
import { CtaBand } from "@/components/landing/cta";

/**
 * Shared chrome for the topic pages that hang off the navigation bar.
 * The landing page deliberately does not use this — it is a single
 * non-scrolling viewport with its own in-flow navigation.
 *
 * Each page's leading section owns its top padding (`pt-30 sm:pt-34`)
 * so tinted sections run cleanly under the fixed bar.
 */
export function MarketingPage({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <main id="main">
        {children}
        <CtaBand />
      </main>
      <Footer />
    </>
  );
}
