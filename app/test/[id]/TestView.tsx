"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type LatestAnswer = {
  score: number | null;
  feedback: string | null;
  transcript: string | null;
};

type Q = {
  id: string;
  prompt: string;
  rubric: string | null;
  latest: LatestAnswer | null;
};

export default function TestView({
  chapterId,
  initialQuestions,
}: {
  chapterId: string;
  initialQuestions: Q[];
}) {
  const router = useRouter();
  const [questions, setQuestions] = useState<Q[]>(initialQuestions);
  const [genBusy, setGenBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function generateQuestions() {
    setGenBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/chapters/${chapterId}/questions`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setQuestions(
        data.questions.map((q: any) => ({ ...q, latest: null }))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed");
    } finally {
      setGenBusy(false);
    }
  }

  function updateLatest(qid: string, latest: LatestAnswer) {
    setQuestions((qs) =>
      qs.map((q) => (q.id === qid ? { ...q, latest } : q))
    );
  }

  const scored = questions.filter((q) => q.latest?.score != null);
  const avg =
    scored.length > 0
      ? scored.reduce((s, q) => s + (q.latest!.score || 0), 0) / scored.length
      : null;

  async function logRevision() {
    if (avg == null) return;
    const res = await fetch(`/api/chapters/${chapterId}/review`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ score: avg }),
    });
    if (res.ok) router.push("/revision#" + chapterId);
  }

  return (
    <div className="mt-6 space-y-6">
      <div className="flex items-center gap-3">
        <button
          onClick={generateQuestions}
          disabled={genBusy}
          className="rounded-lg bg-brand px-4 py-2 text-white text-sm font-medium hover:bg-brand-dark disabled:opacity-50"
        >
          {genBusy
            ? "Generating…"
            : questions.length
            ? "Generate new questions"
            : "Generate questions"}
        </button>
        {avg != null && (
          <span className="text-sm text-slate-600">
            Average so far: <strong>{avg.toFixed(1)}/10</strong>
          </span>
        )}
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      {questions.length === 0 && !genBusy && (
        <p className="text-slate-500">
          No questions yet. Generate a set to start testing yourself.
        </p>
      )}

      {questions.map((q, i) => (
        <QuestionCard
          key={q.id}
          index={i + 1}
          question={q}
          onEvaluated={(latest) => updateLatest(q.id, latest)}
        />
      ))}

      {avg != null && (
        <div className="rounded-xl border bg-white p-5 flex items-center justify-between flex-wrap gap-3">
          <p className="text-slate-700">
            Done for this session? Log it to update your revision schedule.
          </p>
          <button
            onClick={logRevision}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-white text-sm font-medium hover:bg-emerald-700"
          >
            Log this revision ({avg.toFixed(1)}/10)
          </button>
        </div>
      )}
    </div>
  );
}

function QuestionCard({
  index,
  question,
  onEvaluated,
}: {
  index: number;
  question: Q;
  onEvaluated: (latest: LatestAnswer) => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const latest = question.latest;

  async function evaluate() {
    if (!file) return;
    setBusy(true);
    setError(null);
    const fd = new FormData();
    fd.append("image", file);
    try {
      const res = await fetch(`/api/questions/${question.id}/answer`, {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Evaluation failed");
      onEvaluated({
        score: data.score,
        feedback: data.feedback,
        transcript: data.transcript,
      });
      setFile(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-xl border bg-white p-5">
      <p className="font-medium">
        <span className="text-brand mr-1">Q{index}.</span>
        {question.prompt}
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <input
          type="file"
          accept="image/*"
          capture="environment"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          className="text-sm"
        />
        <button
          onClick={evaluate}
          disabled={busy || !file}
          className="rounded-md bg-brand px-3 py-1.5 text-white text-sm hover:bg-brand-dark disabled:opacity-50"
        >
          {busy ? "Reading & grading…" : "Submit answer photo"}
        </button>
      </div>

      {error && (
        <p className="mt-2 text-sm text-red-700">{error}</p>
      )}

      {latest?.score != null && (
        <div className="mt-4 rounded-lg bg-slate-50 p-4">
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-brand px-2.5 py-0.5 text-sm font-semibold text-white">
              {latest.score.toFixed(1)}/10
            </span>
            <span className="text-sm font-medium text-slate-700">
              Examiner feedback
            </span>
          </div>
          {latest.feedback && (
            <p className="mt-2 text-sm text-slate-700">{latest.feedback}</p>
          )}
          {latest.transcript && (
            <details className="mt-2">
              <summary className="cursor-pointer text-xs text-slate-500">
                What we read from your handwriting
              </summary>
              <p className="mt-1 text-xs text-slate-500 whitespace-pre-wrap">
                {latest.transcript}
              </p>
            </details>
          )}
        </div>
      )}
    </div>
  );
}
