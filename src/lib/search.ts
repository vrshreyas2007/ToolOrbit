import { CATEGORIES, CategoryMeta } from "@/data/categories";
import { TOOLS, ToolMeta } from "@/data/tools";

export interface SearchResults {
  tools: ToolMeta[];
  categories: CategoryMeta[];
}

export function searchToolOrbit(query: string): SearchResults {
  const normalized = query.trim().toLowerCase();

  if (!normalized) {
    return {
      tools: TOOLS,
      categories: CATEGORIES,
    };
  }

  const terms = normalized.split(/\s+/).filter(Boolean);

  const matchingTools = TOOLS.filter((tool) => {
    const haystack = [
      tool.name,
      tool.shortDescription,
      tool.category,
      ...tool.keywords,
    ]
      .join(" ")
      .toLowerCase();

    return terms.every((term) => haystack.includes(term));
  });

  const matchingCategories = CATEGORIES.filter((category) => {
    const haystack = [
      category.name,
      category.description,
      category.slug,
    ]
      .join(" ")
      .toLowerCase();

    return terms.every((term) => haystack.includes(term));
  });

  return {
    tools: matchingTools,
    categories: matchingCategories,
  };
}
