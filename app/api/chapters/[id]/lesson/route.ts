import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { teachChapter } from "@/lib/tutor";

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

    const lesson = await teachChapter(chapter.title, chapter.content);
    await prisma.chapter.update({
      where: { id: chapter.id },
      data: { lesson },
    });

    return NextResponse.json({ lesson });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to teach." },
      { status: 500 }
    );
  }
}
