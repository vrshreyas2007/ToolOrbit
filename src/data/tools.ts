import { CategorySlug } from "./categories";

export type ToolStatus = "ready" | "coming-soon";

export type ToolIconName =
  | "Files"
  | "Scissors"
  | "FileImage"
  | "RotateCw"
  | "FileOutput"
  | "FileDown"
  | "Minimize2"
  | "Scaling"
  | "ImageDown"
  | "ImageUp"
  | "Sparkles"
  | "Calendar"
  | "Percent"
  | "Activity"
  | "Tag"
  | "ArrowLeftRight"
  | "QrCode"
  | "KeyRound"
  | "AlignLeft"
  | "Braces"
  | "CaseSensitive";

export interface ToolMeta {
  slug: string;
  name: string;
  shortDescription: string;
  category: CategorySlug;
  iconName: ToolIconName;
  keywords: string[];
  isPopular?: boolean;
  status: ToolStatus;
  plannedPhase: "Phase 2" | "Phase 3";
  plannedCapabilities: string[];
}

export const TOOLS: ToolMeta[] = [
  // PDF Tools (Phase 3)
  {
    slug: "merge-pdf",
    name: "Merge PDF",
    shortDescription:
      "Merge PDF online in your browser—reorder documents, set a custom filename, and combine locally.",
    category: "pdf-tools",
    iconName: "Files",
    keywords: [
      "merge pdf online",
      "combine pdf",
      "join pdf",
      "pdf merger",
      "concatenate pdf",
    ],
    isPopular: true,
    status: "ready",
    plannedPhase: "Phase 3",
    plannedCapabilities: [
      "Add multiple PDF files via drag-and-drop or file picker",
      "Reorder files before combining and set a custom output filename",
      "Merge and download locally without server uploads",
    ],
  },
  {
    slug: "split-pdf",
    name: "Split PDF",
    shortDescription:
      "Separate a multi-page PDF into individual pages or custom page ranges.",
    category: "pdf-tools",
    iconName: "Scissors",
    keywords: ["divide pdf", "cut pdf", "separate pages", "pdf splitter"],
    status: "ready",
    plannedPhase: "Phase 3",
    plannedCapabilities: [
      "Split every page into individual PDFs or specify ranges",
      "Preview page counts directly in the browser",
      "Export single files or a bundled ZIP archive locally",
    ],
  },
  {
    slug: "jpg-to-pdf",
    name: "JPG to PDF",
    shortDescription:
      "Convert JPG and PNG images to a print-ready PDF with page size, orientation, and margin options.",
    category: "pdf-tools",
    iconName: "FileImage",
    keywords: [
      "jpg to pdf",
      "image to pdf",
      "jpeg to pdf",
      "photo to pdf",
      "convert jpg to pdf",
    ],
    status: "ready",
    plannedPhase: "Phase 3",
    plannedCapabilities: [
      "Arrange image sequence before generating the PDF",
      "Choose page size (Fit, A4, Letter), orientation, and margins (None, Small, Normal)",
      "Process images locally using browser canvas and PDF assembly",
    ],
  },
  {
    slug: "rotate-pdf",
    name: "Rotate PDF",
    shortDescription:
      "Rotate all or selected PDF pages by 90, 180, or 270 degrees.",
    category: "pdf-tools",
    iconName: "RotateCw",
    keywords: ["turn pdf", "orientation", "fix upside down pdf", "landscape"],
    status: "ready",
    plannedPhase: "Phase 3",
    plannedCapabilities: [
      "Rotate all pages together or adjust specific pages",
      "Preview orientation changes before exporting",
      "Save a new PDF directly on your device",
    ],
  },
  {
    slug: "pdf-page-extractor",
    name: "PDF Page Extractor",
    shortDescription:
      "Pick and extract only the specific pages you need into a new PDF.",
    category: "pdf-tools",
    iconName: "FileOutput",
    keywords: ["extract pages", "remove pages", "select pdf pages", "subset"],
    status: "ready",
    plannedPhase: "Phase 3",
    plannedCapabilities: [
      "Visual page grid to select exact pages or ranges",
      "Create a compact PDF containing only chosen pages",
      "Zero server transmission for sensitive documents",
    ],
  },
  {
    slug: "compress-pdf",
    name: "Compress PDF",
    shortDescription:
      "Compress PDF files locally with three optimization levels while keeping text searchable.",
    category: "pdf-tools",
    iconName: "FileDown",
    keywords: [
      "compress pdf",
      "reduce pdf size",
      "shrink pdf",
      "pdf compressor",
      "optimize pdf",
    ],
    isPopular: true,
    status: "ready",
    plannedPhase: "Phase 3",
    plannedCapabilities: [
      "Three compression levels with in-place JPEG image optimization",
      "Preserves searchable text and PDF structure by default",
      "Optional page rasterization fallback for scanned or image-heavy PDFs",
    ],
  },

  // Image Tools (Phase 3)
  {
    slug: "image-compressor",
    name: "Image Compressor",
    shortDescription:
      "Compress JPG, PNG, and WebP images by quality or maximum file size in KB (1,000 B) & KiB (1,024 B).",
    category: "image-tools",
    iconName: "Minimize2",
    keywords: [
      "compress image",
      "reduce file size",
      "maximum file size",
      "compress image to 20kb",
      "compress image to 50kb",
      "compress image to 100kb",
      "compress image to 200kb",
    ],
    isPopular: true,
    status: "ready",
    plannedPhase: "Phase 3",
    plannedCapabilities: [
      "Manual quality slider and maximum file size presets (20 KB–500 KB or custom) in KB (1,000 B) & KiB (1,024 B)",
      "Supports JPG, PNG, and WebP browser compression",
      "Instant local download with before/after size and dimension comparison",
    ],
  },
  {
    slug: "image-resizer",
    name: "Image Resizer",
    shortDescription:
      "Resize images with an online Image Resizer by pixels, percentage, or common dimension presets.",
    category: "image-tools",
    iconName: "Scaling",
    keywords: [
      "image resizer",
      "resize image",
      "dimension presets",
      "width height",
      "scale photo",
    ],
    status: "ready",
    plannedPhase: "Phase 3",
    plannedCapabilities: [
      "Custom width and height inputs with optional aspect lock",
      "Common dimension presets and percentage scaling (25%, 50%, 75%, 150%)",
      "High-quality browser Canvas resampling",
    ],
  },
  {
    slug: "jpg-to-png",
    name: "JPG to PNG",
    shortDescription:
      "Convert JPEG photos into lossless PNG images right inside your browser.",
    category: "image-tools",
    iconName: "ImageDown",
    keywords: ["jpeg to png", "image converter", "lossless png"],
    status: "ready",
    plannedPhase: "Phase 3",
    plannedCapabilities: [
      "Instant client-side conversion from JPG/JPEG to PNG",
      "Batch support for multiple images",
      "Preserves original image resolution",
    ],
  },
  {
    slug: "png-to-jpg",
    name: "PNG to JPG",
    shortDescription:
      "Convert PNG graphics to lightweight JPG files with customizable background fill.",
    category: "image-tools",
    iconName: "ImageUp",
    keywords: ["png to jpeg", "transparent to white", "image converter"],
    status: "ready",
    plannedPhase: "Phase 3",
    plannedCapabilities: [
      "Adjustable JPEG quality output",
      "Custom solid background color for transparent PNG areas",
      "Browser-local processing with instant download",
    ],
  },
  {
    slug: "webp-converter",
    name: "WebP Converter",
    shortDescription:
      "Convert images to or from modern WebP format for smaller web payloads.",
    category: "image-tools",
    iconName: "Sparkles",
    keywords: ["to webp", "webp to png", "webp to jpg", "next gen format"],
    status: "ready",
    plannedPhase: "Phase 3",
    plannedCapabilities: [
      "Convert JPG/PNG to WebP or WebP back to JPG/PNG",
      "Quality slider and file size savings readout",
      "100% browser-based Canvas conversion",
    ],
  },

  // Calculators (Phase 2)
  {
    slug: "age-calculator",
    name: "Age Calculator",
    shortDescription:
      "Calculate exact age in years, months, days, and see your next birthday countdown.",
    category: "calculators",
    iconName: "Calendar",
    keywords: ["birthday", "date of birth", "dob", "exact age", "days alive"],
    status: "ready",
    plannedPhase: "Phase 2",
    plannedCapabilities: [
      "Exact breakdown in years, months, and days",
      "Total weeks, days, and hours elapsed",
      "Calculate age as of today or any target date",
    ],
  },
  {
    slug: "percentage-calculator",
    name: "Percentage Calculator",
    shortDescription:
      "Solve percentage of a number, percentage change, and ratio calculations effortlessly.",
    category: "calculators",
    iconName: "Percent",
    keywords: ["percent", "percentage increase", "percentage decrease", "ratio"],
    isPopular: true,
    status: "ready",
    plannedPhase: "Phase 2",
    plannedCapabilities: [
      "What is X% of Y?",
      "X is what percent of Y?",
      "Percentage increase or decrease between two values",
    ],
  },
  {
    slug: "bmi-calculator",
    name: "BMI Calculator",
    shortDescription:
      "Compute Body Mass Index using Metric or Imperial units with standard category ranges.",
    category: "calculators",
    iconName: "Activity",
    keywords: ["body mass index", "weight height", "metric imperial", "health"],
    status: "ready",
    plannedPhase: "Phase 2",
    plannedCapabilities: [
      "Switch seamlessly between Metric (kg/cm) and Imperial (lb/ft-in)",
      "Clear visual BMI category indicator",
      "Reference healthy weight range for height",
    ],
  },
  {
    slug: "discount-calculator",
    name: "Discount Calculator",
    shortDescription:
      "Find the final sale price, total savings, and optional sales tax in seconds.",
    category: "calculators",
    iconName: "Tag",
    keywords: ["sale price", "savings", "coupon", "percent off", "tax"],
    status: "ready",
    plannedPhase: "Phase 2",
    plannedCapabilities: [
      "Calculate discounted price and amount saved",
      "Support stacked discounts or optional tax percentage",
      "Works with any currency cleanly",
    ],
  },
  {
    slug: "unit-converter",
    name: "Unit Converter",
    shortDescription:
      "Convert length, weight, temperature, area, volume, speed, and data storage units.",
    category: "calculators",
    iconName: "ArrowLeftRight",
    keywords: ["metric imperial", "kg to lbs", "cm to inches", "celsius fahrenheit"],
    status: "ready",
    plannedPhase: "Phase 2",
    plannedCapabilities: [
      "Multi-category unit switcher with instant bidirectional updates",
      "Swap From/To units in one click",
      "High-precision numeric formatting",
    ],
  },

  // General Tools (Phase 2)
  {
    slug: "qr-code-generator",
    name: "QR Code Generator",
    shortDescription:
      "QR Code Generator for URLs, text, and Wi-Fi with custom colors, size, error correction, and PNG or SVG export.",
    category: "general-tools",
    iconName: "QrCode",
    keywords: [
      "qr code generator",
      "qr code",
      "barcode",
      "url qr",
      "svg qr code",
      "wifi qr",
    ],
    isPopular: true,
    status: "ready",
    plannedPhase: "Phase 2",
    plannedCapabilities: [
      "Real-time QR preview for URLs, plain text, or Wi-Fi credentials",
      "Customize size, foreground/background colors, and error correction",
      "Download sharp PNG or scalable SVG locally",
    ],
  },
  {
    slug: "secure-password-generator",
    name: "Secure Password Generator",
    shortDescription:
      "Generate cryptographically random passwords locally using the Web Crypto API.",
    category: "general-tools",
    iconName: "KeyRound",
    keywords: ["password", "random password", "csprng", "strong password"],
    isPopular: true,
    status: "ready",
    plannedPhase: "Phase 2",
    plannedCapabilities: [
      "Uses window.crypto.getRandomValues() for cryptographic randomness",
      "Configurable length and character sets (uppercase, lowercase, numbers, symbols)",
      "Entropy-based strength feedback and one-click copy",
    ],
  },
  {
    slug: "word-counter",
    name: "Word Counter",
    shortDescription:
      "Count words, characters, sentences, paragraphs, and estimated reading time.",
    category: "general-tools",
    iconName: "AlignLeft",
    keywords: ["character count", "reading time", "text stats", "essay length"],
    status: "ready",
    plannedPhase: "Phase 2",
    plannedCapabilities: [
      "Live word, character (with and without spaces), sentence, and paragraph counts",
      "Estimated reading and speaking durations",
      "No text is ever transmitted or stored remotely",
    ],
  },
  {
    slug: "json-formatter",
    name: "JSON Formatter",
    shortDescription:
      "JSON Formatter Online to format, validate, minify, and sort JSON with line-and-column error details.",
    category: "general-tools",
    iconName: "Braces",
    keywords: [
      "json formatter online",
      "json formatter",
      "json beautifier",
      "json validator",
      "minify json",
      "lint json",
    ],
    isPopular: true,
    status: "ready",
    plannedPhase: "Phase 2",
    plannedCapabilities: [
      "Format with 2-space or 4-space indentation, minify, and sort keys",
      "Strict syntax validation with line-and-column error feedback",
      "One-click copy or download formatted .json file",
    ],
  },
  {
    slug: "text-case-converter",
    name: "Text Case Converter",
    shortDescription:
      "Transform text between UPPERCASE, lowercase, Title Case, camelCase, and snake_case.",
    category: "general-tools",
    iconName: "CaseSensitive",
    keywords: ["uppercase", "lowercase", "title case", "camelcase", "snake case"],
    status: "ready",
    plannedPhase: "Phase 2",
    plannedCapabilities: [
      "Convert to Sentence case, Title Case, UPPERCASE, and lowercase",
      "Developer cases: camelCase, PascalCase, snake_case, and kebab-case",
      "Instant one-click copy",
    ],
  },
];

export function getToolBySlug(slug: string): ToolMeta | undefined {
  return TOOLS.find((tool) => tool.slug === slug);
}

export function getToolsByCategory(category: CategorySlug): ToolMeta[] {
  return TOOLS.filter((tool) => tool.category === category);
}

export function getPopularTools(): ToolMeta[] {
  return TOOLS.filter((tool) => tool.isPopular);
}
