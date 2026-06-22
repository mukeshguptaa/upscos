import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { nextSchedule } from "@/lib/srs";

export const runtime = "nodejs";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const chapter = await prisma.chapter.findUnique({
      where: { id: params.id },
    });
    if (!chapter) {
      return NextResponse.json({ error: "Chapter not found." }, { status: 404 });
    }

    const body = await req.json().catch(() => ({}));
    const score = Math.max(0, Math.min(10, Number(body.score) || 0));

    const { intervalIndex, nextRevisionAt, intervalDays } = nextSchedule(
      chapter.intervalIndex,
      score
    );

    await prisma.$transaction([
      prisma.chapter.update({
        where: { id: chapter.id },
        data: { intervalIndex, lastScore: score, nextRevisionAt },
      }),
      prisma.revisionLog.create({
        data: {
          chapterId: chapter.id,
          score,
          nextDue: nextRevisionAt,
          note: `Reviewed at ${score.toFixed(1)}/10 · next in ${intervalDays} day${
            intervalDays === 1 ? "" : "s"
          }`,
        },
      }),
    ]);

    return NextResponse.json({ nextRevisionAt, intervalDays });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed." },
      { status: 500 }
    );
  }
}
