import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { fetchWeeklyCommits } from "@/lib/github";

export async function GET() {
  try {
    const session = await auth();

    if (!session?.githubAccessToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const commits = await fetchWeeklyCommits(session.githubAccessToken);
    return NextResponse.json({ commits, count: commits.length });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
