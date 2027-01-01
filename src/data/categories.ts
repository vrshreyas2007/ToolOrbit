export type CategorySlug =
  | "pdf-tools"
  | "image-tools"
  | "calculators"
  | "general-tools";

export type CategoryIconName =
  | "FileText"
  | "Image"
  | "Calculator"
  | "Wrench";

export interface CategoryMeta {
  slug: CategorySlug;
  name: string;
  shortName: string;
  description: string;
  longDescription: string;
  iconName: CategoryIconName;
  plannedPhase: "Phase 2" | "Phase 3";
}

export const CATEGORIES: CategoryMeta[] = [
  {
    slug: "pdf-tools",
    name: "PDF Tools",
    shortName: "PDF",
    description:
      "Merge, split, rotate, extract pages, and convert JPGs to PDF locally in your browser.",
    longDescription:
      "Browser-native PDF utilities built to handle document assembly and page operations privately on your device without uploading files to external servers.",
    iconName: "FileText",
    plannedPhase: "Phase 3",
  },
  {
    slug: "image-tools",
    name: "Image Tools",
    shortName: "Image",
    description:
      "Compress, resize, and convert between JPG, PNG, and WebP formats with zero quality guesswork.",
    longDescription:
      "Client-side image optimization and format conversion powered by modern browser Canvas APIs so your photos and assets stay strictly on your device.",
    iconName: "Image",
    plannedPhase: "Phase 3",
  },
  {
    slug: "calculators",
    name: "Calculators",
    shortName: "Calculators",
    description:
      "Instant age, percentage, BMI, discount, and unit conversion calculators with clear breakdowns.",
    longDescription:
      "Accurate, distraction-free everyday calculators designed for quick math, health metrics, shopping discounts, and international unit conversions.",
    iconName: "Calculator",
    plannedPhase: "Phase 2",
  },
  {
    slug: "general-tools",
    name: "General Tools",
    shortName: "General",
    description:
      "Generate QR codes, create strong passwords, count words, format JSON, and convert text case.",
    longDescription:
      "Essential web, writing, and developer utilities that work instantaneously offline once loaded, with no tracking or account walls.",
    iconName: "Wrench",
    plannedPhase: "Phase 2",
  },
];

export function getCategoryBySlug(slug: string): CategoryMeta | undefined {
  return CATEGORIES.find((category) => category.slug === slug);
}
