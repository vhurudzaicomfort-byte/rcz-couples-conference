import type { Metadata } from "next";
import { Navbar } from "@/components/site/navbar";
import { Footer } from "@/components/site/footer";
import { GALLERY, CONFERENCE } from "@/lib/conference";

export const metadata: Metadata = {
  title: `Image credits | ${CONFERENCE.host}`,
  description:
    "Attribution for photographs used on the Couples Conference website.",
};

/**
 * Image credits.
 *
 * Some photographs are published under licences that require attribution —
 * Creative Commons BY-SA, for instance. The licence allows that attribution
 * to be given in a place reasonable to the medium rather than printed
 * beneath each photo, so it is collected here and linked from the gallery
 * and the footer.
 *
 * This page is generated from the image data itself, so a credited photo
 * added to the site appears here automatically and cannot be overlooked.
 */
export default function CreditsPage() {
  const credited = GALLERY.filter((g) => g.credit);

  return (
    <>
      <Navbar />
      <main className="container-page py-20 sm:py-28">
        <div className="mx-auto max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
            Credits
          </p>
          <h1 className="mt-2 text-3xl font-extrabold text-navy-900 sm:text-4xl">
            Image credits
          </h1>
          <p className="mt-4 text-navy-600">
            Photographs on this site are either licensed for use without
            attribution or credited below, as their licences require.
          </p>

          {credited.length > 0 ? (
            <ul className="mt-10 space-y-4">
              {credited.map((g) => (
                <li
                  key={g.src}
                  className="rounded-2xl border border-navy-100 bg-white p-5"
                >
                  <p className="text-sm font-bold text-navy-900">
                    {g.caption ?? g.alt}
                  </p>
                  <p className="mt-1 text-sm text-navy-600">{g.credit}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-10 rounded-2xl border border-navy-100 bg-navy-50/50 p-5 text-sm text-navy-600">
              Every photograph currently published on this site is licensed for
              use without attribution.
            </p>
          )}

          <p className="mt-10 text-sm text-navy-500">
            If you believe an image has been used without the correct
            attribution, please contact us and it will be corrected or removed.
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
