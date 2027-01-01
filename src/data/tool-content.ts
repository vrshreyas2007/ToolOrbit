import { ToolSeoContentData } from "@/lib/tool-content-types";
import { TOOL_CONTENT_A } from "./tool-content-a";
import { TOOL_CONTENT_B } from "./tool-content-b";

export const TOOL_CONTENT: Record<string, ToolSeoContentData> = {
  ...TOOL_CONTENT_A,
  ...TOOL_CONTENT_B,
};

export function getToolContent(slug: string): ToolSeoContentData | undefined {
  return TOOL_CONTENT[slug];
}
