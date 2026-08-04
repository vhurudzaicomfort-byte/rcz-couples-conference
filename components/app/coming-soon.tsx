import Link from "next/link";
import { Construction, ArrowLeft, type LucideIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { PageHeader } from "@/components/app/page-header";

export function ComingSoon({
  title,
  description,
  icon: Icon = Construction,
  backHref = "/dashboard",
  backLabel = "Back to dashboard",
  points,
}: {
  title: string;
  description: string;
  icon?: LucideIcon;
  backHref?: string;
  backLabel?: string;
  points?: string[];
}) {
  return (
    <div>
      <PageHeader title={title} description={description} />
      <div className="rounded-3xl border border-dashed border-navy-200 bg-white p-10 text-center sm:p-16">
        <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
          <Icon className="size-8" />
        </div>
        <h2 className="mt-6 text-xl font-bold text-navy-900">This module is on the way</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-navy-500">
          The interface and workflows for this area are designed and scheduled for the
          next build phase. Explore the completed experiences in the meantime.
        </p>

        {points && (
          <ul className="mx-auto mt-6 grid max-w-md gap-2 text-left">
            {points.map((p) => (
              <li
                key={p}
                className="flex items-center gap-2.5 rounded-xl border border-navy-100 bg-navy-50/50 px-4 py-2.5 text-sm font-medium text-navy-700"
              >
                <span className="size-1.5 rounded-full bg-brand-500" />
                {p}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-8">
          <Link href={backHref} className={buttonVariants({ variant: "outline" })}>
            <ArrowLeft className="size-4" />
            {backLabel}
          </Link>
        </div>
      </div>
    </div>
  );
}
