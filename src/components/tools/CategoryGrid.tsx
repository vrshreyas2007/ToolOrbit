import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CATEGORIES } from "@/data/categories";
import { getToolsByCategory } from "@/data/tools";
import { CategoryIcon } from "./ToolIcon";

export function CategoryGrid() {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {CATEGORIES.map((category) => {
        const categoryTools = getToolsByCategory(category.slug);

        return (
          <Link
            key={category.slug}
            href={`/category/${category.slug}`}
            className="group block h-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Card className="h-full justify-between border border-border bg-card ring-0 transition-all duration-150 group-hover:border-primary/40 group-hover:shadow-sm">
              <CardHeader className="gap-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex size-11 items-center justify-center rounded-xl border border-border bg-accent text-primary">
                    <CategoryIcon name={category.iconName} className="size-5" />
                  </span>
                  <Badge
                    variant="outline"
                    className="border-border text-muted-foreground font-medium"
                  >
                    {categoryTools.length} tools
                  </Badge>
                </div>

                <div className="space-y-1.5">
                  <CardTitle className="flex items-center justify-between text-lg font-semibold tracking-tight text-foreground group-hover:text-primary transition-colors">
                    <span>{category.name}</span>
                    <ArrowRight
                      className="size-4 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-primary"
                      aria-hidden="true"
                    />
                  </CardTitle>
                  <CardDescription className="text-sm leading-relaxed text-muted-foreground">
                    {category.description}
                  </CardDescription>
                </div>
              </CardHeader>

              <CardContent className="pt-0">
                <div className="flex flex-wrap gap-1.5 border-t border-border/70 pt-3">
                  {categoryTools.map((tool) => (
                    <span
                      key={tool.slug}
                      className="inline-flex items-center rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground"
                    >
                      {tool.name}
                    </span>
                  ))}
                </div>
              </CardContent>
            </Card>
          </Link>
        );
      })}
    </div>
  );
}
