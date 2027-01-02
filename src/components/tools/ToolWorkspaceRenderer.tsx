"use client";

import dynamic from "next/dynamic";
import { Card, CardContent } from "@/components/ui/card";

function ToolWorkspaceSkeleton() {
  return (
    <Card className="border border-border bg-card ring-0">
      <CardContent className="space-y-4 py-10">
        <div className="h-5 w-48 animate-pulse rounded bg-muted" />
        <div className="h-44 w-full animate-pulse rounded-xl bg-muted/70" />
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="h-16 animate-pulse rounded-xl bg-muted/60" />
          <div className="h-16 animate-pulse rounded-xl bg-muted/60" />
          <div className="h-16 animate-pulse rounded-xl bg-muted/60" />
        </div>
      </CardContent>
    </Card>
  );
}

// General Tools
const WordCounterTool = dynamic(
  () => import("./general/WordCounterTool").then((m) => m.WordCounterTool),
  { loading: () => <ToolWorkspaceSkeleton /> }
);
const TextCaseConverterTool = dynamic(
  () =>
    import("./general/TextCaseConverterTool").then(
      (m) => m.TextCaseConverterTool
    ),
  { loading: () => <ToolWorkspaceSkeleton /> }
);
const JsonFormatterTool = dynamic(
  () => import("./general/JsonFormatterTool").then((m) => m.JsonFormatterTool),
  { loading: () => <ToolWorkspaceSkeleton /> }
);
const SecurePasswordGeneratorTool = dynamic(
  () =>
    import("./general/SecurePasswordGeneratorTool").then(
      (m) => m.SecurePasswordGeneratorTool
    ),
  { loading: () => <ToolWorkspaceSkeleton /> }
);
const QrCodeGeneratorTool = dynamic(
  () =>
    import("./general/QrCodeGeneratorTool").then((m) => m.QrCodeGeneratorTool),
  { loading: () => <ToolWorkspaceSkeleton /> }
);

// Calculators
const AgeCalculatorTool = dynamic(
  () =>
    import("./calculators/AgeCalculatorTool").then((m) => m.AgeCalculatorTool),
  { loading: () => <ToolWorkspaceSkeleton /> }
);
const PercentageCalculatorTool = dynamic(
  () =>
    import("./calculators/PercentageCalculatorTool").then(
      (m) => m.PercentageCalculatorTool
    ),
  { loading: () => <ToolWorkspaceSkeleton /> }
);
const BmiCalculatorTool = dynamic(
  () =>
    import("./calculators/BmiCalculatorTool").then((m) => m.BmiCalculatorTool),
  { loading: () => <ToolWorkspaceSkeleton /> }
);
const DiscountCalculatorTool = dynamic(
  () =>
    import("./calculators/DiscountCalculatorTool").then(
      (m) => m.DiscountCalculatorTool
    ),
  { loading: () => <ToolWorkspaceSkeleton /> }
);
const UnitConverterTool = dynamic(
  () =>
    import("./calculators/UnitConverterTool").then((m) => m.UnitConverterTool),
  { loading: () => <ToolWorkspaceSkeleton /> }
);

// Image Tools (browser-only canvas APIs + lazy JSZip)
const ImageCompressorTool = dynamic(
  () =>
    import("./image/ImageCompressorTool").then((m) => m.ImageCompressorTool),
  { ssr: false, loading: () => <ToolWorkspaceSkeleton /> }
);
const ImageResizerTool = dynamic(
  () => import("./image/ImageResizerTool").then((m) => m.ImageResizerTool),
  { ssr: false, loading: () => <ToolWorkspaceSkeleton /> }
);
const JpgToPngTool = dynamic(
  () => import("./image/JpgToPngTool").then((m) => m.JpgToPngTool),
  { ssr: false, loading: () => <ToolWorkspaceSkeleton /> }
);
const PngToJpgTool = dynamic(
  () => import("./image/PngToJpgTool").then((m) => m.PngToJpgTool),
  { ssr: false, loading: () => <ToolWorkspaceSkeleton /> }
);
const WebpConverterTool = dynamic(
  () => import("./image/WebpConverterTool").then((m) => m.WebpConverterTool),
  { ssr: false, loading: () => <ToolWorkspaceSkeleton /> }
);

// PDF Tools (lazy pdf-lib, pdfjs-dist, JSZip)
const MergePdfTool = dynamic(
  () => import("./pdf/MergePdfTool").then((m) => m.MergePdfTool),
  { ssr: false, loading: () => <ToolWorkspaceSkeleton /> }
);
const SplitPdfTool = dynamic(
  () => import("./pdf/SplitPdfTool").then((m) => m.SplitPdfTool),
  { ssr: false, loading: () => <ToolWorkspaceSkeleton /> }
);
const JpgToPdfTool = dynamic(
  () => import("./pdf/JpgToPdfTool").then((m) => m.JpgToPdfTool),
  { ssr: false, loading: () => <ToolWorkspaceSkeleton /> }
);
const RotatePdfTool = dynamic(
  () => import("./pdf/RotatePdfTool").then((m) => m.RotatePdfTool),
  { ssr: false, loading: () => <ToolWorkspaceSkeleton /> }
);
const PdfPageExtractorTool = dynamic(
  () =>
    import("./pdf/PdfPageExtractorTool").then((m) => m.PdfPageExtractorTool),
  { ssr: false, loading: () => <ToolWorkspaceSkeleton /> }
);
const CompressPdfTool = dynamic(
  () => import("./pdf/CompressPdfTool").then((m) => m.CompressPdfTool),
  { ssr: false, loading: () => <ToolWorkspaceSkeleton /> }
);

export function ToolWorkspaceRenderer({ slug }: { slug: string }) {
  switch (slug) {
    case "word-counter":
      return <WordCounterTool />;
    case "text-case-converter":
      return <TextCaseConverterTool />;
    case "json-formatter":
      return <JsonFormatterTool />;
    case "secure-password-generator":
      return <SecurePasswordGeneratorTool />;
    case "qr-code-generator":
      return <QrCodeGeneratorTool />;
    case "age-calculator":
      return <AgeCalculatorTool />;
    case "percentage-calculator":
      return <PercentageCalculatorTool />;
    case "bmi-calculator":
      return <BmiCalculatorTool />;
    case "discount-calculator":
      return <DiscountCalculatorTool />;
    case "unit-converter":
      return <UnitConverterTool />;
    case "image-compressor":
      return <ImageCompressorTool />;
    case "image-resizer":
      return <ImageResizerTool />;
    case "jpg-to-png":
      return <JpgToPngTool />;
    case "png-to-jpg":
      return <PngToJpgTool />;
    case "webp-converter":
      return <WebpConverterTool />;
    case "merge-pdf":
      return <MergePdfTool />;
    case "split-pdf":
      return <SplitPdfTool />;
    case "jpg-to-pdf":
      return <JpgToPdfTool />;
    case "rotate-pdf":
      return <RotatePdfTool />;
    case "pdf-page-extractor":
      return <PdfPageExtractorTool />;
    case "compress-pdf":
      return <CompressPdfTool />;
    default:
      return null;
  }
}
