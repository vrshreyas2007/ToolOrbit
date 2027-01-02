import type { Metadata } from "next";
import Link from "next/link";
import { Cpu, Lock, ShieldCheck, Wrench } from "lucide-react";
import { ToolOrbitMark } from "@/components/layout/BrandLogo";
import { Button } from "@/components/ui/button";
import { CATEGORIES } from "@/data/categories";

export const metadata: Metadata = {
  title: "About ToolOrbit",
  description:
    "Learn how ToolOrbit delivers fast, free, browser-local PDF, image, calculator, and text utilities without user registration.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: "About ToolOrbit",
    description:
      "Browser-local utility tools for everyday PDF, image, math, and formatting tasks with zero sign-up.",
    url: "/about",
  },
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <nav aria-label="Breadcrumb" className="mb-6 text-xs text-muted-foreground">
        <ol className="flex items-center gap-2">
          <li>
            <Link href="/" className="hover:text-foreground transition-colors">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-medium text-foreground">About</li>
        </ol>
      </nav>

      <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        About ToolOrbit
      </h1>
      <p className="mt-3 text-base leading-relaxed text-muted-foreground">
        ToolOrbit (&ldquo;All your everyday tools in one orbit.&rdquo;) is a
        collection of 21 focused browser utilities across PDF processing, image
        conversion, everyday calculators, and text/developer formatting.
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-muted-foreground sm:text-base">
        <section className="rounded-xl border border-border bg-card p-6">
          <div className="flex items-center gap-2.5 text-foreground">
            <ShieldCheck className="size-5 text-success" aria-hidden="true" />
            <h2 className="text-lg font-semibold">
              How Browser-Local Processing Works
            </h2>
          </div>
          <p className="mt-2.5">
            Every supported ToolOrbit utility runs directly inside your web
            browser using standard Web APIs (such as HTML5 Canvas, the Web
            Crypto API, and client-side WebAssembly/JavaScript libraries like{" "}
            <code>pdf-lib</code> and <code>pdfjs-dist</code>). When you select a
            PDF or image, your file is read into your browser&apos;s local
            memory and processed on your own device—it is not transmitted to
            ToolOrbit backend servers.
          </p>
        </section>

        <section className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center gap-2 text-foreground">
              <Lock className="size-4.5 text-primary" aria-hidden="true" />
              <h2 className="text-base font-semibold">No Accounts Needed</h2>
            </div>
            <p className="mt-2 text-sm">
              You can open any tool immediately without signing up, verifying an
              email address, or encountering daily file watermarks.
            </p>
          </div>

          <div className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center gap-2 text-foreground">
              <Cpu className="size-4.5 text-primary" aria-hidden="true" />
              <h2 className="text-base font-semibold">Static Architecture</h2>
            </div>
            <p className="mt-2 text-sm">
              ToolOrbit is built as a statically exported web application so
              pages load quickly with minimal overhead and clean accessibility.
            </p>
          </div>
        </section>

        <section className="space-y-3">
          <div className="flex items-center gap-2 text-foreground">
            <Wrench className="size-4.5 text-primary" aria-hidden="true" />
            <h2 className="text-lg font-semibold">Available Tool Categories</h2>
          </div>
          <ul className="grid gap-2.5 sm:grid-cols-2">
            {CATEGORIES.map((category) => (
              <li key={category.slug}>
                <Link
                  href={`/category/${category.slug}`}
                  className="block rounded-lg border border-border bg-card px-4 py-3 text-sm transition-colors hover:border-primary/40"
                >
                  <span className="font-medium text-foreground">
                    {category.name}
                  </span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">
                    {category.description}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border border-border bg-card p-6 space-y-4">
          <h2 className="text-lg font-semibold text-foreground">
            Brand Identity
          </h2>
          <p className="text-sm">
            The ToolOrbit symbol pairs an orbital arc and calibrated satellite
            node around a central hub in primary blue (<code>#2563EB</code>) for
            clarity across light and dark interfaces.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900">
              <span className="size-8 shrink-0">
                <ToolOrbitMark />
              </span>
              <span className="text-base font-bold tracking-tight">
                ToolOrbit
              </span>
            </div>
            <div className="flex items-center gap-3 rounded-lg border border-slate-800 bg-slate-950 px-4 py-3 text-slate-50">
              <span className="size-8 shrink-0">
                <ToolOrbitMark />
              </span>
              <span className="text-base font-bold tracking-tight">
                ToolOrbit
              </span>
            </div>
          </div>
        </section>

        <div className="pt-2 flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/tools">Browse All 21 Tools</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/privacy-policy">Read Privacy Policy</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
