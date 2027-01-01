"use client";

import { ADSENSE_ENABLED, ADSENSE_PUBLISHER_ID } from "@/lib/site-config";

interface AdSlotProps {
  slotName: string;
  format?: "horizontal" | "rectangle";
  className?: string;
  /**
   * Future consent integration flag. When consent management is added,
   * personalized or non-essential ad rendering can be gated until granted.
   */
  consentGranted?: boolean;
}

/**
 * Reusable AdSense-ready advertisement container.
 * - Disabled and completely hidden (renders null) by default in production.
 * - Requires explicit NEXT_PUBLIC_ADSENSE_ENABLED="true" and a valid
 *   NEXT_PUBLIC_ADSENSE_PUBLISHER_ID before rendering any container.
 * - Positioned strictly away from upload dropzones, primary tool actions,
 *   and download buttons to prevent accidental clicks.
 */
export function AdSlot({
  slotName,
  format = "horizontal",
  className = "",
  consentGranted = true,
}: AdSlotProps) {
  const isConfigured =
    ADSENSE_ENABLED &&
    Boolean(ADSENSE_PUBLISHER_ID) &&
    /^ca-pub-\d+$/.test(ADSENSE_PUBLISHER_ID);

  if (!isConfigured || !consentGranted) {
    return null;
  }

  return (
    <aside
      aria-label="Advertisement"
      data-ad-slot-name={slotName}
      data-ad-format={format}
      className={className}
    >
      <div className="mx-auto flex w-full flex-col items-center justify-center rounded-xl border border-border/60 bg-muted/20 p-4 text-center">
        <span className="mb-2 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
          Advertisement
        </span>
        <ins
          className="adsbygoogle block w-full"
          data-ad-client={ADSENSE_PUBLISHER_ID}
          data-ad-slot={slotName}
          data-ad-format={format === "horizontal" ? "horizontal" : "rectangle"}
          data-full-width-responsive="true"
        />
      </div>
    </aside>
  );
}
