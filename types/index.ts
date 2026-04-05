export interface Story {
  rank: number;
  headline: string;
  url: string;
  source: string;
  publishedDate: string;
  summary: string;
}

export interface Report {
  generatedAt: string;
  weekStart: string;
  weekEnd: string;
  stories: Story[];
}
