import { Story } from "@/types";

interface StoryCardProps {
  story: Story;
}

export default function StoryCard({ story }: StoryCardProps) {
  const date = new Date(story.publishedDate).toLocaleDateString("en-SG", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <article className="flex gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-900 text-sm font-bold text-white">
        {story.rank}
      </span>
      <div className="min-w-0">
        <a
          href={story.url}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-gray-900 hover:text-indigo-700"
        >
          {story.headline}
        </a>
        <p className="mt-1 text-xs text-gray-500">
          {story.source} · {date}
        </p>
        <p className="mt-2 text-sm text-gray-700">{story.summary}</p>
      </div>
    </article>
  );
}
