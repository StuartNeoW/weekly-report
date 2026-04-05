import Anthropic from "@anthropic-ai/sdk";
import { Commit } from "./github";

export interface RepoSummary {
  repo: string;
  commitCount: number;
  summary: string;
  highlights: string[];
}

export interface WeeklyReport {
  generatedAt: string;
  weekStart: string;
  weekEnd: string;
  totalCommits: number;
  repoSummaries: RepoSummary[];
  overallSummary: string;
}

const client = new Anthropic();

export async function summarizeCommits(commits: Commit[]): Promise<WeeklyReport> {
  const now = new Date();
  const weekAgo = new Date();
  weekAgo.setDate(now.getDate() - 7);

  if (commits.length === 0) {
    return {
      generatedAt: now.toISOString(),
      weekStart: weekAgo.toISOString(),
      weekEnd: now.toISOString(),
      totalCommits: 0,
      repoSummaries: [],
      overallSummary: "No commits found in the past 7 days.",
    };
  }

  // Group commits by repo
  const byRepo = commits.reduce<Record<string, Commit[]>>((acc, c) => {
    (acc[c.repo] ??= []).push(c);
    return acc;
  }, {});

  const commitText = Object.entries(byRepo)
    .map(([repo, repoCommits]) => {
      const lines = repoCommits
        .map((c) => `  - [${c.sha}] ${c.message} (${c.files.join(", ") || "no files"})`)
        .join("\n");
      return `Repository: ${repo}\n${lines}`;
    })
    .join("\n\n");

  const message = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 2048,
    messages: [
      {
        role: "user",
        content: `You are a developer productivity assistant. Summarize the following GitHub commits from the past week into a concise weekly report.

For each repository, provide:
- A 2-3 sentence summary of what was worked on
- Up to 3 highlight bullet points (key features, fixes, or changes)

Then provide a 2-3 sentence overall summary across all repos.

Return a JSON object with this exact shape:
{
  "repoSummaries": [
    {
      "repo": "owner/repo-name",
      "commitCount": number,
      "summary": "string",
      "highlights": ["string", "string"]
    }
  ],
  "overallSummary": "string"
}

Commits:
${commitText}

Respond with only the JSON object, no other text.`,
      },
    ],
  });

  const text = message.content[0].type === "text" ? message.content[0].text : "";
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error("Claude returned no valid JSON");

  const parsed = JSON.parse(jsonMatch[0]) as {
    repoSummaries: Omit<RepoSummary, "commitCount">[];
    overallSummary: string;
  };

  // Attach commit counts from actual data
  const repoSummaries: RepoSummary[] = parsed.repoSummaries.map((s) => ({
    ...s,
    commitCount: byRepo[s.repo]?.length ?? 0,
  }));

  return {
    generatedAt: now.toISOString(),
    weekStart: weekAgo.toISOString(),
    weekEnd: now.toISOString(),
    totalCommits: commits.length,
    repoSummaries,
    overallSummary: parsed.overallSummary,
  };
}
