import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_EMAIL } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "ToolOrbit Privacy Policy explaining browser-local file processing, local storage preferences, hosting logs, and future optional advertising disclosures.",
  alternates: {
    canonical: "/privacy-policy",
  },
  openGraph: {
    title: "Privacy Policy | ToolOrbit",
    description:
      "How ToolOrbit handles data locally in your browser and distinguishes active behavior from future advertising or analytics.",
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
            3. Standard Static Hosting &amp; Network Logs
          </h2>
          <p>
            When you visit any website, the static hosting and CDN provider
            (such as Cloudflare Pages) processes standard HTTP request metadata,
            which may include your IP address, requested URL, timestamp, and
            user-agent header, to deliver assets reliably and mitigate abuse.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-foreground">
            4. Future Advertising &amp; Analytics Integrations (Not Yet Active)
          </h2>
          <p>
            At present, ToolOrbit serves <strong>no live advertisements</strong>{" "}
            and loads <strong>no third-party ad scripts</strong>. Advertisement
            slots remain disabled and hidden. If Google AdSense or privacy-aware
            analytics are enabled in a future release to fund free hosting:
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
              instructions prior to activating any advertising or analytics
              integration.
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
