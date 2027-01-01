import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getCategoryBySlug } from "@/data/categories";
import { ToolMeta } from "@/data/tools";
import { ToolIcon } from "./ToolIcon";

interface ToolCardProps {
  tool: ToolMeta;
  showCategory?: boolean;
}

export function ToolCard({ tool, showCategory = true }: ToolCardProps) {
  const category = getCategoryBySlug(tool.category);

  return (
    <Link
      href={`/tools/${tool.slug}`}
      className="group block h-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Card className="h-full justify-between border border-border bg-card ring-0 transition-all duration-150 group-hover:border-primary/40 group-hover:shadow-sm">
        <CardHeader className="gap-3">
          <div className="flex items-start justify-between gap-2">
            <span className="inline-flex size-10 items-center justify-center rounded-lg border border-border bg-muted/60 text-primary transition-colors duration-150 group-hover:border-primary/25 group-hover:bg-accent">
              <ToolIcon name={tool.iconName} className="size-4.5" />
            </span>
            <div className="flex items-center gap-1.5">
              {tool.status === "coming-soon" ? (
                <Badge
                  variant="secondary"
                  className="border border-border bg-muted text-muted-foreground font-medium"
                >
                  Coming Soon
                </Badge>
              ) : (
                <Badge className="bg-success/15 text-success border border-success/30 font-medium">
                  Available
                </Badge>
              )}
            </div>
          </div>

          <div className="space-y-1">
            <CardTitle className="flex items-center justify-between gap-2 text-base font-semibold tracking-tight text-foreground group-hover:text-primary transition-colors">
              <span>{tool.name}</span>
              <ArrowUpRight
                className="size-4 shrink-0 text-muted-foreground opacity-0 -translate-x-1 transition-all duration-150 group-hover:opacity-100 group-hover:translate-x-0 group-hover:text-primary"
                aria-hidden="true"
              />
            </CardTitle>
            <CardDescription className="text-sm leading-relaxed text-muted-foreground">
              {tool.shortDescription}
            </CardDescription>
          </div>
        </CardHeader>

        {showCategory && category && (
          <CardContent className="pt-0">
            <div className="flex items-center justify-between border-t border-border/70 pt-3 text-xs text-muted-foreground">
              <span>{category.name}</span>
              <span>Runs locally</span>
            </div>
          </CardContent>
        )}
      </Card>
    </Link>
  );
}
