import { SPONSORS } from "@/lib/conference";

export function Sponsors() {
  const row = [...SPONSORS, ...SPONSORS];
  return (
    <section className="border-y border-navy-100 bg-white py-12">
      <div className="container-page">
        <p className="text-center text-xs font-bold uppercase tracking-[0.18em] text-navy-400">
          Hosted &amp; supported by
        </p>
        <div className="relative mt-7 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
          <div className="flex w-max animate-marquee items-center gap-12">
            {row.map((name, i) => (
              <span
                key={`${name}-${i}`}
                className="whitespace-nowrap text-lg font-bold tracking-tight text-navy-300 transition-colors hover:text-navy-600"
              >
                {name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
