import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { generateQuestions } from "@/lib/tutor";

export const runtime = "nodejs";
export const maxDuration = 300;

export async function POST(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const chapter = await prisma.chapter.findUnique({
      where: { id: params.id },
    });
    if (!chapter) {
      return NextResponse.json({ error: "Chapter not found." }, { status: 404 });
    }

    const generated = await generateQuestions(chapter.title, chapter.content, 5);
    if (generated.length === 0) {
      return NextResponse.json(
        { error: "The model returned no questions. Try again." },
        { status: 502 }
      );
    }

    const created = await prisma.$transaction(
      generated.map((q) =>
        prisma.question.create({
          data: {
            chapterId: chapter.id,
            prompt: q.prompt,
            rubric: q.rubric,
          },
          select: { id: true, prompt: true, rubric: true },
        })
      )
    );

    return NextResponse.json({ questions: created });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed." },
      { status: 500 }
    );
  }
}
