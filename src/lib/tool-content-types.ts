export interface ToolFaqItem {
  question: string;
  answer: string;
}

export interface ToolExampleItem {
  title: string;
  input: string;
  output: string;
}

export interface ToolSeoContentData {
  seoTitle: string;
  seoDescription: string;
  overview: string;
  howToSteps: string[];
  examples: ToolExampleItem[];
  assumptions: string[];
  limitations: string[];
  faqs: ToolFaqItem[];
  relatedSlugs: string[];
}
