import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { extractPdfText } from "@/lib/pdf";
import { saveFile } from "@/lib/storage";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const file = form.get("file");
    const title = (form.get("title") as string) || "Untitled chapter";

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const text = await extractPdfText(buffer);

    if (!text || text.length < 50) {
      return NextResponse.json(
        {
          error:
            "Could not extract readable text from this PDF. It may be a scanned image without a text layer.",
        },
        { status: 422 }
      );
    }

    const pdfPath = await saveFile("pdfs", file.name, buffer);

    const chapter = await prisma.chapter.create({
      data: { title, content: text, pdfPath },
    });

    return NextResponse.json({ id: chapter.id });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload failed." },
      { status: 500 }
    );
  }
}
