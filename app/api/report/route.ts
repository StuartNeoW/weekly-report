import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { fetchWeeklyCommits } from "@/lib/github";
import { summarizeCommits } from "@/lib/claude";
import { postReportToSlack } from "@/lib/slack";

export async function GET() {
  try {
    const session = await auth();

    if (!session?.githubAccessToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const commits = await fetchWeeklyCommits(session.githubAccessToken);
    const report = await summarizeCommits(commits);

    // Post to Slack in the background — don't fail the request if Slack errors
    postReportToSlack(report, session.user?.name ?? "Unknown").catch((err) => {
      console.error("Slack post failed:", err);
    });

    return NextResponse.json(report);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
