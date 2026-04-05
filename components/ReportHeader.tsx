interface ReportHeaderProps {
  weekStart: string;
  weekEnd: string;
  generatedAt: string;
}

export default function ReportHeader({ weekStart, weekEnd, generatedAt }: ReportHeaderProps) {
  const fmt = (iso: string) =>
    new Date(iso).toLocaleDateString("en-SG", { month: "short", day: "numeric", year: "numeric" });

  return (
    <header className="rounded-xl bg-indigo-900 px-8 py-10 text-white">
      <p className="text-sm font-medium uppercase tracking-widest text-indigo-300">AI Weekly Digest</p>
      <h1 className="mt-2 text-3xl font-bold">Top 10 AI Stories</h1>
      <p className="mt-1 text-indigo-200">
        {fmt(weekStart)} – {fmt(weekEnd)}
      </p>
      <p className="mt-4 text-xs text-indigo-400">Generated {fmt(generatedAt)} · Powered by Claude</p>
    </header>
  );
}
