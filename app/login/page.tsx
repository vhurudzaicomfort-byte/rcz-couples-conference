"use client";

import Link from "next/link";
import { useState } from "react";
import { Mail, Lock, Eye, EyeOff, ArrowRight } from "lucide-react";
import { BrandPanel, GoogleButton } from "@/components/auth/brand-panel";
import { Seal } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Input, Field } from "@/components/ui/input";

export default function LoginPage() {
  const [show, setShow] = useState(false);

  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.1fr]">
      <BrandPanel />

      <div className="flex items-center justify-center bg-white px-5 py-10 sm:px-8">
        <div className="w-full max-w-md">
          {/* mobile brand */}
          <Link href="/" className="mb-8 flex items-center gap-2.5 lg:hidden">
            <Seal size={38} />
            <span className="text-sm font-extrabold text-navy-900">RCZ Couples Conference</span>
          </Link>

          <h1 className="text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">
            Welcome back
          </h1>
          <p className="mt-2 text-sm text-navy-500">
            Sign in to manage your conference registration.
          </p>

          <div className="mt-8">
            <GoogleButton />
          </div>

          <div className="my-6 flex items-center gap-4">
            <div className="h-px flex-1 bg-navy-100" />
            <span className="text-xs font-semibold uppercase tracking-wider text-navy-400">
              or continue with email
            </span>
            <div className="h-px flex-1 bg-navy-100" />
          </div>

          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              window.location.href = "/dashboard";
            }}
          >
            <Field label="Email address" htmlFor="email">
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-navy-400" />
                <Input
                  id="email"
                  type="email"
                  required
                  defaultValue="mutasa.family@example.com"
                  placeholder="you@email.com"
                  className="pl-10"
                />
              </div>
            </Field>

            <Field label="Password" htmlFor="password">
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-navy-400" />
                <Input
                  id="password"
                  type={show ? "text" : "password"}
                  required
                  defaultValue="password"
                  placeholder="Enter your password"
                  className="px-10"
                />
                <button
                  type="button"
                  onClick={() => setShow((v) => !v)}
                  aria-label={show ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-navy-400 hover:text-navy-700"
                >
                  {show ? <EyeOff className="size-4.5" /> : <Eye className="size-4.5" />}
                </button>
              </div>
            </Field>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm text-navy-600">
                <input type="checkbox" className="size-4 rounded border-navy-300 text-brand-600 focus:ring-brand-500" />
                Remember me
              </label>
              <Link href="#" className="text-sm font-semibold text-brand-600 hover:text-brand-700">
                Forgot password?
              </Link>
            </div>

            <Button type="submit" variant="brand" className="w-full" size="lg">
              Sign in
              <ArrowRight className="size-4.5" />
            </Button>
          </form>

          <p className="mt-8 text-center text-sm text-navy-500">
            New to the conference?{" "}
            <Link href="/register" className="font-bold text-brand-600 hover:text-brand-700">
              Register your couple
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
