export interface Feed {
  name: string;
  url: string;
  type: "industry" | "research" | "lab";
}

export const FEEDS: Feed[] = [
  { name: "MIT Technology Review", url: "https://www.technologyreview.com/feed/", type: "industry" },
  { name: "The Verge AI", url: "https://www.theverge.com/ai-artificial-intelligence/rss/index.xml", type: "industry" },
  { name: "VentureBeat AI", url: "https://venturebeat.com/category/ai/feed/", type: "industry" },
  { name: "TechCrunch AI", url: "https://techcrunch.com/category/artificial-intelligence/feed/", type: "industry" },
  { name: "Wired AI", url: "https://www.wired.com/feed/tag/ai/latest/rss", type: "industry" },
  { name: "Ars Technica", url: "https://feeds.arstechnica.com/arstechnica/index", type: "industry" },
  { name: "Hugging Face Blog", url: "https://huggingface.co/blog/feed.xml", type: "research" },
  { name: "The Batch (DeepLearning.AI)", url: "https://www.deeplearning.ai/the-batch/feed/", type: "research" },
  { name: "AI News", url: "https://artificialintelligence-news.com/feed/", type: "industry" },
  { name: "OpenAI Blog", url: "https://openai.com/blog/rss.xml", type: "lab" },
  { name: "Google DeepMind Blog", url: "https://deepmind.google/blog/rss.xml", type: "lab" },
  { name: "Anthropic News", url: "https://www.anthropic.com/news/rss.xml", type: "lab" },
];
