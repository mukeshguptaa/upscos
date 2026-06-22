import Link from "next/link";
import { prisma } from "@/lib/db";
import { isDue, daysUntil } from "@/lib/srs";

export const dynamic = "force-dynamic";

function fmt(d: Date | null | undefined) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default async function RevisionPage() {
  const chapters = await prisma.chapter.findMany({
    orderBy: [{ nextRevisionAt: "asc" }],
    include: {
      reviews: { orderBy: { reviewedAt: "desc" }, take: 5 },
    },
  });

  const due = chapters.filter((c) => c.nextRevisionAt && isDue(c.nextRevisionAt));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Revision log</h1>
        <p className="mt-2 text-slate-600">
          Spaced repetition schedules each chapter automatically. Strong scores
          push the next revision further out; weak ones bring it closer.
        </p>
      </div>

      {due.length > 0 && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4">
          <p className="font-medium text-amber-900">
            Due for revision now ({due.length})
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {due.map((c) => (
              <Link
                key={c.id}
                href={`/test/${c.id}`}
                className="rounded-md bg-amber-600 px-3 py-1.5 text-sm text-white hover:bg-amber-700"
              >
                Revise: {c.title}
              </Link>
            ))}
          </div>
        </div>
      )}

      {chapters.length === 0 ? (
        <p className="text-slate-500">No chapters yet.</p>
      ) : (
        <div className="space-y-4">
          {chapters.map((c) => {
            const dleft = daysUntil(c.nextRevisionAt);
            const dueNow = c.nextRevisionAt && isDue(c.nextRevisionAt);
            return (
              <div
                key={c.id}
                id={c.id}
                className="rounded-xl border bg-white p-5 scroll-mt-20"
              >
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div>
                    <h3 className="font-semibold text-lg">{c.title}</h3>
                    <p className="text-sm text-slate-500 mt-0.5">
                      {c.lastScore != null
                        ? `Last score ${c.lastScore.toFixed(1)}/10 · `
                        : "Not reviewed yet · "}
                      {c.nextRevisionAt
                        ? dueNow
                          ? "due now"
                          : `next revision ${fmt(c.nextRevisionAt)} (in ${dleft} day${
                              dleft === 1 ? "" : "s"
                            })`
                        : "no revision scheduled"}
                    </p>
                  </div>
                  <Link
                    href={`/test/${c.id}`}
                    className="rounded-lg border px-3 py-1.5 text-sm hover:bg-slate-50"
                  >
                    Revise now
                  </Link>
                </div>

                {c.reviews.length > 0 && (
                  <table className="mt-4 w-full text-sm">
                    <thead>
                      <tr className="text-left text-slate-400">
                        <th className="font-normal py-1">Reviewed</th>
                        <th className="font-normal py-1">Score</th>
                        <th className="font-normal py-1">Next due</th>
                      </tr>
                    </thead>
                    <tbody>
                      {c.reviews.map((r) => (
                        <tr key={r.id} className="border-t">
                          <td className="py-1.5">{fmt(r.reviewedAt)}</td>
                          <td className="py-1.5">
                            {r.score != null ? `${r.score.toFixed(1)}/10` : "—"}
                          </td>
                          <td className="py-1.5">{fmt(r.nextDue)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
