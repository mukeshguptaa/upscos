// Thin client for a local Ollama server (https://ollama.com).
// Free + local: no API keys. Run `ollama serve` and pull the models
// referenced by OLLAMA_TEXT_MODEL and OLLAMA_VISION_MODEL.

const BASE_URL = process.env.OLLAMA_BASE_URL || "http://localhost:11434";
const TEXT_MODEL = process.env.OLLAMA_TEXT_MODEL || "llama3.1";
const VISION_MODEL = process.env.OLLAMA_VISION_MODEL || "llama3.2-vision";

export class OllamaError extends Error {}

type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
  images?: string[]; // base64-encoded images (no data: prefix)
};

async function chat(
  model: string,
  messages: ChatMessage[],
  opts: { json?: boolean } = {}
): Promise<string> {
  let res: Response;
  try {
    res = await fetch(`${BASE_URL}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        messages,
        stream: false,
        format: opts.json ? "json" : undefined,
        options: { temperature: 0.4 },
      }),
    });
  } catch (e) {
    throw new OllamaError(
      `Could not reach Ollama at ${BASE_URL}. Is it running? (\`ollama serve\`)`
    );
  }

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    if (res.status === 404) {
      throw new OllamaError(
        `Model "${model}" not found on Ollama. Pull it first: \`ollama pull ${model}\`. (${body})`
      );
    }
    throw new OllamaError(`Ollama request failed (${res.status}): ${body}`);
  }

  const data = (await res.json()) as { message?: { content?: string } };
  return data.message?.content ?? "";
}

export async function generateText(
  system: string,
  user: string
): Promise<string> {
  return chat(TEXT_MODEL, [
    { role: "system", content: system },
    { role: "user", content: user },
  ]);
}

export async function generateJson<T = unknown>(
  system: string,
  user: string
): Promise<T> {
  const raw = await chat(
    TEXT_MODEL,
    [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
    { json: true }
  );
  return safeParse<T>(raw);
}

// Send an image (base64) + prompt to the vision model. Used to read
// photos of handwritten answers.
export async function visionJson<T = unknown>(
  system: string,
  user: string,
  imageBase64: string
): Promise<T> {
  const raw = await chat(
    VISION_MODEL,
    [
      { role: "system", content: system },
      { role: "user", content: user, images: [imageBase64] },
    ],
    { json: true }
  );
  return safeParse<T>(raw);
}

function safeParse<T>(raw: string): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    // Models sometimes wrap JSON in prose or code fences. Recover the
    // first {...} or [...] block.
    const match = raw.match(/[\{\[][\s\S]*[\}\]]/);
    if (match) {
      try {
        return JSON.parse(match[0]) as T;
      } catch {
        /* fall through */
      }
    }
    throw new OllamaError(`Model did not return valid JSON. Got: ${raw.slice(0, 400)}`);
  }
}

export const models = { text: TEXT_MODEL, vision: VISION_MODEL, baseUrl: BASE_URL };
