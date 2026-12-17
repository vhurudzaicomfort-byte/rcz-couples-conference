import { Users, Phone, MessageCircle } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section";
import {
  LEADERSHIP,
  CONTACTS,
  TREASURER_COUPLE,
  SECRETARY_COUPLE,
  CONFERENCE,
} from "@/lib/conference";
import { coupleInitials } from "@/lib/utils";

/** Contact details already published elsewhere on the site, by name. */
const DIRECTORY = [...CONTACTS, ...TREASURER_COUPLE, ...SECRETARY_COUPLE];

function contactFor(name: string) {
  return DIRECTORY.find(
    (c) => c.name === name || name.includes(c.name) || c.name.includes(name),
  );
}

export function Leadership() {
  return (
    <section id="leadership" className="pt-30 pb-20 sm:pt-34 sm:pb-28">
      <div className="container-page">
        <Reveal>
          <SectionHeading
            as="h1"
            eyebrow="Who is serving"
            title="Conference leadership"
            description={`The committee carrying the ${CONFERENCE.year} conference. If you need help registering or paying, these are the people to call.`}
          />
        </Reveal>

        <div className="mx-auto mt-14 grid max-w-4xl gap-5 sm:grid-cols-2">
          {LEADERSHIP.map((l, i) => {
            const c = contactFor(l.name);
            return (
              <Reveal key={l.name} delay={i}>
                <article className="flex h-full flex-col rounded-2xl border border-navy-100 bg-white p-6 shadow-soft">
                  <div className="flex items-center gap-4">
                    {/* A seat whose names are not yet released shows a neutral
                        mark instead of initials — "TB" read as somebody's
                        actual initials, which is worse than no mark at all. */}
                    {l.photo ? (
                      /*
                        Hovering lifts a larger copy of the portrait above the
                        card. The thumbnail is 56px, which is enough to
                        recognise a couple you know and not enough to see one
                        you don't.

                        The large copy is rendered at all times and revealed
                        with opacity rather than mounted on hover, so it never
                        arrives half-loaded, and it is pointer-events-none so
                        it cannot swallow the hover that summoned it.
                      */
                      <span className="group/photo relative shrink-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={l.photo}
                          alt={l.name}
                          width={56}
                          height={56}
                          loading="lazy"
                          className="size-14 rounded-2xl object-cover ring-1 ring-navy-900/10 transition-transform duration-300 motion-safe:group-hover/photo:scale-105"
                        />
                        <span
                          aria-hidden
                          className="pointer-events-none absolute -top-2 left-0 z-20 origin-top-left scale-75 opacity-0 transition-all duration-300 ease-out group-hover/photo:scale-100 group-hover/photo:opacity-100"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={l.photo}
                            alt=""
                            width={224}
                            height={224}
                            loading="lazy"
                            className="size-56 max-w-none rounded-2xl object-cover shadow-lift ring-1 ring-navy-900/10"
                          />
                        </span>
                      </span>
                    ) : (
                      <span
                        className={
                          l.namesPending
                            ? "flex size-14 shrink-0 items-center justify-center rounded-2xl border border-dashed border-navy-200 bg-navy-50 text-navy-400"
                            : "flex size-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-600 text-base font-extrabold text-white"
                        }
                      >
                        {l.namesPending ? (
                          <Users className="size-6" aria-hidden />
                        ) : (
                          coupleInitials(l.name)
                        )}
                      </span>
                    )}
                    <div className="min-w-0">
                      {/* The role leads when the names are pending: the office
                          is the news, not the placeholder. */}
                      {l.namesPending ? (
                        <>
                          <h2 className="text-base font-bold text-navy-900">
                            {l.role}
                          </h2>
                          <p className="text-xs font-bold uppercase tracking-wider text-navy-400">
                            Names to be announced
                          </p>
                        </>
                      ) : (
                        <>
                          <h2 className="text-base font-bold text-navy-900">
                            {l.name}
                          </h2>
                          <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
                            {l.role}
                          </p>
                          {/* Which congregation they come from. Couples
                              recognise their own congregation before they
                              recognise a name, so it earns its line. */}
                          {l.congregation ? (
                            /* The word is appended here rather than stored in
                               the data, so the names stay clean for reuse
                               elsewhere and no entry can be missed. */
                            <p className="mt-0.5 truncate text-xs font-semibold text-navy-400">
                              {l.congregation} Congregation
                            </p>
                          ) : null}
                        </>
                      )}
                    </div>
                  </div>

                  <p className="mt-4 flex-1 text-sm leading-relaxed text-navy-600">
                    {l.blurb}
                  </p>

                  {c?.tel && c.display && (
                    <div className="mt-4 flex flex-wrap gap-2 border-t border-navy-100 pt-4">
                      <a
                        href={`tel:${c.tel}`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-navy-50 px-2.5 py-1.5 text-sm font-semibold text-navy-700 transition-colors hover:bg-navy-100"
                      >
                        <Phone className="size-3.5" />
                        {c.display}
                      </a>
                      {c.wa && (
                        <a
                          href={`https://wa.me/${c.wa}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-green-50 px-2.5 py-1.5 text-sm font-semibold text-green-700 transition-colors hover:bg-green-100"
                        >
                          <MessageCircle className="size-3.5" />
                          WhatsApp
                        </a>
                      )}
                    </div>
                  )}
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
