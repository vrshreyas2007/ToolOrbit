import type { Metadata } from "next";
import Link from "next/link";
import { Info, Mail } from "lucide-react";
import { CONTACT_EMAIL } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "How to contact the ToolOrbit maintainer for bug reports, feature suggestions, or policy inquiries.",
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    title: "Contact ToolOrbit",
    description:
      "Contact channels and support guidance for ToolOrbit browser utilities.",
    url: "/contact",
  },
};

export default function ContactPage() {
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
          <li className="font-medium text-foreground">Contact</li>
        </ol>
      </nav>

      <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        Contact ToolOrbit
      </h1>
      <p className="mt-3 text-base leading-relaxed text-muted-foreground">
        Questions, bug reports, or tool improvement ideas can be directed using
        the contact information below.
      </p>

      <div className="mt-8 space-y-6">
        <div className="rounded-xl border border-border bg-card p-6 space-y-4">
          <div className="flex items-start gap-3">
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
              <Mail className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-foreground">
                Direct Email Contact
              </h2>
              {CONTACT_EMAIL ? (
                <p className="mt-1 text-sm text-foreground">
                  Reach us at{" "}
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="font-medium text-primary underline-offset-4 hover:underline"
                  >
                    {CONTACT_EMAIL}
                  </a>
                  .
                </p>
              ) : (
                <p className="mt-1 text-sm text-muted-foreground">
                  No public contact email is configured yet. Set{" "}
                  <code>NEXT_PUBLIC_CONTACT_EMAIL</code> in your deployment
                  environment variables before publishing publicly.
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-muted/30 p-5 text-sm leading-relaxed text-muted-foreground space-y-2">
          <div className="flex items-center gap-2 font-medium text-foreground">
            <Info className="size-4 text-primary" aria-hidden="true" />
            <span>Important Note Regarding Processed Files</span>
          </div>
          <p>
            Because ToolOrbit processes files locally inside your web browser
            without storing copies on any server, we cannot access, view, or
            recover documents or images you have edited on your device. See our{" "}
            <Link
              href="/privacy-policy"
              className="font-medium text-primary hover:underline"
            >
              Privacy Policy
            </Link>{" "}
            for full technical details.
          </p>
        </div>
      </div>
    </div>
  );
}
