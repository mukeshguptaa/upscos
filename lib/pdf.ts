// Extract plain text from a PDF buffer. pdf-parse is CommonJS, so we
// require it lazily to avoid bundling issues in the Next.js server.
export async function extractPdfText(buffer: Buffer): Promise<string> {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const pdfParse = require("pdf-parse") as (b: Buffer) => Promise<{ text: string }>;
  const data = await pdfParse(buffer);
  // Collapse runs of blank lines but keep paragraph structure.
  return (data.text || "").replace(/\n{3,}/g, "\n\n").trim();
}
