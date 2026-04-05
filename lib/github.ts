export interface Commit {
  repo: string;
  sha: string;
  message: string;
  date: string;
  url: string;
  files: string[];
}

interface GitHubRepo {
  full_name: string;
  owner: { login: string };
}

interface GitHubCommit {
  sha: string;
  commit: {
    message: string;
    author: { date: string };
  };
  html_url: string;
  files?: { filename: string }[];
}

export async function fetchWeeklyCommits(accessToken: string): Promise<Commit[]> {
  const since = new Date();
  since.setDate(since.getDate() - 7);
  const sinceISO = since.toISOString();

  const repos = await fetchOwnedRepos(accessToken);
  const commitArrays = await Promise.all(
    repos.map((repo) => fetchCommitsForRepo(accessToken, repo, sinceISO))
  );

  return commitArrays.flat().sort((a, b) => b.date.localeCompare(a.date));
}

async function fetchOwnedRepos(accessToken: string): Promise<GitHubRepo[]> {
  const res = await fetch("https://api.github.com/user/repos?type=owner&per_page=100", {
    headers: githubHeaders(accessToken),
  });

  if (!res.ok) throw new Error(`GitHub repos fetch failed: ${res.status}`);
  return res.json();
}

async function fetchCommitsForRepo(
  accessToken: string,
  repo: GitHubRepo,
  since: string
): Promise<Commit[]> {
  try {
    const res = await fetch(
      `https://api.github.com/repos/${repo.full_name}/commits?since=${since}&per_page=100`,
      { headers: githubHeaders(accessToken) }
    );

    if (!res.ok) return [];

    const commits: GitHubCommit[] = await res.json();

    // Fetch file paths for each commit (cap at 5 commits per repo to limit API calls)
    const detailed = await Promise.all(
      commits.slice(0, 5).map((c) => fetchCommitDetail(accessToken, repo.full_name, c))
    );

    return detailed;
  } catch {
    return [];
  }
}

async function fetchCommitDetail(
  accessToken: string,
  repoFullName: string,
  commit: GitHubCommit
): Promise<Commit> {
  try {
    const res = await fetch(
      `https://api.github.com/repos/${repoFullName}/commits/${commit.sha}`,
      { headers: githubHeaders(accessToken) }
    );
    const detail: GitHubCommit = await res.json();
    return {
      repo: repoFullName,
      sha: commit.sha.slice(0, 7),
      message: commit.commit.message.split("\n")[0], // first line only
      date: commit.commit.author.date,
      url: commit.html_url,
      files: (detail.files ?? []).map((f) => f.filename).slice(0, 10),
    };
  } catch {
    return {
      repo: repoFullName,
      sha: commit.sha.slice(0, 7),
      message: commit.commit.message.split("\n")[0],
      date: commit.commit.author.date,
      url: commit.html_url,
      files: [],
    };
  }
}

function githubHeaders(accessToken: string) {
  return {
    Authorization: `Bearer ${accessToken}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
}
