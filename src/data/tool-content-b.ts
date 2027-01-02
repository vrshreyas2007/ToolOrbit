import type { ToolSeoContentData } from "@/lib/tool-content-types";

export const TOOL_CONTENT_B: Record<string, ToolSeoContentData> = {
  "image-compressor": {
    seoTitle: "Compress Images to a Maximum File Size (20 KB–500 KB+)",
    seoDescription:
      "Compress JPG, PNG, and WebP images locally using manual quality or maximum file size presets (20 KB–500 KB or custom) in KB (1,000 bytes) or KiB (1,024 bytes).",
    overview:
      "ToolOrbit's Image Compressor reduces JPG, PNG, and WebP file sizes locally inside your browser using HTML5 Canvas. Choose Manual Quality for direct slider control, or switch to Maximum File Size (20 KB, 50 KB, 100 KB, 200 KB, 500 KB, or a custom cap) and pick decimal KB (1,000 bytes) or binary KiB (1,024 bytes) units so outputs stay within portal upload limits without leaving your device.",
    howToSteps: [
      "Drop or select up to 20 JPG, PNG, or WebP images (30 MB maximum per file).",
      "Choose Manual Quality (10%–100% slider) or Maximum File Size (pick 20 KB–500 KB or a custom limit, and select KB [1,000 B] or KiB [1,024 B]), then pick Keep Original, JPEG, or WebP.",
      "Review each file's resulting size, percentage saved, and output dimensions, then download individually or click Download All (.zip).",
    ],
    examples: [
      {
        title: "Keep an application photo under a 50 KB maximum file size",
        input:
          "portrait-photo.jpg (1.4 MB, 1800×2400 px), Maximum File Size: 50 KB (50,000 bytes), Format: JPEG",
        output:
          "portrait-photo-compressed.jpg (under 50 KB, with quality and dimensions adjusted automatically)",
      },
      {
        title: "Meet a 100 KiB portal limit for a product photo or screenshot",
        input:
          "product-shot.png (2.2 MB, 1920×1080 px), Maximum File Size: 100 KiB (102,400 bytes), Format: WebP",
        output:
          "product-shot-compressed.webp (at or below 100 KiB while preserving high resolution)",
      },
    ],
    assumptions: [
      "Supports JPG/JPEG, PNG, and WebP inputs up to 30 MB per file (20 files per batch), with Maximum File Size targets in decimal KB (1,000 bytes) or binary KiB (1,024 bytes).",
      "KB (1,000 bytes) matches SI metric units used by macOS and many web upload forms, while KiB (1,024 bytes) matches binary IEC units used by Windows Explorer's traditional KB readout.",
      "In Maximum File Size mode, the compressor optimizes encoding quality at your original resolution first and only scales dimensions proportionally if quality alone cannot stay under the cap.",
    ],
    limitations: [
      "Extremely small custom maximums (such as 1 KB–5 KB on detailed photos) may be unachievable above the 32 px practical floor; when a cap cannot be met, the closest achievable result is shown with a clear notice.",
      "PNG output from HTML5 Canvas is lossless, so switching Output Format to JPEG or WebP is recommended when targeting small maximum file sizes; EXIF and ICC metadata are also stripped during Canvas re-encoding.",
      "Already heavily compressed JPEGs may show little size reduction—or slightly increase in bytes—if Manual Quality is set to 95%–100%.",
    ],
    faqs: [
      {
        question: "What is the difference between KB (1,000 bytes) and KiB (1,024 bytes)?",
        answer:
          "Decimal KB equals 1,000 bytes per kilobyte (used by SI standards, macOS, and many web forms), whereas binary KiB equals 1,024 bytes per kibibyte (matching Windows file properties). Switching between KB and KiB lets you match the exact unit your upload portal checks.",
      },
      {
        question: "Why couldn't a PNG image fit under a 20 KB or 50 KB maximum file size?",
        answer:
          "Browser Canvas exports PNG as a lossless format, so it cannot apply lossy compression to shrink bytes. Switching the Output Format to JPEG or WebP lets the compressor meet tight maximum file size limits at much larger dimensions.",
      },
      {
        question: "How does Maximum File Size mode preserve sharpness, and are photos uploaded?",
        answer:
          "It searches for the highest encoding quality that stays at or below your cap at full original dimensions first, only scaling width and height down if needed. All processing and ZIP packaging run locally inside your browser tab.",
      },
    ],
    relatedSlugs: ["image-resizer", "webp-converter", "compress-pdf"],
  },

  "image-resizer": {
    seoTitle: "Image Resizer — Resize by Exact Pixels, Presets & Percentage",
    seoDescription:
      "Resize JPG, PNG, WebP, GIF, and BMP images locally with exact pixel inputs, aspect ratio lock, common dimension presets, and 25%–150% scaling in your browser.",
    overview:
      "ToolOrbit's Image Resizer scales images to exact pixel dimensions, common dimension presets, or percentage presets locally using HTML5 Canvas high-quality resampling. As you adjust width, height, aspect-ratio lock, or output format, the browser renders an updated preview and reports the resulting file size right away. Everything stays inside your browser memory without uploading source artwork or photos.",
    howToSteps: [
      "Drop or choose a JPG, PNG, WebP, GIF, or BMP image (up to 30 MB) to read its original pixel dimensions.",
      "Pick a common dimension preset (such as HD, Full HD, or square social dimensions), enter custom Width (px) and Height (px) values with Aspect Ratio Locked or Unlocked, or click a Percentage Preset (25%, 50%, 75%, or 150%).",
      "Pick an Output Format (Original, PNG, JPEG, or WebP) and quality slider value if applicable, then click Download Resized Image.",
    ],
    examples: [
      {
        title: "Scale a 4K wallpaper down using a Full HD dimension preset",
        input:
          "landscape.jpg (3840×2160 px), Common Preset: 1920×1080 (Full HD) or Width set to 1920 px with Aspect Ratio Locked",
        output:
          "landscape-1920x1080.jpg (1920×1080 px) ready for web banners or slides",
      },
      {
        title: "Resize a graphic using square preset or 50% percentage scaling",
        input:
          "app-mockup.png (1200×900 px), 50% preset (or 1080×1080 social preset), Output Format set to WebP at 90% quality",
        output:
          "app-mockup-600x450.webp (600×450 px) ready for lightweight web embedding",
      },
    ],
    assumptions: [
      "Accepts JPG, PNG, WebP, GIF, and BMP inputs up to 30 MB and supports output dimensions from 1×1 px up to 10,000×10,000 px.",
      "Outputs are encoded as PNG (lossless), JPEG (lossy, white background fill for transparency), or WebP (lossy with alpha support).",
      "GIF and BMP inputs map to lossless PNG when Output Format is left on Original, because browsers export Canvas data as PNG, JPEG, or WebP.",
    ],
    limitations: [
      "Upscaling a small image (such as using the 150% preset or entering larger dimensions) interpolates existing pixels and cannot recover lost sharpness.",
      "Animated GIFs or animated WebPs are flattened to a single static frame when drawn onto an HTML5 2D Canvas.",
      "Embedded EXIF orientation tags and camera metadata are removed during Canvas re-encoding.",
    ],
    faqs: [
      {
        question: "How does Aspect Ratio Locked work when I type a width or height?",
        answer:
          "When locked, changing either Width or Height automatically recalculates the other field using your image's original aspect ratio so the output never stretches or squashes.",
      },
      {
        question: "Why is the maximum dimension capped at 10,000 pixels?",
        answer:
          "Browsers enforce strict memory and surface-size caps on HTML5 Canvas elements. Keeping dimensions within 10,000×10,000 px prevents tab crashes across desktop and mobile browsers.",
      },
      {
        question: "Does resizing a PNG keep its transparent background?",
        answer:
          "Yes, as long as you export as PNG (or Original for a PNG file) or WebP. Choosing JPEG replaces transparent pixels with a solid white fill.",
      },
    ],
    relatedSlugs: ["image-compressor", "png-to-jpg", "jpg-to-pdf"],
  },

  "jpg-to-png": {
    seoTitle: "Convert JPG to Lossless PNG Locally in Your Browser",
    seoDescription:
      "Turn JPG and JPEG photos into lossless PNG images directly in your browser. Batch convert up to 20 files with instant previews and ZIP download.",
    overview:
      "ToolOrbit's JPG to PNG converter decodes JPEG photos and re-encodes them as lossless PNG images entirely on your device via HTML5 Canvas. Because conversion runs in browser memory rather than on a backend queue, you get immediate previews, original pixel dimensions, and optional multi-file ZIP bundling without sending personal photos anywhere.",
    howToSteps: [
      "Drop or browse one or more JPG/JPEG images (up to 20 files, 30 MB each) into the upload area.",
      "Wait briefly while your browser decodes each JPEG and renders a lossless PNG copy at the original width and height.",
      "Inspect the output previews and file sizes, then download individual PNGs or click Download All (.zip).",
    ],
    examples: [
      {
        title: "Convert a scanned document photo for lossless editing",
        input: "signed-form.jpg (420 KB, 1654×2339 px)",
        output: "signed-form.png (1654×2339 px) encoded as lossless PNG without further JPEG compression artifacts",
      },
      {
        title: "Batch convert product shots for a design deck",
        input: "5 JPEG product photos (each ~800 KB)",
        output: "5 matching .png files bundled into toolorbit-jpg-to-png.zip",
      },
    ],
    assumptions: [
      "Accepts JPG and JPEG images up to 30 MB per file and 20 files per batch.",
      "Output PNG files preserve the exact natural pixel width and height of each source JPEG.",
      "PNG encoding via HTML5 Canvas is always lossless, so no quality slider is needed.",
    ],
    limitations: [
      "Converting a lossy JPG to PNG prevents future re-compression loss, but it cannot restore detail already discarded when the original JPEG was saved.",
      "Lossless PNG files are typically noticeably larger in bytes than the original JPEG photographs.",
      "Camera EXIF metadata (such as GPS coordinates and lens tags) is stripped when Canvas exports the PNG.",
    ],
    faqs: [
      {
        question: "Why is the converted PNG file larger than my original JPG?",
        answer:
          "JPEG uses lossy compression tailored for photographs, while PNG uses lossless compression that keeps every pixel value exact. Photographic images almost always take more bytes in PNG format.",
      },
      {
        question: "Will converting JPG to PNG make my photo transparent?",
        answer:
          "No. A JPEG contains no transparency (alpha) channel, so the resulting PNG will still have a solid opaque background unless you edit it afterward.",
      },
      {
        question: "How many JPGs can I convert at once?",
        answer:
          "You can queue up to 20 JPG or JPEG files per batch, up to 30 MB per file, and download them individually or together as a ZIP archive.",
      },
    ],
    relatedSlugs: ["png-to-jpg", "image-resizer", "webp-converter"],
  },

  "png-to-jpg": {
    seoTitle: "Convert PNG to JPG with Custom Background Fill",
    seoDescription:
      "Convert transparent PNG graphics to lightweight JPG files locally. Pick a custom background fill color, adjust JPEG quality, and save files or a ZIP.",
    overview:
      "ToolOrbit's PNG to JPG converter transforms heavy PNG graphics and screenshots into compact JPEG files directly inside your browser using HTML5 Canvas. Since the JPEG format does not support transparency, the tool paints your chosen solid background fill (White, Black, Slate, or any custom hex color) behind transparent pixels before encoding at your selected quality level.",
    howToSteps: [
      "Set the JPEG Quality slider (50%–100%) and choose a Background Fill color preset (White, Black, Slate) or pick a custom hex color.",
      "Drop or select up to 20 PNG images (up to 30 MB each) to process them locally right away.",
      "Compare the live JPEG previews and byte-size savings, then download single JPGs or click Download All (.zip).",
    ],
    examples: [
      {
        title: "Flatten a transparent logo onto a white card background",
        input: "brand-mark.png (180 KB with alpha transparency), Background Fill: #FFFFFF, JPEG Quality: 90%",
        output: "brand-mark.jpg (approx. 45 KB) with clean white margins instead of black transparent regions",
      },
      {
        title: "Shrink a batch of desktop screenshots for email",
        input: "6 PNG screenshots (total 8.4 MB), Background Fill: #F1F5F9, JPEG Quality: 80%",
        output: "6 lightweight .jpg files packaged into toolorbit-png-to-jpg.zip",
      },
    ],
    assumptions: [
      "Accepts PNG files up to 30 MB each and up to 20 files per batch.",
      "Uses lossy JPEG encoding controlled by the 50%–100% quality slider (default 90%).",
      "Transparent or semi-transparent pixels are composited over the selected solid background color before saving.",
    ],
    limitations: [
      "JPEG is a lossy format without an alpha channel, so transparency is permanently flattened and sharp edges or small text may show mild compression artifacts at lower quality settings.",
      "EXIF and PNG text chunks are stripped during browser Canvas conversion.",
      "Very large PNG dimensions or large batches of high-resolution files may take extra memory on mobile devices.",
    ],
    faqs: [
      {
        question: "Why does PNG to JPG ask for a background fill color?",
        answer:
          "The JPEG standard does not support transparent pixels. Without a background fill, transparent areas often render solid black; painting your chosen color first keeps logos and icons looking clean.",
      },
      {
        question: "Can I change the background color or quality after uploading PNGs?",
        answer:
          "Yes. Any adjustment to the JPEG Quality slider or Background Fill color automatically re-renders your queued PNGs in the browser so you can compare the updated previews.",
      },
      {
        question: "Will converting PNG to JPG always reduce the file size?",
        answer:
          "For screenshots, photos, and detailed graphics, JPEG is usually much smaller than PNG. However, simple flat-color graphics at 100% JPEG quality may occasionally compress less efficiently than PNG.",
      },
    ],
    relatedSlugs: ["jpg-to-png", "image-compressor", "jpg-to-pdf"],
  },

  "webp-converter": {
    seoTitle: "WebP Image Converter for JPG, PNG, and WebP Files",
    seoDescription:
      "Convert JPG or PNG images to WebP for smaller files, or turn WebP back into PNG or JPG locally using HTML5 Canvas with quality and batch ZIP export.",
    overview:
      "ToolOrbit's WebP Converter works in both directions inside your browser: convert JPG and PNG assets into compact WebP files for faster websites, or convert WebP images back into widely compatible PNG or JPG files. Powered by HTML5 Canvas and client-side ZIP packaging, it lets you tune quality, pick a background fill for JPG exports, and inspect exact byte savings before downloading.",
    howToSteps: [
      "Choose a Target Format (To WebP, To PNG, or To JPG) and adjust the Quality slider (10%–100%) or Background Fill color when converting to JPG.",
      "Drop or select up to 20 JPG, PNG, or WebP images (up to 30 MB each); if your first upload contains only WebP files, the target automatically switches to PNG.",
      "Review the converted previews and size-change badges, then save individual images or click Download All (.zip).",
    ],
    examples: [
      {
        title: "Convert PNG hero illustrations to WebP for a landing page",
        input: "hero-art.png (1.4 MB, transparent background), Target Format: To WebP, Quality: 85%",
        output: "hero-art.webp with preserved transparency at a fraction of the PNG payload",
      },
      {
        title: "Convert a downloaded WebP image to PNG for legacy software",
        input: "product-shot.webp (190 KB), Target Format: To PNG",
        output: "product-shot.png encoded losslessly for editors or portals that do not accept WebP",
      },
    ],
    assumptions: [
      "Supports JPG, PNG, and WebP inputs up to 30 MB per file and 20 files per batch.",
      "To WebP and To JPG use the adjustable quality slider (10%–100%), while To PNG exports losslessly without applying the quality slider.",
      "Alpha transparency is preserved when exporting to WebP or PNG, and filled with the selected background color when exporting to JPG.",
    ],
    limitations: [
      "Animated WebP files are converted as a single static frame because HTML5 2D Canvas renders one frame at a time.",
      "Browser WebP encoding quality and compression ratio depend on your browser's built-in codec implementation.",
      "EXIF metadata and embedded ICC profiles are discarded during Canvas re-encoding.",
    ],
    faqs: [
      {
        question: "Why did Target Format switch to PNG when I dropped a WebP file?",
        answer:
          "If your first batch contains only WebP images while the default To WebP option is active, the tool automatically switches to To PNG as a shortcut so you do not convert WebP into WebP by mistake.",
      },
      {
        question: "Should I convert WebP to PNG or JPG?",
        answer:
          "Pick To PNG if your WebP image has transparent areas, sharp UI text, or needs lossless quality. Pick To JPG for photographs when you want smaller files and broad compatibility.",
      },
      {
        question: "Does WebP keep transparent backgrounds?",
        answer:
          "Yes. Converting a transparent PNG to WebP preserves the alpha channel in modern browsers.",
      },
    ],
    relatedSlugs: ["image-compressor", "png-to-jpg", "jpg-to-png"],
  },

  "merge-pdf": {
    seoTitle: "Merge PDF Online — Combine & Reorder PDFs With Custom Filename",
    seoDescription:
      "Merge PDF online directly in your browser using pdf-lib. Preview page counts, reorder PDF documents, enter a custom output filename, and download privately.",
    overview:
      "ToolOrbit's Merge PDF Online tool joins multiple PDF documents into a single file directly inside your browser using `pdf-lib`. Each file is parsed locally in memory so you can verify page counts, reorder documents from top to bottom, set a custom output filename, and export a combined PDF without sending contracts, invoices, or personal records to any server.",
    howToSteps: [
      "Drop or choose at least two PDF files (up to 50 MB each) into the upload zone.",
      "Review page counts, reorder your PDFs from top to bottom using the Up, Down, or Remove controls, and enter an optional custom output filename.",
      "Click Merge PDF to assemble the combined document locally and trigger an instant download.",
    ],
    examples: [
      {
        title: "Combine monthly receipts with a custom output filename",
        input:
          "cover-sheet.pdf (1 page), hotel-bill.pdf (2 pages), flight-receipt.pdf (1 page) · Output filename: q1-expense-report.pdf",
        output:
          "q1-expense-report.pdf (4 pages total) combined in exact top-to-bottom order",
      },
      {
        title: "Reorder and assemble a client proposal packet",
        input:
          "pricing-appendix.pdf (3 pages) moved below proposal-overview.pdf (6 pages) · Output filename: acme-proposal-final.pdf",
        output:
          "acme-proposal-final.pdf (9 pages) created locally without uploading",
      },
    ],
    assumptions: [
      "Accepts standard PDF files up to 50 MB per file; requires at least 2 files to merge.",
      "Pages are copied in order with their original dimensions, vector text, and embedded graphics preserved by pdf-lib.",
      "You can specify a custom output filename before merging (defaulting to the first file's base name with a -merged.pdf suffix).",
    ],
    limitations: [
      "Password-protected or encrypted PDFs cannot be loaded or merged until you unlock them first.",
      "Very large multi-hundred-page PDFs or heavy scanned documents may exceed available browser tab RAM during assembly.",
      "Interactive form fields, digital signatures, or complex document-level outlines may not carry over identically when pages are copied across documents.",
    ],
    faqs: [
      {
        question: "How do I change the order of PDFs before merging?",
        answer:
          "Use the Up and Down arrow buttons on each queued file row. Files are combined from top (#1) to bottom in the order shown.",
      },
      {
        question: "Can I merge a password-protected PDF?",
        answer:
          "No. For security and browser compatibility reasons, encrypted PDFs must have their password removed before `pdf-lib` can read and copy their pages.",
      },
      {
        question: "Does merging reduce the text sharpness or image quality of my PDFs?",
        answer:
          "No. `pdf-lib` copies the underlying PDF page objects directly rather than rasterizing them, so vector text and original image resolution stay intact.",
      },
    ],
    relatedSlugs: ["compress-pdf", "split-pdf", "pdf-page-extractor"],
  },

  "split-pdf": {
    seoTitle: "Split PDF by Individual Pages or Custom Ranges",
    seoDescription:
      "Separate a multi-page PDF into single-page files or custom page ranges locally in your browser. Preview pages and export one PDF or a bundled ZIP archive.",
    overview:
      "ToolOrbit's Split PDF tool breaks a multi-page PDF into smaller documents locally using `pdf-lib` for page extraction and `pdfjs-dist` for visual thumbnail previews. You can either split every page into its own standalone PDF or enter comma-separated custom ranges—such as `1-3, 4-6, 8`—and export either a single PDF or a local ZIP bundle via JSZip.",
    howToSteps: [
      "Drop or select a single PDF file (up to 50 MB) to load its page count and preview thumbnails.",
      "Choose Split Mode: Extract every page as separate PDF, or Custom page ranges.",
      "If using Custom page ranges, enter comma-separated pages or ranges (for example: 1-3, 4-6) and click Split PDF to download.",
    ],
    examples: [
      {
        title: "Break a 10-page scanned packet into individual pages",
        input: "onboarding-packet.pdf (10 pages, 4.2 MB), Mode: Extract every page as separate PDF",
        output: "onboarding-packet-split.zip containing 10 files (onboarding-packet-page-01.pdf through page-10.pdf)",
      },
      {
        title: "Split a report into two chapter PDFs",
        input: "annual-report.pdf (14 pages), Mode: Custom page ranges set to \"1-6, 7-14\"",
        output: "annual-report-split.zip containing annual-report-pages-1-6.pdf and annual-report-pages-7-14.pdf",
      },
    ],
    assumptions: [
      "Accepts one PDF file at a time up to 50 MB.",
      "Entering a single range downloads one PDF file directly; splitting into multiple pages or multiple ranges bundles outputs into a .zip archive.",
      "Visual thumbnail previews render up to the first 18 pages with pdfjs-dist, while splitting works across the full page count.",
    ],
    limitations: [
      "Encrypted or password-protected PDFs cannot be opened or split without removing the password first.",
      "Splitting documents with hundreds of high-resolution pages into individual files in one pass can consume substantial browser memory while building the ZIP archive.",
      "If you only want a single subset of pages combined into one document (like pages 2, 5, and 9 together), PDF Page Extractor is usually faster.",
    ],
    faqs: [
      {
        question: "What is the difference between Split PDF and PDF Page Extractor?",
        answer:
          "Split PDF creates multiple output files—one per page or one per comma-separated range—and zips them when there are two or more outputs. PDF Page Extractor lets you pick specific pages and save them together into one new PDF.",
      },
      {
        question: "How should I format custom page ranges?",
        answer:
          "Separate each output PDF with a comma using page numbers or hyphenated ranges, such as `1-3, 4-6, 8`. Backwards ranges (like `5-2`) or pages beyond the document's total count are rejected with a clear error.",
      },
      {
        question: "Are thumbnail previews required for splitting to work?",
        answer:
          "No. Previews are capped at the first 18 pages to keep the page fast, and even if a PDF fails to render thumbnails, `pdf-lib` can still split all pages accurately.",
      },
    ],
    relatedSlugs: ["pdf-page-extractor", "merge-pdf", "rotate-pdf"],
  },

  "jpg-to-pdf": {
    seoTitle: "JPG to PDF Converter — Page Sizes, Orientation & Margins",
    seoDescription:
      "Convert JPG and PNG images into a multi-page PDF locally in your browser. Reorder images, pick A4, Letter, or Fit sizing, choose None, Small, or Normal margins, and download.",
    overview:
      "ToolOrbit's JPG to PDF converter turns one or more JPG or PNG images into a clean, print-ready PDF directly in your browser using `pdf-lib` (with HTML5 Canvas fallback if an image needs JPEG normalization). You can reorder images, select A4, Letter, or Fit to Image page sizing, switch Portrait or Landscape orientation, pick None, Small, or Normal page margins, and download without uploading files.",
    howToSteps: [
      "Drop or choose one or more JPG, JPEG, or PNG images (up to 50 MB each) into the dropzone.",
      "Choose your Page Size (Fit to Image, A4, or Letter), Orientation (Portrait or Landscape), and Page Margins (None, Small, or Normal).",
      "Reorder images using the Up and Down buttons, then click Convert to PDF to build and download your document.",
    ],
    examples: [
      {
        title: "Turn receipt photos into an A4 PDF with Normal margins",
        input:
          "3 JPG receipt photos, Page Size: A4, Orientation: Portrait, Page Margins: Normal",
        output:
          "toolorbit-images.pdf with 3 A4 portrait pages, each receipt centered inside clean print margins",
      },
      {
        title: "Export full-bleed photos or PNG mocks with Small or None margins",
        input:
          "wireframe-screen.png (1440×900 px), Page Size: A4 Landscape (Margin: None) or Fit to Image",
        output:
          "wireframe-screen.pdf sized cleanly edge-to-edge without extra white borders",
      },
    ],
    assumptions: [
      "Accepts JPG, JPEG, and PNG files up to 50 MB each.",
      "Supports three page sizing modes: Fit to Image (matches each image's pixel dimensions), A4 (210 × 297 mm), and US Letter (8.5 × 11 in) with Portrait or Landscape orientation.",
      "A4 and Letter pages support None, Small, and Normal margin presets, centering each image proportionally without cropping.",
    ],
    limitations: [
      "Embedding dozens of multi-megabyte camera photos at once increases browser RAM usage and produces a proportionally large PDF.",
      "In Fit to Image mode, Orientation is disabled because each PDF page automatically matches that image's own width and height.",
      "If you want a smaller PDF file size, compress or resize huge photos with Image Compressor or Image Resizer before converting.",
    ],
    faqs: [
      {
        question: "Should I pick Fit to Image, A4, or Letter?",
        answer:
          "Pick A4 or Letter if you plan to print the PDF or share a uniform document where every page has the same dimensions. Pick Fit to Image when you want each page sized to the exact dimensions of its image with no margins.",
      },
      {
        question: "Can I mix JPG and PNG images in the same PDF?",
        answer:
          "Yes. The dropzone accepts JPG, JPEG, and PNG files together, and `pdf-lib` embeds each image onto its own page in the order you arrange.",
      },
      {
        question: "How can I keep the generated PDF file size smaller?",
        answer:
          "Run high-resolution photos through ToolOrbit's Image Compressor or Image Resizer first, then drop the smaller images into JPG to PDF.",
      },
    ],
    relatedSlugs: ["image-compressor", "image-resizer", "merge-pdf"],
  },

  "rotate-pdf": {
    seoTitle: "Rotate All or Selected PDF Pages Locally by 90°",
    seoDescription:
      "Fix sideways or upside-down PDF pages directly in your browser. Rotate every page or individual pages by 90°, 180°, or 270° with live thumbnail previews.",
    overview:
      "ToolOrbit's Rotate PDF tool fixes sideways or upside-down pages inside your browser using `pdfjs-dist` to render page thumbnails and `pdf-lib` to update each page's rotation metadata cleanly. You can apply global +90°, 180°, or 270° turns across the whole file or click individual page cards for cumulative 90° adjustments without altering text quality or uploading sensitive documents.",
    howToSteps: [
      "Drop or select a single PDF file (up to 50 MB) to load its page grid and thumbnail previews.",
      "Click +90°, 180°, or 270° in the Rotate All toolbar, or click Rotate +90° on individual page cards for cumulative 90° adjustments.",
      "Verify the rotated thumbnail previews and click Apply & Download Rotated PDF to save the updated document (or Reset Angles to revert).",
    ],
    examples: [
      {
        title: "Fix an entire scanned contract scanned upside down",
        input: "signed-lease.pdf (4 pages), Rotate All: 180° clicked once",
        output: "signed-lease-rotated.pdf with all 4 pages rotated 180° upright",
      },
      {
        title: "Turn only two landscape charts inside a portrait report",
        input: "quarterly-deck.pdf (12 pages), Pages 5 and 9 clicked once each (+90°)",
        output: "quarterly-deck-rotated.pdf with pages 5 and 9 rotated 90° and all other pages untouched",
      },
    ],
    assumptions: [
      "Accepts one PDF file at a time up to 50 MB.",
      "Rotations are applied in cumulative 90° increments (adding to each page's existing PDF rotation angle) via pdf-lib without re-rasterizing text.",
      "Visual thumbnails are rendered for up to the first 60 pages; pages beyond 60 still appear as numbered cards and can be rotated normally.",
    ],
    limitations: [
      "Password-protected or encrypted PDFs cannot be opened or rotated until unlocked first.",
      "Only right-angle rotations (90°, 180°, and 270°) are supported; arbitrary skew straightening (such as a 2° crooked scan) is not supported.",
      "Very large PDFs with hundreds of complex vector pages can take a few seconds to render thumbnails on slower devices.",
    ],
    faqs: [
      {
        question: "What happens if I click +90° more than once?",
        answer:
          "Rotations are cumulative: clicking a page card or the +90° button repeatedly steps through +90°, +180°, +270°, and back to 0° (original orientation).",
      },
      {
        question: "Can I rotate a 100-page PDF if thumbnails stop at 60 pages?",
        answer:
          "Yes. Visual previews are capped at the first 60 pages for smooth browser performance, while numbered page cards and the Rotate All toolbar still update every page in the document.",
      },
      {
        question: "Does rotating a PDF reduce text or image clarity?",
        answer:
          "No. `pdf-lib` updates the native page rotation property rather than converting pages to images, so fonts and graphics remain crisp.",
      },
    ],
    relatedSlugs: ["pdf-page-extractor", "split-pdf", "merge-pdf"],
  },

  "pdf-page-extractor": {
    seoTitle: "Extract Specific Pages from a PDF in Your Browser",
    seoDescription:
      "Select and extract only the PDF pages you need using visual thumbnails or quick range notation. Build a smaller PDF locally without uploading files.",
    overview:
      "ToolOrbit's PDF Page Extractor lets you pull specific pages out of a PDF into a compact new document locally using `pdfjs-dist` for page thumbnails and `pdf-lib` for lossless page copying. Instead of splitting an entire file into separate pieces, you can click the exact pages you want—or type a quick range like `1-3, 5`—and download a clean subset PDF straight from your browser.",
    howToSteps: [
      "Drop or choose a single PDF file (up to 50 MB) to load its numbered page grid and rendered thumbnails.",
      "Click individual page cards to toggle selection, use Select All / Clear Selection, or enter a quick range (such as 1-3, 5) and click Apply Range.",
      "Click Extract Selected Pages & Download PDF to copy the chosen pages with pdf-lib and download the new PDF.",
    ],
    examples: [
      {
        title: "Pull only the signature page and summary from a long agreement",
        input: "master-services-agreement.pdf (28 pages), Quick range \"1, 27-28\" applied",
        output: "master-services-agreement-extracted.pdf (3 pages containing pages 1, 27, and 28)",
      },
      {
        title: "Cherry-pick selected slides for a handout",
        input: "workshop-slides.pdf (18 pages), Pages 2, 4, 7, 11, and 15 clicked in the visual grid",
        output: "workshop-slides-extracted.pdf (5 pages in ascending page order)",
      },
    ],
    assumptions: [
      "Accepts one PDF file at a time up to 50 MB.",
      "Supports clicking individual pages as well as comma-separated range syntax (such as 1-3, 5, 8-10) in ascending page order.",
      "Renders visual thumbnails for up to the first 60 pages and shows numbered page cards for any remaining pages.",
    ],
    limitations: [
      "Encrypted or password-protected PDFs cannot be read or extracted without unlocking them first.",
      "Extracted pages are always saved in ascending numeric order (for example, selecting 5 then 2 outputs pages 2, 5).",
      "Massive PDFs with heavy embedded imagery can use significant browser memory when copying many pages at once.",
    ],
    faqs: [
      {
        question: "How is PDF Page Extractor different from Split PDF?",
        answer:
          "PDF Page Extractor combines all of your selected pages into one new PDF file. Split PDF breaks a document into multiple PDFs (one per page or one per range) and bundles them in a ZIP archive.",
      },
      {
        question: "Can I extract pages from a PDF that has more than 60 pages?",
        answer:
          "Yes. Thumbnails are rendered for the first 60 pages to keep the interface responsive, and every page beyond 60 still appears as a clickable card and works with the Quick range input.",
      },
      {
        question: "Are my selected pages re-compressed or rasterized?",
        answer:
          "No. `pdf-lib` copies the original page objects directly into the new PDF, keeping fonts, links on the page, and graphics untouched.",
      },
    ],
    relatedSlugs: ["split-pdf", "merge-pdf", "rotate-pdf"],
  },

  "compress-pdf": {
    seoTitle: "Compress PDF Online — Reduce PDF Size Locally in Your Browser",
    seoDescription:
      "Compress PDF files locally in your browser with 3 compression levels. Optimize embedded JPEG images while keeping searchable text and structure, plus optional page rasterization.",
    overview:
      "ToolOrbit's Compress PDF tool shrinks oversized PDFs directly inside your browser without uploading sensitive documents. Choose from three compression levels (Light, Recommended, or Strong) to recompress embedded JPEG image streams in place while preserving selectable text, fonts, links, and document structure—or enable the optional page rasterization fallback when scanned or graphics-heavy PDFs need deeper reduction.",
    howToSteps: [
      "Drop or select a PDF file (up to 50 MB) to inspect its original file size and page count.",
      "Pick one of the three compression levels (Light, Recommended, or Strong) and optionally enable the page rasterization fallback for stubborn scanned or vector-heavy PDFs.",
      "Click Compress PDF to process locally, review the before/after byte savings, and download your smaller PDF.",
    ],
    examples: [
      {
        title: "Shrink a photo-heavy report while keeping text selectable",
        input:
          "site-inspection-report.pdf (12.4 MB, 14 pages with embedded photos), Level: Recommended (in-place JPEG optimization)",
        output:
          "site-inspection-report-compressed.pdf (~3.8 MB) with searchable text, links, and page structure preserved",
      },
      {
        title: "Reduce a flat scanned PDF using page rasterization fallback",
        input:
          "scanned-manual.pdf (18.2 MB, uncompressed scans), Level: Strong + Page Rasterization Fallback enabled",
        output:
          "scanned-manual-compressed.pdf (~2.9 MB) compact enough for email attachments and portal upload caps",
      },
    ],
    assumptions: [
      "Accepts one standard PDF file up to 50 MB at a time and runs all image decoding, re-encoding, and PDF reconstruction locally in browser memory.",
      "By default, in-place JPEG optimization targets embedded raster JPEG streams and strips redundant object overhead while leaving vector text, fonts, and document structure intact.",
      "Three preset levels (Light, Recommended, Strong) balance image quality and resolution scaling; enabling the optional page rasterization fallback renders pages via pdfjs-dist and rebuilds them as compressed JPEG pages.",
    ],
    limitations: [
      "Text-only PDFs or files whose images are already heavily compressed may see minimal byte savings from lossless-structure / in-place JPEG optimization alone.",
      "Enabling the optional page rasterization fallback flattens selectable text, hyperlinks, and form fields into rasterized page images to achieve maximum size reduction.",
      "Password-protected or encrypted PDFs cannot be compressed until unlocked, and very large multi-hundred-page files can consume significant browser tab RAM.",
    ],
    faqs: [
      {
        question: "Does Compress PDF keep my text searchable and selectable?",
        answer:
          "Yes, by default. In-place optimization only recompresses embedded JPEG images and cleans up PDF structure, leaving fonts, selectable text, and links untouched. Only the optional page rasterization fallback converts pages into flat images.",
      },
      {
        question: "When should I turn on the optional page rasterization fallback?",
        answer:
          "Use it when in-place optimization barely reduces a PDF's size—for example, scanned PDFs stored with non-JPEG image encodings, dense vector illustrations, or CAD exports—and you prioritize smaller file size over selectable text.",
      },
      {
        question: "Are my PDFs uploaded to a server to be compressed?",
        answer:
          "No. Compression runs completely inside your browser using JavaScript/Canvas and `pdf-lib` (plus `pdfjs-dist` if rasterization fallback is enabled), so private contracts and records stay on your device.",
      },
    ],
    relatedSlugs: ["merge-pdf", "split-pdf", "image-compressor"],
  },
};
