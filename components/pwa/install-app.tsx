"use client";

import { useEffect, useState } from "react";
import { Download, Share, PlusSquare, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Offers to install the site as an app.
 *
 * A site cannot install itself. Every browser requires the person to act,
 * and refuses the prompt entirely unless it was raised by a gesture — a
 * rule that exists so pages cannot plant themselves on a home screen. So
 * this captures the browser's offer when it arrives and holds it until
 * there is a button press to spend it on.
 *
 * iOS is a separate case: Safari has never implemented the install event,
 * so on iPhone and iPad the only route is Share → Add to Home Screen, and
 * the honest thing is to show those two steps rather than a button that
 * cannot work.
 */

type Choice = { outcome: "accepted" | "dismissed" };
type InstallEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<Choice>;
};

const DISMISSED_KEY = "rci:install-dismissed";

export function InstallApp({
  variant = "card",
  className,
  /** Shown above the buttons. The success screen passes its own wording. */
  headline = "Keep the conference on your home screen",
  blurb = "Install the app for your ticket, programme and notices — it opens full screen and works even where the signal does not.",
}: {
  variant?: "card" | "inline" | "banner" | "button";
  className?: string;
  headline?: string;
  blurb?: string;
}) {
  const [offer, setOffer] = useState<InstallEvent | null>(null);
  const [ios, setIos] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [showSteps, setShowSteps] = useState(false);

  useEffect(() => {
    // Already running as an installed app — there is nothing to offer.
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      // Safari's own flag, which predates the standard media query.
      (window.navigator as { standalone?: boolean }).standalone === true;
    if (standalone) {
      setInstalled(true);
      return;
    }

    try {
      if (localStorage.getItem(DISMISSED_KEY) === "1") setDismissed(true);
    } catch {
      // Private browsing refuses storage; showing the offer again is harmless.
    }

    // iPadOS reports itself as a Mac, so the touch check is what catches it.
    const ua = window.navigator.userAgent;
    const isApple =
      /iphone|ipad|ipod/i.test(ua) ||
      (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
    // Chrome and Firefox on iOS cannot add to the home screen at all.
    const isSafari = /safari/i.test(ua) && !/crios|fxios|edgios/i.test(ua);
    if (isApple && isSafari) setIos(true);

    const onOffer = (e: Event) => {
      e.preventDefault(); // hold it; the browser only hands it over once
      setOffer(e as InstallEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setOffer(null);
    };

    window.addEventListener("beforeinstallprompt", onOffer);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onOffer);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  async function install() {
    if (!offer) return;
    setBusy(true);
    try {
      await offer.prompt();
      const { outcome } = await offer.userChoice;
      if (outcome === "accepted") setInstalled(true);
      // The event is single-use whichever way it went.
      setOffer(null);
    } catch {
      setOffer(null);
    }
    setBusy(false);
  }

  function dismiss() {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISSED_KEY, "1");
    } catch {
      /* nothing to do */
    }
  }

  if (installed) {
    // Worth confirming once on the success screen; just noise in a shell
    // the person opens every day.
    return variant === "card" ? (
      <div
        className={cn(
          "flex items-center justify-center gap-2 rounded-2xl border border-green-200 bg-green-50 p-3 text-sm font-semibold text-green-800 dark:border-green-500/30 dark:bg-green-500/10 dark:text-green-300",
          className,
        )}
      >
        <Check className="size-4" aria-hidden /> Installed on this device
      </div>
    ) : null;
  }

  // Nothing to offer: no browser event and not an iPhone. Firefox on desktop
  // and Chrome on iOS both land here, and a dead button helps nobody.
  if (!offer && !ios) return null;
  // Dismissal silences the prompts, not the footer control someone went
  // looking for.
  if (dismissed && variant !== "button") return null;

  const body = (
    <>
      <div className="flex items-start gap-3">
        <span className="mt-0.5 shrink-0 rounded-xl bg-brand-50 p-2.5 text-brand-600 dark:bg-brand-500/15">
          <Download className="size-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-base font-bold text-navy-900">{headline}</h3>
          <p className="mt-1 text-sm text-navy-500">{blurb}</p>
        </div>
        {variant === "card" ? (
          <button
            type="button"
            onClick={dismiss}
            aria-label="Not now"
            className="-mr-1 -mt-1 shrink-0 rounded-lg p-1.5 text-navy-400 transition hover:bg-navy-50 hover:text-navy-700 dark:hover:bg-white/10"
          >
            <X className="size-4" aria-hidden />
          </button>
        ) : null}
      </div>

      {ios ? (
        <ol className="mt-4 space-y-2 text-sm text-navy-600">
          <li className="flex items-center gap-2.5">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-navy-100 text-xs font-bold text-navy-700 dark:bg-white/10 dark:text-navy-200">
              1
            </span>
            Tap <Share className="size-4 shrink-0 text-brand-600" aria-hidden />
            <span className="font-semibold text-navy-800">Share</span> in
            Safari&apos;s toolbar
          </li>
          <li className="flex items-center gap-2.5">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-navy-100 text-xs font-bold text-navy-700 dark:bg-white/10 dark:text-navy-200">
              2
            </span>
            Choose{" "}
            <PlusSquare className="size-4 shrink-0 text-brand-600" aria-hidden />
            <span className="font-semibold text-navy-800">
              Add to Home Screen
            </span>
          </li>
        </ol>
      ) : (
        <Button
          variant="brand"
          size="lg"
          onClick={install}
          disabled={busy}
          className="mt-4 w-full"
        >
          <Download className="size-4" aria-hidden />
          {busy ? "Opening…" : "Install the app"}
        </Button>
      )}
    </>
  );

  // A bare button, for the site footer and anywhere a card would be too
  // much. On iPhone it reveals the two steps rather than pretending to
  // install, because tapping it there can do nothing.
  if (variant === "button") {
    return (
      <div className={className}>
        <Button
          variant="outline"
          size="sm"
          disabled={busy}
          onClick={() => (ios ? setShowSteps((v) => !v) : install())}
          aria-expanded={ios ? showSteps : undefined}
        >
          <Download className="size-4" aria-hidden />
          {busy ? "Opening…" : "Install app"}
        </Button>
        {ios && showSteps ? (
          <p className="mt-2 text-xs leading-relaxed">
            In Safari: tap <span className="font-semibold">Share</span>, then{" "}
            <span className="font-semibold">Add to Home Screen</span>.
          </p>
        ) : null}
      </div>
    );
  }

  if (variant === "inline") return <div className={className}>{body}</div>;

  // A slim strip for the signed-in shells, where a full card would push the
  // actual work down the page every time someone opens the console.
  if (variant === "banner") {
    return (
      <div
        className={cn(
          "mb-5 flex flex-wrap items-center gap-3 rounded-xl border border-brand-200 bg-brand-50/60 px-4 py-3 dark:border-brand-500/30 dark:bg-brand-500/10",
          className,
        )}
      >
        <Download className="size-4 shrink-0 text-brand-600" aria-hidden />
        <p className="min-w-0 flex-1 text-sm text-navy-700">
          <span className="font-semibold text-navy-900">{headline}</span>{" "}
          <span className="text-navy-500">{blurb}</span>
        </p>
        {ios ? (
          <span className="text-sm font-semibold text-navy-700">
            Share → Add to Home Screen
          </span>
        ) : (
          <Button variant="brand" size="sm" onClick={install} disabled={busy}>
            {busy ? "Opening…" : "Install"}
          </Button>
        )}
        <button
          type="button"
          onClick={dismiss}
          aria-label="Not now"
          className="rounded-lg p-1.5 text-navy-400 transition hover:bg-white/60 hover:text-navy-700 dark:hover:bg-white/10"
        >
          <X className="size-4" aria-hidden />
        </button>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "rounded-2xl border border-brand-200 bg-white p-5 text-left shadow-sm dark:border-brand-500/25 dark:bg-white/5",
        className,
      )}
    >
      {body}
    </div>
  );
}

/**
 * Registers the service worker. Mounted once, in the root layout.
 *
 * Without a service worker Chrome and Edge never raise the install event, so
 * this is not an optional extra — it is what makes the offer appear at all.
 */
export function ServiceWorkerRegistrar() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    if (process.env.NODE_ENV !== "production") return;
    const register = () => {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // An unregistered worker costs the install offer, not the site.
      });
    };
    // Registering after load keeps it off the critical path on a slow phone.
    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });
  }, []);
  return null;
}
