"use client";

import { useState } from "react";
import { marked } from "marked";

export default function LessonView({
  chapterId,
  initialLesson,
}: {
  chapterId: string;
  initialLesson: string | null;
}) {
  const [lesson, setLesson] = useState<string | null>(initialLesson);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function generate() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/chapters/${chapterId}/lesson`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate lesson");
      setLesson(data.lesson);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed");
    } finally {
      setBusy(false);
    }
  }

  if (!lesson) {
    return (
      <div className="mt-8 rounded-xl border bg-white p-8 text-center">
        <p className="text-slate-600">
          Generate a from-the-basics lesson that teaches this chapter using
          systems thinking.
        </p>
        {error && (
          <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}
        <button
          onClick={generate}
          disabled={busy}
          className="mt-4 rounded-lg bg-brand px-5 py-2.5 text-white font-medium hover:bg-brand-dark disabled:opacity-50"
        >
          {busy ? "Teaching… (this can take a minute)" : "Teach me this chapter"}
        </button>
      </div>
    );
  }

  return (
    <div className="mt-6">
      <div
        className="prose-lesson rounded-xl border bg-white p-6"
        dangerouslySetInnerHTML={{
          __html: marked.parse(lesson, { async: false }) as string,
        }}
      />
      <button
        onClick={generate}
        disabled={busy}
        className="mt-4 rounded-lg border px-4 py-2 text-sm hover:bg-slate-50 disabled:opacity-50"
      >
        {busy ? "Regenerating…" : "Regenerate lesson"}
      </button>
      {error && (
        <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
