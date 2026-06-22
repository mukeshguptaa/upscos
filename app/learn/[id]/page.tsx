import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import LessonView from "./LessonView";

export const dynamic = "force-dynamic";

export default async function LearnPage({
  params,
}: {
  params: { id: string };
}) {
  const chapter = await prisma.chapter.findUnique({
    where: { id: params.id },
  });
  if (!chapter) notFound();

  return (
    <div>
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <Link href="/" className="text-sm text-slate-500 hover:text-brand">
            ← Dashboard
          </Link>
          <h1 className="text-2xl font-bold mt-1">{chapter.title}</h1>
        </div>
        <Link
          href={`/test/${chapter.id}`}
          className="rounded-lg bg-brand px-4 py-2 text-white text-sm font-medium hover:bg-brand-dark"
        >
          Test me on this →
        </Link>
      </div>

      <LessonView chapterId={chapter.id} initialLesson={chapter.lesson} />
    </div>
  );
}
