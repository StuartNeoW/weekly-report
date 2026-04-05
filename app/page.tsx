import { auth } from "@/lib/auth";
import { fetchWeeklyCommits } from "@/lib/github";
import { summarizeCommits, WeeklyReport } from "@/lib/claude";
import { RepoCard } from "@/components/RepoCard";

async function getReport(accessToken: string): Promise<WeeklyReport> {
  const commits = await fetchWeeklyCommits(accessToken);
  return summarizeCommits(commits);
}

function fmt(iso: string) {
  return new Date(iso).toLocaleDateString("en-SG", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default async function Home() {
  const session = await auth();

  if (!session?.user) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center">
        <h1 className="text-2xl font-bold text-gray-900">AI Weekly Report</h1>
        <p className="mt-2 text-gray-500">Sign in with GitHub to generate your weekly activity report.</p>
      </div>
    );
  }

  const report = await getReport(session.githubAccessToken);

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 space-y-6">
      {/* Header */}
      <header className="rounded-xl bg-indigo-900 px-8 py-10 text-white">
        <p className="text-sm font-medium uppercase tracking-widest text-indigo-300">
          Weekly Activity Report
        </p>
        <h1 className="mt-2 text-3xl font-bold">{session.user.name}</h1>
        <p className="mt-1 text-indigo-200">
          {fmt(report.weekStart)} – {fmt(report.weekEnd)}
        </p>
        <p className="mt-4 text-indigo-300">
          {report.totalCommits} commits across {report.repoSummaries.length} repos
        </p>
      </header>

      {/* Overall summary */}
      {report.overallSummary && (
        <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="font-semibold text-gray-900">Week in Review</h2>
          <p className="mt-2 text-sm text-gray-700">{report.overallSummary}</p>
        </section>
      )}

      {/* Per-repo summaries */}
      {report.repoSummaries.length > 0 ? (
        <div className="space-y-4">
          {report.repoSummaries.map((r) => (
            <RepoCard key={r.repo} repoSummary={r} />
          ))}
        </div>
      ) : (
        <p className="text-center text-gray-500">No commits found in the past 7 days.</p>
      )}

      <p className="text-center text-xs text-gray-400">
        Generated {fmt(report.generatedAt)} · Powered by Claude
      </p>
    </div>
  );
}
