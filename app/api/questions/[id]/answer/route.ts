import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { saveFile } from "@/lib/storage";
import { evaluateHandwrittenAnswer } from "@/lib/tutor";

export const runtime = "nodejs";
export const maxDuration = 300;

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const question = await prisma.question.findUnique({
      where: { id: params.id },
      include: { chapter: true },
    });
    if (!question) {
      return NextResponse.json({ error: "Question not found." }, { status: 404 });
    }

    const form = await req.formData();
    const image = form.get("image");
    if (!(image instanceof File)) {
      return NextResponse.json({ error: "No image provided." }, { status: 400 });
    }

    const buffer = Buffer.from(await image.arrayBuffer());
    const imagePath = await saveFile("answers", image.name || "answer.jpg", buffer);
    const imageBase64 = buffer.toString("base64");

    const evaluation = await evaluateHandwrittenAnswer(
      question.prompt,
      question.rubric,
      question.chapter.content,
      imageBase64
    );

    const score = clampScore(evaluation.score);

    const answer = await prisma.answer.create({
      data: {
        questionId: question.id,
        imagePath,
        transcript: evaluation.transcript ?? null,
        score,
        feedback: evaluation.feedback ?? null,
      },
    });

    return NextResponse.json({
      id: answer.id,
      score,
      feedback: evaluation.feedback,
      transcript: evaluation.transcript,
      strengths: evaluation.strengths,
      improvements: evaluation.improvements,
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Evaluation failed." },
      { status: 500 }
    );
  }
}

function clampScore(n: unknown): number {
  const v = typeof n === "number" ? n : Number(n);
  if (!Number.isFinite(v)) return 0;
  return Math.max(0, Math.min(10, v));
}
