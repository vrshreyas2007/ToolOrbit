import Link from "next/link";
import { cn } from "cn";

interface BrandLogoProps {
  className?: string;
  showTagline?: boolean;
}

export function BrandLogo({ className, showTagline = false }: BrandLogoProps) {
  return (
    <Link
      href="/"
      className={cn(
        "group inline-flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md",
        className
      )}
      aria-label="ToolOrbit Home"
    >
      <span className="relative flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs transition-transform duration-150 group-hover:scale-[1.03]">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="size-4.5"
        >
          <ellipse
            cx="12"
            cy="12"
            rx="9"
            ry="4.25"
            transform="rotate(-28 12 12)"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <circle cx="12" cy="12" r="2.75" fill="currentColor" />
          <circle cx="18.2" cy="7.4" r="1.4" fill="currentColor" />
        </svg>
      </span>
      <span className="flex flex-col">
        <span className="text-base font-semibold tracking-tight text-foreground leading-none">
          ToolOrbit
        </span>
        {showTagline && (
          <span className="mt-1 text-xs text-muted-foreground leading-none">
            All your everyday tools in one orbit.
          </span>
        )}
      </span>
    </Link>
  );
}
