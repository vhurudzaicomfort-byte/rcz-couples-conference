import Link from "next/link";
import { Home, ArrowLeft } from "lucide-react";
import { Seal } from "@/components/brand/logo";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-canvas px-6 text-center">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-grid opacity-50 [mask-image:radial-gradient(60%_50%_at_50%_40%,black,transparent)]" />
      <div className="relative">
        <Seal size={64} className="mx-auto" />
        <p className="mt-8 text-7xl font-extrabold tracking-tight text-navy-900 sm:text-8xl">404</p>
        <h1 className="mt-3 text-xl font-bold text-navy-900">This page wandered off</h1>
        <p className="mx-auto mt-2 max-w-sm text-navy-500">
          The page you're looking for doesn't exist or has moved. Let's get you back on track.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className={buttonVariants({ variant: "brand" })}>
            <Home className="size-4" /> Back to home
          </Link>
          <Link href="/dashboard" className={buttonVariants({ variant: "outline" })}>
            <ArrowLeft className="size-4" /> Go to dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
