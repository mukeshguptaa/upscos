import { generateText, generateJson, visionJson } from "./ollama";

// Keep prompts within a sane size for local models.
function clip(text: string, max = 8000): string {
  return text.length > max ? text.slice(0, max) + "\n...[truncated]" : text;
}

const SYSTEMS_THINKING_SYSTEM = `You are an expert tutor for a UPSC civil-services aspirant.
You teach a chapter from the very basics using SYSTEMS THINKING:
- Start from first principles; assume no prior knowledge.
- Define every key term in plain language before using it.
- Show how concepts CONNECT: causes and effects, feedback loops, stocks and flows, inputs and outputs.
- Use a "big picture first, then the parts" structure.
- Highlight second-order effects and interdependencies.
- Use simple analogies and a worked example.
- End with a short "How it all fits together" systems summary.
Write clear, well-structured Markdown with headings, bullet points, and bold key terms.`;

export async function teachChapter(
  title: string,
  content: string
): Promise<string> {
  return generateText(
    SYSTEMS_THINKING_SYSTEM,
    `Chapter title: "${title}"

Teach this chapter from the basics using systems thinking. Build a mental model the student can reason with, not just facts to memorize.

CHAPTER TEXT:
"""
${clip(content)}
"""`
  );
}

export type GeneratedQuestion = { prompt: string; rubric: string };

export async function generateQuestions(
  title: string,
  content: string,
  count = 5
): Promise<GeneratedQuestion[]> {
  const result = await generateJson<{ questions: GeneratedQuestion[] }>(
    `You are a UPSC examiner. Create exam-style questions that test conceptual understanding and the ability to connect ideas (systems thinking), not rote recall.
Return ONLY JSON of the form: {"questions":[{"prompt":"...","rubric":"what a strong answer must cover"}]}`,
    `Chapter title: "${title}"
Generate ${count} questions of mixed difficulty based ONLY on the chapter below.

CHAPTER TEXT:
"""
${clip(content)}
"""`
  );
  return (result.questions || []).slice(0, count);
}

export type Evaluation = {
  transcript: string;
  score: number; // 0-10
  feedback: string;
  strengths: string[];
  improvements: string[];
};

export async function evaluateHandwrittenAnswer(
  question: string,
  rubric: string | null,
  chapterContent: string,
  imageBase64: string
): Promise<Evaluation> {
  return visionJson<Evaluation>(
    `You are a strict but fair UPSC examiner. The image is a PHOTO of a student's HANDWRITTEN answer.
1. Transcribe the handwriting as faithfully as you can.
2. Evaluate the answer against the question, rubric, and source chapter.
3. Score from 0 to 10 (10 = excellent, complete, well-connected).
Reward conceptual understanding and connecting ideas; penalize factual errors and missing key points.
Return ONLY JSON:
{"transcript":"...","score":0-10,"feedback":"2-4 sentences","strengths":["..."],"improvements":["..."]}`,
    `QUESTION: ${question}
${rubric ? `RUBRIC (what a strong answer covers): ${rubric}` : ""}

SOURCE CHAPTER (for grading reference):
"""
${clip(chapterContent, 5000)}
"""

Read the handwritten answer in the image, transcribe it, then grade it.`,
    imageBase64
  );
}
