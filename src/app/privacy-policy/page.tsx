import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_EMAIL } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "ToolOrbit Privacy Policy explaining browser-local file processing, Cloudflare Web Analytics for aggregate traffic and performance measurement, and disabled future advertising.",
  alternates: {
    canonical: "/privacy-policy",
  },
  openGraph: {
    title: "Privacy Policy | ToolOrbit",
    description:
      "How ToolOrbit processes tool inputs locally in your browser, uses Cloudflare Web Analytics for traffic and performance metrics, and keeps advertising disabled.",
    url: "/privacy-policy",
  },
};

export default function PrivacyPolicyPage() {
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
          <li className="font-medium text-foreground">Privacy Policy</li>
        </ol>
      </nav>

      <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        Privacy Policy
      </h1>
      <p className="mt-2 text-xs text-muted-foreground">
        Effective upon public deployment &middot; Reflects current static
        browser-local architecture
      </p>

      <div className="mt-8 space-y-7 text-sm leading-relaxed text-muted-foreground sm:text-base">
        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-foreground">
            1. Currently Active: Browser-Local Processing
          </h2>
          <p>
            ToolOrbit operates as a statically generated web application. Files,
            images, PDFs, text inputs, passwords, QR payloads, and calculator
            numbers are processed inside your browser session using client-side
            JavaScript and Web APIs. ToolOrbit does not operate a file-upload
            backend and does not receive or store the contents you process.
          </p>
          <p>
            Please note that client-side processing occurs within your own
            device and browser environment; ToolOrbit cannot protect against
            third-party browser extensions, malware, or screen-capture tools
            installed locally on your system.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-foreground">
            2. Currently Active: Accounts, Cookies &amp; Local Storage
          </h2>
          <p>
            ToolOrbit does not require user registration or login and does not
            currently set advertising or behavioral tracking cookies. Your
            selected theme preference (light, dark, or system) is stored in your
            browser&apos;s <code>localStorage</code> so the interface remembers
            your appearance choice across visits.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-foreground">
            3. Currently Active: Cloudflare Web Analytics &amp; Hosting Logs
          </h2>
          <p>
            ToolOrbit uses <strong>Cloudflare Web Analytics</strong> (enabled
            and injected automatically through Cloudflare Pages) to measure
            aggregate website traffic, page views, referrer trends, and Core Web
            Vitals performance. Cloudflare Web Analytics is designed to operate
            without setting tracking cookies or collecting personal cross-site
            profiles.
          </p>
          <p>
            <strong>Clear separation from your files:</strong> Cloudflare Web
            Analytics only observes aggregate page-visit and performance
            telemetry. Files, PDFs, images, text snippets, passwords, and
            calculator inputs processed inside ToolOrbit tools stay local to
            your browser and are never transmitted to Cloudflare Web Analytics.
          </p>
          <p>
            In addition, when you visit the website, Cloudflare Pages processes
            standard HTTP request metadata (such as IP address, requested URL,
            timestamp, and user-agent header) strictly for static asset
            delivery, network reliability, and abuse mitigation.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-foreground">
            4. Future Advertising &amp; Optional Integrations (Disabled)
          </h2>
          <p>
            At present, <strong>Google AdSense</strong> and{" "}
            <strong>Google Analytics</strong> remain{" "}
            <strong>disabled</strong>. ToolOrbit serves no live
            advertisements, loads no advertising scripts, and keeps all
            advertisement containers hidden. If advertising is enabled in a
            future release to fund free hosting:
          </p>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              Third-party vendors such as Google may use cookies or device
              identifiers to serve ads based on prior visits or contextual
              signals.
            </li>
            <li>
              Where required by law (including the EEA, UK, or similar
              jurisdictions), a consent management prompt will be presented
              before non-essential cookies or personalized ad scripts run.
            </li>
            <li>
              This policy will be updated with specific vendor links and opt-out
              instructions prior to activating any advertising integration.
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-foreground">
            5. Contact Information
          </h2>
          {CONTACT_EMAIL ? (
            <p>
              For privacy questions, contact{" "}
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="font-medium text-primary hover:underline"
              >
                {CONTACT_EMAIL}
              </a>
              .
            </p>
          ) : (
            <p>
              Contact details are pending configuration by the site owner via{" "}
              <code>NEXT_PUBLIC_CONTACT_EMAIL</code> before public launch. See
              the{" "}
              <Link
                href="/contact"
                className="font-medium text-primary hover:underline"
              >
                Contact page
              </Link>{" "}
              for updates.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
