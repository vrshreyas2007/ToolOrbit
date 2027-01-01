import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_EMAIL } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms of Service governing access to and use of ToolOrbit's free browser-based utilities.",
  alternates: {
    canonical: "/terms-of-service",
  },
  openGraph: {
    title: "Terms of Service | ToolOrbit",
    description:
      "Terms and conditions for using ToolOrbit's client-side PDF, image, calculator, and text tools.",
    url: "/terms-of-service",
  },
};

export default function TermsOfServicePage() {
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
          <li className="font-medium text-foreground">Terms of Service</li>
        </ol>
      </nav>

      <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        Terms of Service
      </h1>
      <p className="mt-2 text-xs text-muted-foreground">
        Effective upon public deployment
      </p>

      <div className="mt-8 space-y-7 text-sm leading-relaxed text-muted-foreground sm:text-base">
        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-foreground">
            1. Use of the Service
          </h2>
          <p>
            ToolOrbit provides free, browser-based utility tools for lawful
            personal, educational, and professional use. You agree not to abuse,
            disrupt, or attempt to interfere with the static delivery or
            availability of the website.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-foreground">
            2. User Files &amp; Backups
          </h2>
          <p>
            All file transformations and calculations occur locally within your
            browser. You are solely responsible for maintaining backups of
            original files and verifying that you have the necessary rights to
            process any documents or images you open.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-foreground">
            3. Informational &amp; Health Disclaimers
          </h2>
          <p>
            Outputs from calculators (including the BMI Calculator, Age
            Calculator, Percentage Calculator, Discount Calculator, and Unit
            Converter) and developer utilities are provided for general
            informational convenience. In particular, BMI values do not account
            for muscle mass, bone density, age, or individual health factors and
            do not constitute medical, nutritional, or dieting advice.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-foreground">
            4. No Warranties &amp; Limitation of Liability
          </h2>
          <p>
            ToolOrbit is provided on an &ldquo;as-is&rdquo; and
            &ldquo;as-available&rdquo; basis without warranties of any kind,
            express or implied, including fitness for a particular purpose or
            uninterrupted availability. To the fullest extent permitted by
            applicable law, ToolOrbit and its maintainers are not liable for any
            indirect, incidental, or consequential damages arising from the use
            of these tools.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-foreground">
            5. Changes &amp; Contact
          </h2>
          <p>
            These terms may be updated as tools, hosting details, or future
            optional advertising features evolve.{" "}
            {CONTACT_EMAIL ? (
              <>
                Questions may be sent to{" "}
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="font-medium text-primary hover:underline"
                >
                  {CONTACT_EMAIL}
                </a>
                .
              </>
            ) : (
              <>
                Site owner contact email and governing jurisdiction details
                should be finalized prior to public launch.
              </>
            )}
          </p>
        </section>
      </div>
    </div>
  );
}
