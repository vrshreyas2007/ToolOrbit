import Link from "next/link";
import { cn } from "cn";

interface BrandLogoProps {
  className?: string;
  showTagline?: boolean;
  iconOnly?: boolean;
  size?: "sm" | "md" | "lg";
}

export function ToolOrbitMark({
  className,
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={cn("size-full", className)}
    >
      <rect width="32" height="32" rx="8" fill="#2563EB" />
      <g transform="rotate(-32 16 16)">
        <path
          d="M 24.4 11.4 A 9.6 9.6 0 1 0 24.4 20.6"
          stroke="#FFFFFF"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </g>
      <circle cx="16" cy="16" r="3.4" fill="#FFFFFF" />
      <circle cx="24.2" cy="11.2" r="2.2" fill="#93C5FD" />
    </svg>
  );
}

export function BrandLogo({
  className,
  showTagline = false,
  iconOnly = false,
  size = "md",
}: BrandLogoProps) {
  const markSize =
    size === "sm" ? "size-7" : size === "lg" ? "size-10" : "size-8";
  const textSize =
    size === "sm" ? "text-sm" : size === "lg" ? "text-xl" : "text-base";

  return (
    <Link
      href="/"
      className={cn(
        "group inline-flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md",
        className
      )}
      aria-label="ToolOrbit Home"
    >
      <span
        className={cn(
          "relative flex shrink-0 items-center justify-center overflow-hidden rounded-lg shadow-xs transition-transform duration-150 group-hover:scale-[1.03]",
          markSize
        )}
      >
        <ToolOrbitMark />
      </span>
      {!iconOnly && (
        <span className="flex flex-col">
          <span
            className={cn(
              "font-bold tracking-tight text-foreground leading-none",
              textSize
            )}
          >
            ToolOrbit
          </span>
          {showTagline && (
            <span className="mt-1 text-xs text-muted-foreground leading-none">
              All your everyday tools in one orbit.
            </span>
          )}
        </span>
      )}
    </Link>
  );
}
