import { RepoSummary } from "@/lib/claude";

interface RepoCardProps {
  repoSummary: RepoSummary;
}

export function RepoCard({ repoSummary }: RepoCardProps) {
  const repoName = repoSummary.repo.split("/")[1] ?? repoSummary.repo;
  const owner = repoSummary.repo.split("/")[0];

  return (
    <article className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs text-gray-400">{owner}</p>
          <h2 className="font-semibold text-gray-900">{repoName}</h2>
        </div>
        <span className="shrink-0 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
          {repoSummary.commitCount} commit{repoSummary.commitCount !== 1 ? "s" : ""}
        </span>
      </div>
      <p className="mt-3 text-sm text-gray-700">{repoSummary.summary}</p>
      {repoSummary.highlights.length > 0 && (
        <ul className="mt-3 space-y-1">
          {repoSummary.highlights.map((h, i) => (
            <li key={i} className="flex gap-2 text-sm text-gray-600">
              <span className="mt-0.5 text-indigo-400">•</span>
              <span>{h}</span>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
