import type { Metadata } from "next";
import Link from "next/link";
import { ToolsDirectoryClient } from "@/components/tools/ToolsDirectoryClient";

export const metadata: Metadata = {
  title: "All 21 Browser Tools",
  description:
    "Browse all 21 free browser-local PDF, image, calculator, QR code, and general utility tools on ToolOrbit. No sign-up required.",
  alternates: {
    canonical: "/tools",
  },
  openGraph: {
    title: "All 21 Browser Tools | ToolOrbit",
    description:
      "Browse all 21 free browser-local PDF, image, calculator, QR code, and general utility tools on ToolOrbit.",
    url: "/tools",
  },
};

export default function AllToolsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <nav aria-label="Breadcrumb" className="mb-6 text-xs text-muted-foreground">
        <ol className="flex items-center gap-2">
          <li>
            <Link href="/" className="hover:text-foreground transition-colors">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-medium text-foreground">All Tools</li>
        </ol>
      </nav>

      <div className="mb-8 max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          All Tools
        </h1>
        <p className="mt-2 text-base text-muted-foreground">
          Explore all 21 browser-local utilities across PDF tools, image
          converters, calculators, and everyday developer or writing tools.
        </p>
      </div>

      <ToolsDirectoryClient />
    </div>
  );
}
