import Link from "next/link";
import { prisma } from "@/lib/db";
import { isDue, daysUntil } from "@/lib/srs";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const chapters = await prisma.chapter.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { questions: true } } },
  });

  return (
    <div className="space-y-8">
      <section>
        <h1 className="text-3xl font-bold">Master any chapter</h1>
        <p className="mt-2 text-slate-600">
          Upload a PDF, learn it from first principles with systems thinking,
          test yourself with handwritten answers, and revise right on schedule.
        </p>
        <Link
          href="/upload"
          className="inline-block mt-4 rounded-lg bg-brand px-5 py-2.5 text-white font-medium hover:bg-brand-dark"
        >
          + Upload a chapter
        </Link>
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-4">Your chapters</h2>
        {chapters.length === 0 ? (
          <p className="text-slate-500">
            No chapters yet. Upload your first PDF to get started.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {chapters.map((c) => {
              const due = isDue(c.nextRevisionAt);
              const dleft = daysUntil(c.nextRevisionAt);
              return (
                <div
                  key={c.id}
                  className="rounded-xl border bg-white p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-lg">{c.title}</h3>
                    {c.lastScore != null && (
                      <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium">
                        last {c.lastScore.toFixed(1)}/10
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-sm text-slate-500">
                    {c._count.questions} questions ·{" "}
                    {c.nextRevisionAt
                      ? due
                        ? "Revision due now"
                        : `Revise in ${dleft} day${dleft === 1 ? "" : "s"}`
                      : "Not reviewed yet"}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2 text-sm">
                    <Link
                      href={`/learn/${c.id}`}
                      className="rounded-md border px-3 py-1.5 hover:bg-slate-50"
                    >
                      Learn
                    </Link>
                    <Link
                      href={`/test/${c.id}`}
                      className="rounded-md border px-3 py-1.5 hover:bg-slate-50"
                    >
                      Test me
                    </Link>
                    <Link
                      href={`/revision#${c.id}`}
                      className="rounded-md border px-3 py-1.5 hover:bg-slate-50"
                    >
                      Revision
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
