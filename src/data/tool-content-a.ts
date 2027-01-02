import type { ToolSeoContentData } from "@/lib/tool-content-types";

export const TOOL_CONTENT_A: Record<string, ToolSeoContentData> = {
  "word-counter": {
    seoTitle: "Word Counter & Character Count With Reading Time",
    seoDescription:
      "Count words, characters with and without spaces, sentences, paragraphs, and reading or speaking time instantly in your browser.",
    overview:
      "Word Counter gives writers, editors, and students live counts for words, total characters, characters without spaces, sentences, and paragraphs as they type. It also estimates reading and speaking durations side by side. Because analysis runs entirely inside your browser, drafts, essays, and confidential notes never leave your device.",
    howToSteps: [
      "Type directly or paste your text into the Text Input area, or pick one of the Try Usage Examples buttons.",
      "Check the live metric strip for Words, Characters, No Spaces, Sentences, and Paragraphs, along with Estimated Reading Time and Estimated Speaking Time.",
      "Use Copy Text to copy your text, Download TXT to save a local .txt file, or Clear Text to start fresh.",
    ],
    examples: [
      {
        title: "Blog Intro Paragraph",
        input:
          "ToolOrbit runs everyday text, math, and file utilities directly in your browser. Because nothing is uploaded to external servers, your drafts and documents remain private.",
        output:
          "25 words · 171 characters · 147 characters (no spaces) · 2 sentences · 1 paragraph · 8 sec reading · 12 sec speaking",
      },
      {
        title: "Multilingual Unicode & Emoji",
        input: "Café résumé — naïve façade! 🌍\n日本語のテスト文です。",
        output:
          "9 words · 41 characters · 35 characters (no spaces) · 2 sentences · 2 paragraphs",
      },
    ],
    assumptions: [
      "Word and grapheme character counts use the browser's Unicode-aware Intl.Segmenter API when available so accented letters, CJK scripts, and emojis are segmented accurately.",
      "Estimated Reading Time assumes 200 words per minute (WPM), and Estimated Speaking Time assumes 130 WPM, rounded to at least 1 second for non-empty text.",
      "Paragraphs are counted as non-empty lines separated by line breaks, and sentences are split on terminal punctuation (. ! ? … 。 ！ ？) or line breaks.",
    ],
    limitations: [
      "In browsers without Intl.Segmenter support, word counting falls back to alphanumeric regex matching, which treats unspaced CJK text differently from space-delimited languages.",
      "Abbreviations containing periods (such as 'e.g.' or 'Dr.') followed by whitespace are treated as sentence boundaries.",
      "Reading and speaking times are pace-based estimates and do not adjust for technical jargon, tables, or deliberate presentation pauses.",
    ],
    faqs: [
      {
        question: "How are emojis and accented characters counted?",
        answer:
          "Word Counter uses Intl.Segmenter with grapheme granularity, so multi-codepoint emojis and combined accented characters count as single visible characters rather than raw UTF-16 code units.",
      },
      {
        question: "What reading and speaking speeds does the tool use?",
        answer:
          "Reading time is calculated at 200 words per minute, and speaking time is calculated at 130 words per minute, matching common editorial and presentation averages.",
      },
      {
        question: "Is my pasted essay or script stored anywhere?",
        answer:
          "No. Everything is computed in memory inside your browser tab, and nothing is transmitted to a server or saved after you close or clear the page.",
      },
    ],
    relatedSlugs: ["text-case-converter", "json-formatter", "age-calculator"],
  },

  "text-case-converter": {
    seoTitle: "Text Case Converter for Title, Camel & Snake Case",
    seoDescription:
      "Convert text between UPPERCASE, lowercase, Title Case, Sentence case, camelCase, PascalCase, snake_case, and kebab-case privately.",
    overview:
      "Text Case Converter transforms prose and code identifiers across eight formatting styles—UPPERCASE, lowercase, Title Case, Sentence case, camelCase, PascalCase, snake_case, and kebab-case—in real time. Live word and character counts stay visible on both panes. Running 100% client-side keeps proprietary variable names, copy drafts, and URL slugs off external servers.",
    howToSteps: [
      "Paste or type your content into the Source Text pane, or load one of the Sample Snippets.",
      "Select one of the eight Target Case Format buttons to update Converted Output immediately.",
      "Click Copy Output to copy the result to your clipboard, Download TXT to save a plain text file, or Clear to reset.",
    ],
    examples: [
      {
        title: "Headline to Title Case",
        input:
          "the quick brown fox jumps over the lazy dog. built for speed and privacy!",
        output:
          "The Quick Brown Fox Jumps Over The Lazy Dog. Built For Speed And Privacy!",
      },
      {
        title: "Mixed Identifiers to snake_case",
        input: "apiResponseCode\nHTTPRequestHeader\nmax-retry-count",
        output: "api_response_code\nhttp_request_header\nmax_retry_count",
      },
    ],
    assumptions: [
      "Developer formats (camelCase, PascalCase, snake_case, kebab-case) process each line independently and split camelCase and uppercase acronym boundaries automatically.",
      "Case conversions use locale-aware Unicode methods (toLocaleUpperCase and toLocaleLowerCase) while preserving Unicode letters and digits.",
      "Sentence case capitalizes the first letter after the start of text, line breaks, or terminal sentence punctuation.",
    ],
    limitations: [
      "Title Case capitalizes every word uniformly and does not leave minor English articles or prepositions (such as 'of' or 'the') lowercase.",
      "Converting prose with punctuation into camelCase, PascalCase, snake_case, or kebab-case strips punctuation and keeps only letter and number tokens.",
      "Proper-noun capitalization inside Sentence case is not preserved because all characters are normalized to lowercase first.",
    ],
    faqs: [
      {
        question: "How does identifier splitting handle acronyms like HTTPRequestHeader?",
        answer:
          "The converter inserts word boundaries between lowercase-to-uppercase transitions and before the final letter of an uppercase run followed by lowercase, turning HTTPRequestHeader into http_request_header or httpRequestHeader.",
      },
      {
        question: "Does Title Case follow AP or Chicago style exceptions?",
        answer:
          "No. Title Case capitalizes the first letter of every word token consistently, making it predictable across languages and headings.",
      },
      {
        question: "Can I convert multiple variable names at once?",
        answer:
          "Yes. For camelCase, PascalCase, snake_case, and kebab-case, each line in Source Text is converted independently so you can paste a multi-line list of keys or CSS classes.",
      },
    ],
    relatedSlugs: ["word-counter", "json-formatter", "qr-code-generator"],
  },

  "json-formatter": {
    seoTitle: "JSON Formatter Online — Format, Validate & Minify JSON",
    seoDescription:
      "Free JSON Formatter Online to validate syntax, pretty-print with 2 or 4 spaces, minify payloads, and sort keys locally with line-and-column error reporting.",
    overview:
      "ToolOrbit's JSON Formatter Online validates raw JSON against strict RFC 8259 rules, formats payloads with 2-space or 4-space indentation, minifies output for compact transport, and optionally sorts object keys alphabetically. When syntax fails, it pinpoints the exact parse error with line and column coordinates. Because parsing runs completely inside your browser, API responses, tokens, and config files stay private.",
    howToSteps: [
      "Paste JSON into Raw JSON Input or click one of the Try Sample JSON buttons to test valid, unsorted, or invalid payloads.",
      "Choose Format (2 spaces), Format (4 spaces), or Minify, and toggle Sort Keys if you want object keys ordered alphabetically.",
      "Review the status badge and any JSON Syntax Error banner, then click Copy Output or Download .json once valid.",
    ],
    examples: [
      {
        title: "Pretty-Print & Sort Keys (2 spaces)",
        input: '{"zebra":1,"alpha":{"b":2,"a":1}}',
        output:
          '{\n  "alpha": {\n    "a": 1,\n    "b": 2\n  },\n  "zebra": 1\n}',
      },
      {
        title: "Minify API Config Payload",
        input: '{\n  "env": "production",\n  "retries": 3\n}',
        output: '{"env":"production","retries":3} (32 bytes, single-line minified JSON)',
      },
      {
        title: "Trailing Comma Validation Error",
        input: '{"project":"ToolOrbit","tags":["json","formatter",]}',
        output:
          "Invalid JSON — JSON Syntax Error (Line 1, Column 51) reported with diagnostic message",
      },
    ],
    assumptions: [
      "Validation and formatting follow strict RFC 8259 JSON rules via native browser JSON.parse and JSON.stringify.",
      "When Sort Keys is enabled, object keys are sorted lexicographically by UTF-16 code unit order recursively across nested objects while preserving array element order.",
      "Byte size readouts measure exact UTF-8 byte length using TextEncoder.",
    ],
    limitations: [
      "JSON5, JSONC comments, trailing commas, and single-quoted keys or strings are rejected as invalid JSON.",
      "Because parsing uses standard JavaScript numbers, integers beyond Number.MAX_SAFE_INTEGER (2^53 - 1) lose precision when re-serialized.",
      "Duplicate keys within the same JSON object are silently collapsed to the last occurrence by JSON.parse.",
    ],
    faqs: [
      {
        question: "Why does my JSON fail even though it works in JavaScript?",
        answer:
          "Standard JSON is stricter than JavaScript object literals: all keys and strings must use double quotes, and trailing commas or comments are not allowed.",
      },
      {
        question: "Does Sort Keys change the order of items inside arrays?",
        answer:
          "No. Sort Keys recursively sorts object property keys alphabetically while keeping array element order intact.",
      },
      {
        question: "Is it safe to paste API payloads or config files here?",
        answer:
          "Yes. Parsing, key sorting, and file downloads happen locally inside your browser with zero network requests.",
      },
    ],
    relatedSlugs: [
      "text-case-converter",
      "secure-password-generator",
      "word-counter",
    ],
  },

  "secure-password-generator": {
    seoTitle: "Secure Password Generator Using Web Crypto CSPRNG",
    seoDescription:
      "Generate strong, unbiased random passwords locally with window.crypto.getRandomValues(), custom length, entropy feedback, and batch mode.",
    overview:
      "Secure Password Generator creates random passwords from 8 to 64 characters using uppercase letters, lowercase letters, numbers, and symbols, with options to exclude lookalike characters or generate batches of five. Every character is selected locally in your browser using the Web Crypto API, so generated credentials never touch a network or server log.",
    howToSteps: [
      "Set Password Length between 8 and 64 characters using the slider or numeric input.",
      "Toggle Uppercase, Lowercase, Numbers, Symbols, and Exclude Ambiguous (0, O, 1, l, I) to match site rules.",
      "Switch between 1 Password and Batch (5), click Generate Password for a fresh set, and use Copy or Copy All (5).",
    ],
    examples: [
      {
        title: "16-Character All-Sets Password",
        input:
          "Length: 16 · Uppercase, Lowercase, Numbers, Symbols enabled · Exclude Ambiguous: Off",
        output:
          "Pool: 88 characters · ~103 bits of entropy (Very Strong) · e.g. k9#Vm2!qPx7@Lz4W",
      },
      {
        title: "20-Character Readable Batch",
        input:
          "Length: 20 · Uppercase, Lowercase, Numbers enabled · Exclude Ambiguous: On",
        output:
          "Pool: 57 characters (omits 0, O, 1, l, I) · ~117 bits of entropy (Very Strong)",
      },
    ],
    assumptions: [
      "Random indices come from window.crypto.getRandomValues() with 32-bit rejection sampling to eliminate modulo bias.",
      "When length is at least the number of enabled groups, the generator guarantees one character from each enabled group and shuffles with Fisher-Yates.",
      "Estimated entropy is computed as Math.round(length × log2(poolSize)), classifying <45 bits as Weak, <65 as Fair, <90 as Strong, and 90+ as Very Strong.",
    ],
    limitations: [
      "Passwords are not stored or synced; once you refresh or regenerate, previous passwords cannot be recovered unless copied to a password manager.",
      "Generated passwords are not checked against leaked-password dictionaries or site-specific forbidden-symbol rules.",
      "If all four character sets are unchecked, generation pauses until at least one set is re-enabled.",
    ],
    faqs: [
      {
        question: "Why does ToolOrbit use window.crypto.getRandomValues() instead of Math.random()?",
        answer:
          "Math.random() is a non-cryptographic pseudorandom generator whose output can be predictable, whereas window.crypto.getRandomValues() draws from the operating system's cryptographic entropy source.",
      },
      {
        question: "What does Exclude Ambiguous remove?",
        answer:
          "It removes the five visually similar characters—0 (zero), O (capital O), 1 (one), l (lowercase L), and I (capital i)—which helps when reading or typing passwords manually.",
      },
      {
        question: "Does guaranteeing one character per group reduce security?",
        answer:
          "At recommended lengths of 16+ characters with a full Fisher-Yates shuffle, requiring one character from each selected set satisfies strict site policies with negligible entropy reduction.",
      },
    ],
    relatedSlugs: [
      "qr-code-generator",
      "json-formatter",
      "age-calculator",
    ],
  },

  "qr-code-generator": {
    seoTitle: "QR Code Generator — Custom Colors, Size, Error Correction & SVG",
    seoDescription:
      "Free QR Code Generator for URLs, Wi-Fi networks, emails, or text in your browser. Customize foreground/background colors, size, error correction, and export PNG or SVG.",
    overview:
      "ToolOrbit's QR Code Generator encodes URLs, Wi-Fi credentials, mailto links, or plain text into scannable QR codes with customizable PNG export size (256px, 512px, or 1024px), four ISO error correction levels (L, M, Q, H), and foreground/background hex colors. Live previews update as you type, and you can export raster PNG images or scalable SVG vectors. Everything runs locally in your browser so private links and Wi-Fi passwords stay on your device.",
    howToSteps: [
      "Type or paste content into URL or Text, or click a Quick Templates preset (Website URL, Email, Wi-Fi Network, or Plain Text).",
      "Choose PNG Export Size (256px, 512px, or 1024px), Error Correction (L, M, Q, or H), and Foreground/Background hex colors.",
      "Verify the Live Preview, then click Download PNG, Download SVG, or Copy SVG.",
    ],
    examples: [
      {
        title: "Custom Brand Colors for Wi-Fi Guest QR",
        input:
          "WIFI:T:WPA;S:OfficeGuest;P:OrbitPass2026;; · 512px · EC M · FG #1E293B / BG #FFFFFF",
        output:
          "44-byte scannable QR code exported as a 512px PNG or scalable SVG vector",
      },
      {
        title: "High-Res Print Sticker With Level H Error Correction",
        input:
          "https://toolorbit.dev · 1024px · EC H (30% recovery) · FG #0F172A / BG #FFFFFF",
        output:
          "1024px PNG and infinitely scalable SVG resilient to minor print scuffs",
      },
    ],
    assumptions: [
      "Input length is tracked in UTF-8 bytes up to the standard QR version-40 binary capacity limit of 2,953 bytes (lower when using higher error correction levels).",
      "All QR codes include a 2-module quiet-zone margin and support four ISO error correction levels: L (7%), M (15%), Q (25%), and H (30%).",
      "Hex color inputs fall back to default dark slate (#0F172A) and white (#FFFFFF) until a valid 6-digit hex code is entered.",
    ],
    limitations: [
      "Very long inputs or high error correction levels can exceed QR capacity and require shortening the text or lowering error correction from H/Q to M/L.",
      "Low-contrast or inverted color combinations (light foreground on dark background) may fail on older smartphone camera scanners.",
      "Logo overlays, rounded module styling, and dynamic link analytics or URL shortening are not built in—all QR codes are static.",
    ],
    faqs: [
      {
        question: "Should I download PNG or SVG?",
        answer:
          "Download PNG for quick sharing, slides, or chat messages at 256px, 512px, or 1024px. Download SVG for print layouts, posters, or design tools where infinite crisp scaling matters.",
      },
      {
        question: "Which error correction level should I choose?",
        answer:
          "Level M (15%) is the balanced default for screens and links. Choose Q (25%) or H (30%) for printed labels or stickers that might get scratched or creased.",
      },
      {
        question: "Are my Wi-Fi credentials sent anywhere when I make a Wi-Fi QR code?",
        answer:
          "No. The QR matrix, PNG image, and SVG markup are generated locally in your browser without any server calls.",
      },
    ],
    relatedSlugs: [
      "secure-password-generator",
      "jpg-to-png",
      "image-resizer",
    ],
  },

  "age-calculator": {
    seoTitle: "Exact Age Calculator in Years, Months, Days & Hours",
    seoDescription:
      "Calculate exact chronological age in years, months, days, weeks, and hours, plus next birthday countdown and leap-day handling locally.",
    overview:
      "Age Calculator computes exact chronological age between a Date of Birth and today or any past or future Age at Date, breaking results into years, months, days, total weeks, total days, and hours. It also includes a next-birthday countdown with special leap-day tracking. All date calculations execute locally in your browser so birth dates stay private.",
    howToSteps: [
      "Enter or pick a Date of Birth using the date input, or load one of the Try Example Dates presets.",
      "Leave Age at Date set to today or choose a custom target date (click Use Today anytime to return to today).",
      "Read the Exact Age, totals grid, and Next Birthday Countdown, then click Copy Summary to copy the breakdown.",
    ],
    examples: [
      {
        title: "Standard Milestone Check",
        input: "Date of Birth: 1995-06-15 · Age at Date: 2026-06-15",
        output:
          "31 years, 0 months, 0 days · 372 total months · 1,617 weeks + 4 days · 11,323 days · 271,752 hours · Birthday Today!",
      },
      {
        title: "Leap-Day Birth (Feb 29)",
        input: "Date of Birth: 2000-02-29 · Age at Date: 2026-03-01",
        output:
          "26 years, 0 months, 1 day · Next observed birthday: Feb 28, 2027 (364d) · Next true Feb 29: Feb 29, 2028 (730d)",
      },
    ],
    assumptions: [
      "All calendar arithmetic uses UTC date boundaries (86,400,000 ms per day) so daylight saving time transitions never create off-by-one day errors.",
      "Exact years, months, and days anchor on completed calendar months with end-of-month clamping (e.g., Feb 29 clamps to Feb 28 in non-leap years).",
      "Total Hours multiplies exact calendar days by 24 without requiring birth time-of-day, and defaults today's date using the UTC ISO calendar date.",
    ],
    limitations: [
      "Date of Birth cannot be later than Age at Date; future birth dates trigger a validation error.",
      "Exact hour-of-birth, minute-of-birth, and local time-zone offsets are not factored into Total Hours.",
      "Because 'today' is initialized from UTC ISO date (YYYY-MM-DD), users near midnight in far-west or far-east time zones may see the UTC calendar date unless adjusted manually.",
    ],
    faqs: [
      {
        question: "How does Age Calculator handle February 29 leap-day birthdays?",
        answer:
          "In non-leap years, observed birthdays map to February 28 for the standard countdown, while a dedicated note also counts down to the next true February 29 leap year.",
      },
      {
        question: "Why does Total Hours assume 24 hours per day?",
        answer:
          "Date inputs only capture calendar dates without birth times or daylight saving rules, so multiplying exact calendar days by 24 keeps totals consistent everywhere.",
      },
      {
        question: "Can I check how old I will be on a future date?",
        answer:
          "Yes. Set Age at Date to any future graduation, retirement, or travel date to calculate your exact age and days remaining until that milestone.",
      },
    ],
    relatedSlugs: [
      "unit-converter",
      "percentage-calculator",
      "word-counter",
    ],
  },

  "percentage-calculator": {
    seoTitle: "Percentage Calculator for Ratios & Percent Change",
    seoDescription:
      "Solve X% of Y, X is what percent of Y, and percentage increase or decrease side by side in your browser with live decimal results.",
    overview:
      "Percentage Calculator places the three most common percentage formulas—What is X% of Y?, X is what percent of Y?, and Percentage Change (From X to Y)—in one live workspace. Every card updates as you type with clear Increase or Decrease badges and one-click Copy Result buttons. Browser-local execution keeps financial figures, grades, and business metrics completely private.",
    howToSteps: [
      "Locate the card matching your question (1. What is X% of Y?, 2. X is what percent of Y?, or 3. Percentage Change).",
      "Enter your numbers—or click a Try Worked Examples button—to view live formatted output.",
      "Click Copy Result on any card to copy its clean value, or use Reset / Reset All to clear inputs.",
    ],
    examples: [
      {
        title: "15% Tip on $84.50",
        input: "Card 1 (What is X% of Y?): X = 15%, Y = 84.50",
        output: "12.675",
      },
      {
        title: "Price Drop Percentage Change",
        input: "Card 3 (From X to Y): Initial X = 250, Final Y = 187.50",
        output: "-25% (Decrease)",
      },
    ],
    assumptions: [
      "Card 1 computes (X / 100) × Y; Card 2 computes (X / Y) × 100; Card 3 computes ((Y − X) / |X|) × 100 using |X| in the denominator so sign direction stays intuitive.",
      "Results strip trailing zeros while displaying up to 6 decimal places (expanding to 8 decimal places for tiny non-zero values below 0.0001).",
      "Inputs accept decimals and negative numbers wherever mathematically defined.",
    ],
    limitations: [
      "Division by zero is undefined: Card 2 requires Whole Value (Y) ≠ 0, and Card 3 requires Initial Value (X) ≠ 0.",
      "Does not automatically combine multiple sequential percentages or sales tax—use the Discount Calculator for stacked retail discounts.",
      "Displayed outputs round at 6 (or 8) decimal places using standard IEEE-754 floating-point arithmetic.",
    ],
    faqs: [
      {
        question: "Why does Percentage Change divide by |X| instead of X?",
        answer:
          "Using the absolute value |X| ensures that moving from a negative baseline like -100 to -50 correctly shows a +50% increase rather than flipping the sign.",
      },
      {
        question: "How do I find a percentage increase or decrease between two prices?",
        answer:
          "Enter the original price as Initial Value (X) and the new price as Final Value (Y) in Card 3 to see the exact percentage and an Increase or Decrease badge.",
      },
      {
        question: "Are trailing zeros removed when I copy a result?",
        answer:
          "Yes. Both display and Copy Result trim unnecessary trailing zeros (for example, showing 25% rather than 25.00%) without losing precision.",
      },
    ],
    relatedSlugs: [
      "discount-calculator",
      "unit-converter",
      "bmi-calculator",
    ],
  },

  "bmi-calculator": {
    seoTitle: "BMI Calculator for Metric & Imperial Measurements",
    seoDescription:
      "Calculate adult Body Mass Index in metric or imperial units, check WHO BMI category ranges, and view a height-based reference weight range.",
    overview:
      "BMI Calculator computes adult Body Mass Index from either Metric (kg / cm) or Imperial (lbs / ft + in) measurements, plots your score on the WHO BMI Scale, and shows the 18.5–24.9 healthy weight range for your height. Switching unit tabs automatically converts your existing inputs. All health measurements stay strictly in your browser with zero data transmission.",
    howToSteps: [
      "Select Metric (kg / cm) or Imperial (lbs / ft + in), or load one of the Quick Sample Presets.",
      "Enter your weight and height to view your BMI score, category badge, WHO BMI Scale marker, and Healthy Weight Range.",
      "Click Copy Summary to copy the formatted report or Reset to clear all fields.",
    ],
    examples: [
      {
        title: "Metric Adult Measurement",
        input: "Metric: Weight = 70 kg, Height = 175 cm",
        output:
          "BMI: 22.9 kg/m² (Normal weight) · Healthy Weight Range: 56.7 – 76.3 kg",
      },
      {
        title: "Imperial Adult Measurement",
        input: "Imperial: Weight = 195 lbs, Height = 5 ft 10 in",
        output:
          "BMI: 28.0 kg/m² (Overweight) · Healthy Weight Range: 128.9 – 173.5 lbs",
      },
    ],
    assumptions: [
      "BMI uses the standard formula weight (kg) / height (m)², converting imperial inputs via 1 kg = 2.2046226218 lbs and 1 inch = 2.54 cm.",
      "Categories follow adult WHO thresholds: Underweight (< 18.5), Normal weight (18.5–24.9), Overweight (25.0–29.9), and Obese (>= 30.0).",
      "Input validation accepts human adult-to-child ranges of weight <= 700 kg (1,540 lbs) and height 30–300 cm (1–10 ft).",
    ],
    limitations: [
      "BMI does not distinguish muscle mass from body fat, so muscular athletes may classify as Overweight or Obese despite low body fat.",
      "Standard adult BMI cutoffs do not account for age, biological sex, bone density, frame size, pregnancy, or ethnic body-composition differences, and are not meant for children or teens (who require CDC/WHO age-and-sex percentile charts).",
      "This calculator is a general screening tool only and does not provide personalized medical diagnosis, treatment, or dieting advice.",
    ],
    faqs: [
      {
        question: "Why can someone with high muscle mass get a high BMI?",
        answer:
          "BMI only divides total weight by height squared, so dense muscle tissue increases the score just like body fat does.",
      },
      {
        question: "How is the Healthy Weight Range calculated?",
        answer:
          "It multiplies your height in meters squared by 18.5 and 24.9—the lower and upper bounds of the WHO Normal weight category.",
      },
      {
        question: "Is this BMI calculator suitable for children or teenagers?",
        answer:
          "No. Children and teens under 20 require age- and sex-specific BMI-for-age percentile growth charts rather than fixed adult cutoffs.",
      },
    ],
    relatedSlugs: [
      "unit-converter",
      "age-calculator",
      "percentage-calculator",
    ],
  },

  "discount-calculator": {
    seoTitle: "Discount Calculator for Stacked Coupons & Sales Tax",
    seoDescription:
      "Calculate final sale price, total savings, effective discount for stacked coupons, and optional sales tax locally in six currency formats.",
    overview:
      "Discount Calculator computes the final price, total savings, effective combined discount, and optional sales tax for single or stacked retail promotions. You can format amounts in USD, EUR, GBP, INR, JPY, or currency-free numbers, and visualize paid versus saved share on a progress bar. Everything runs locally in your browser for quick shopping and pricing checks.",
    howToSteps: [
      "Pick a Currency display option ($ USD, € EUR, £ GBP, ₹ INR, ¥ JPY, or None) or click a Load Worked Example preset.",
      "Enter Original Price, primary Discount (%), optional Extra Discount (%), and optional Sales Tax (%).",
      "Inspect Final Price, Total Savings, Effective Discount, and Tax Amount, then click Copy Breakdown if needed.",
    ],
    examples: [
      {
        title: "Stacked Coupon + Sales Tax",
        input: "Original: $120 · Discount: 25% · Extra: 10% · Sales Tax: 8%",
        output:
          "Subtotal: $81.00 · Total Savings: $39.00 (32.5% effective) · Tax: $6.48 · Final Price: $87.48",
      },
      {
        title: "Single Discount + 18% GST",
        input: "Original: ₹2,499 · Discount: 15% · Extra: 0% · Sales Tax: 18%",
        output:
          "Subtotal: ₹2,124.15 · Total Savings: ₹374.85 (15%) · Tax: ₹382.35 · Final Price: ₹2,506.50",
      },
    ],
    assumptions: [
      "Stacked discounts apply sequentially: Original × (1 − d1/100) × (1 − d2/100), so 25% + 10% yields a 32.5% effective discount rather than 35%.",
      "Optional Sales Tax applies to the discounted subtotal after both discounts, matching standard post-coupon retail checkout.",
      "Discount and tax percentages are bounded between 0% and 100%, and currency selection changes symbol formatting only without exchange-rate conversion.",
    ],
    limitations: [
      "Flat fixed-amount coupons (such as '$20 off') and pre-discount tax jurisdictions are not modeled separately.",
      "Supports up to two percentage discounts; three or more stacked promo codes must be combined manually.",
      "Results round to 2 decimal places for display (or 0 decimals for whole-number JPY totals) and do not perform currency exchange.",
    ],
    faqs: [
      {
        question: "Why isn't 25% off plus an extra 10% off equal to 35% off?",
        answer:
          "Retailers apply the second coupon to the already-reduced price: 25% off $100 leaves $75, and 10% off $75 takes away $7.50, making the true combined savings 32.5%.",
      },
      {
        question: "Is sales tax calculated before or after discounts?",
        answer:
          "This calculator applies sales tax to the discounted subtotal after both percentage discounts are deducted.",
      },
      {
        question: "Does switching currency buttons convert the price amount?",
        answer:
          "No. Currency buttons only update the symbol and formatting (such as whole-number Yen) while keeping your numeric inputs unchanged.",
      },
    ],
    relatedSlugs: [
      "percentage-calculator",
      "unit-converter",
      "bmi-calculator",
    ],
  },

  "unit-converter": {
    seoTitle: "Unit Converter for Length, Weight, Temp & Storage",
    seoDescription:
      "Convert length, weight, temperature, area, volume, speed, and digital storage units with 1,024 or 1,000 byte modes locally in your browser.",
    overview:
      "Unit Converter handles bidirectional conversions across seven categories—Length, Weight, Temperature, Area, Volume, Speed, and Digital Storage—with an All Equivalents reference grid showing every unit in the active category at once. For Digital Storage, you can switch between Binary (1,024-based) and Decimal (1,000-based) standards. Everything calculates locally in your browser with instant unit swapping.",
    howToSteps: [
      "Choose one of the seven category tabs (Length, Weight, Temperature, Area, Volume, Speed, or Digital Storage), or click a Quick Conversion Presets button.",
      "Enter a number in Value, select From Unit and To Unit (or click Swap From and To units), and toggle Binary/Decimal if converting storage.",
      "Check Converted Output and the All Equivalents grid below, then click Copy Result to copy the converted value and unit symbol.",
    ],
    examples: [
      {
        title: "Binary vs Decimal Digital Storage",
        input: "Digital Storage: 16 GB → MB",
        output:
          "16,384 MB in Binary (1,024-based) mode · 16,000 MB in Decimal (1,000-based) mode",
      },
      {
        title: "Fahrenheit to Celsius & Kelvin",
        input: "Temperature: 72 °F → °C",
        output: "22.22222222 °C (also shows 295.3722222 K in All Equivalents)",
      },
    ],
    assumptions: [
      "Linear categories convert through exact SI base factors (e.g., 1 inch = 0.0254 m, 1 lb = 0.45359237 kg, 1 US gallon = 3,785.411784 mL).",
      "Digital Storage supports both Binary (1,024^n bytes, commonly used by OSes and RAM) and Decimal (1,000^n bytes, used by drive manufacturers) across B, KB, MB, GB, and TB.",
      "Outputs display up to 10 significant digits (using scientific notation below 10^-6 or at/above 10^12), and Temperature blocks values below absolute zero (0 K).",
    ],
    limitations: [
      "Volume units (tsp, tbsp, fl oz, cup, pt, gal) follow US customary definitions rather than UK Imperial fluid measures.",
      "Does not include currency exchange rates, time zones, or specialized engineering units such as pressure, energy, or bits/bytes bandwidth.",
      "Rounding to 10 significant digits can introduce minor rounding in the last digit for repeating fractions.",
    ],
    faqs: [
      {
        question: "Why does 16 GB equal 16,384 MB in one mode and 16,000 MB in the other?",
        answer:
          "Operating systems and memory specs traditionally use powers of 1,024 (Binary), whereas storage drive manufacturers and SI standards use powers of 1,000 (Decimal). You can toggle both standards directly above the inputs.",
      },
      {
        question: "Are Volume units US Customary or UK Imperial?",
        answer:
          "All non-metric volume units (tsp, tbsp, fl oz, cup, pt, gal) use US Customary liquid measurements—for example, 1 US gallon equals 3.785411784 liters.",
      },
      {
        question: "Why do I get an error for very negative temperatures?",
        answer:
          "Temperatures below 0 Kelvin (-273.15 °C or -459.67 °F) are physically impossible (below absolute zero), so the converter blocks them with an alert.",
      },
    ],
    relatedSlugs: [
      "percentage-calculator",
      "bmi-calculator",
      "discount-calculator",
    ],
  },
};
