import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import TestView from "./TestView";

export const dynamic = "force-dynamic";

export default async function TestPage({
  params,
}: {
  params: { id: string };
}) {
  const chapter = await prisma.chapter.findUnique({
    where: { id: params.id },
    include: {
      questions: {
        orderBy: { createdAt: "asc" },
        include: {
          answers: { orderBy: { createdAt: "desc" }, take: 1 },
        },
      },
    },
  });
  if (!chapter) notFound();

  const questions = chapter.questions.map((q) => ({
    id: q.id,
    prompt: q.prompt,
    rubric: q.rubric,
    latest: q.answers[0]
      ? {
          score: q.answers[0].score,
          feedback: q.answers[0].feedback,
          transcript: q.answers[0].transcript,
        }
      : null,
  }));

  return (
    <div>
      <Link href="/" className="text-sm text-slate-500 hover:text-brand">
        ← Dashboard
      </Link>
      <div className="flex items-center justify-between gap-4 flex-wrap mt-1">
        <h1 className="text-2xl font-bold">Test: {chapter.title}</h1>
        <Link
          href={`/learn/${chapter.id}`}
          className="text-sm text-slate-600 hover:text-brand"
        >
          ← Back to lesson
        </Link>
      </div>
      <p className="mt-2 text-slate-600">
        Answer each question on paper, then upload a photo of your handwritten
        answer. The examiner will read it, score it out of 10, and give
        feedback.
      </p>

      <TestView chapterId={chapter.id} initialQuestions={questions} />
    </div>
  );
}
