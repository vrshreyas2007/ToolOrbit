# ToolOrbit

**All your everyday tools in one orbit.**

ToolOrbit is a fast, free, privacy-first suite of 21 browser-local online utilities built with Next.js (static export), TypeScript, Tailwind CSS, and shadcn/ui. All file processing and calculations run directly in the user's browser with zero server uploads and zero registration.

## Included Tools (21 Total)

- **PDF Tools** (`pdf-lib`, `pdfjs-dist`, `jszip`): Compress PDF, Merge PDF, Split PDF, JPG to PDF, Rotate PDF, PDF Page Extractor
- **Image Tools** (HTML5 Canvas, `jszip`): Image Compressor, Image Resizer, JPG to PNG, PNG to JPG, WebP Converter
- **Calculators**: Age Calculator, Percentage Calculator, BMI Calculator, Discount Calculator, Unit Converter
- **General Tools**: Word Counter, Text Case Converter, JSON Formatter, Secure Password Generator (Web Crypto API), QR Code Generator (`qrcode`)

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Build & Static Export Verification

```bash
npm run lint
npm run build
```

`npm run build` outputs a fully static site into the `out/` directory (`output: "export"`, `images: { unoptimized: true }`).

## Environment Variables

Copy `.env.example` to `.env.local` for local testing or configure these in Cloudflare Pages:

| Variable | Required | Purpose |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SITE_URL` | Yes (production) | Canonical base URL used for `metadataBase`, `sitemap.xml`, and `robots.txt` (no trailing slash). |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Recommended | Public contact email displayed on `/contact`, `/privacy-policy`, and `/terms-of-service`. |
| `NEXT_PUBLIC_ADSENSE_ENABLED` | Optional (`false`) | Keep `"false"` until Google AdSense is approved and consent tooling is configured. |
| `NEXT_PUBLIC_ADSENSE_PUBLISHER_ID` | Optional | Verified `ca-pub-...` publisher ID (unused while `NEXT_PUBLIC_ADSENSE_ENABLED=false`). |

## Cloudflare Pages Deployment Settings

Deploy the static `out/` directory on **Cloudflare Pages** (Free tier):

- **Framework preset**: `Next.js (Static HTML Export)` (or `None`)
- **Build command**: `npm run build`
- **Build output directory**: `out`
- **Node.js version**: `20` or `24` (`NODE_VERSION=20` or `24` in Environment Variables)
- **Root directory**: `/`
- **Headers**: Included automatically via `public/_headers` (copied into `out/_headers` during `npm run build`)

### Pre-Launch Checklist

1. Set `NEXT_PUBLIC_SITE_URL` to your final domain (e.g. `https://toolorbit.example`) in Cloudflare Pages Environment Variables.
2. Set `NEXT_PUBLIC_CONTACT_EMAIL` and review `/privacy-policy` and `/terms-of-service` (add governing jurisdiction if required).
3. Keep `NEXT_PUBLIC_ADSENSE_ENABLED=false` until your site is live, approved for AdSense, and paired with any required regional consent mechanism.

## IndexNow (Bing and participating search engines)

Set a randomly generated 32-character hexadecimal `INDEXNOW_KEY` in Cloudflare Pages production build environment variables. Do not commit the key to this public repository. A successful `npm run build` automatically writes its verification file to the static export root. Builds without a key skip this step.

After production deployment, set the same environment variable in your shell. Submit only canonical URLs that were added, changed, or removed, for example:

```bash
npm run indexnow -- / /changed-tool-path
````

The command checks that the live key file is correct before notifying IndexNow. HTTP 200 or 202 acknowledges receipt; it does not guarantee indexing. Do not resubmit unchanged pages or automate repeated blanket submissions. Google Search Console remains separate.
