"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import Header from "@/components/Header";
import ProgressBar from "@/components/ProgressBar";
import FeedbackPanel from "@/components/FeedbackPanel";
import type {
  Quiz,
  Question,
  Turn,
  TutorDecision,
  Evaluation,
} from "@/lib/types";

type QuestionRecord = { turns: Turn[]; evaluation: Evaluation | null };

const scoreColor = (s: number) =>
  s <= 3
    ? "text-red-600 bg-red-50"
    : s <= 5
      ? "text-orange-600 bg-orange-50"
      : s <= 7
        ? "text-amber-600 bg-amber-50"
        : "text-emerald-600 bg-emerald-50";

export default function QuizPage() {
  const params = useParams();
  const router = useRouter();
  const subjectId = params.subjectId as string;

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [concluded, setConcluded] = useState(false);
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [records, setRecords] = useState<Record<string, QuestionRecord>>({});
  const [finished, setFinished] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    import(`@/data/${subjectId}.json`)
      .then((mod) => setQuiz(mod.default as Quiz))
      .catch(() => setQuiz(null));
  }, [subjectId]);

  if (!quiz) {
    return (
      <>
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <p className="text-slate-400">Loading quiz...</p>
        </div>
      </>
    );
  }

  const question: Question = quiz.questions[currentIndex];

  async function runEvaluation(finalTurns: Turn[]) {
    setIsEvaluating(true);
    try {
      const res = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, turns: finalTurns }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Evaluation failed");
      }
      const evalResult = (await res.json()) as Evaluation;
      setEvaluation(evalResult);
      setRecords((prev) => ({
        ...prev,
        [question.id]: { turns: finalTurns, evaluation: evalResult },
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setRecords((prev) => ({
        ...prev,
        [question.id]: { turns: finalTurns, evaluation: null },
      }));
    } finally {
      setIsEvaluating(false);
    }
  }

  async function handleSubmit() {
    const text = input.trim();
    if (text.length < 10 || concluded) return;

    const newTurns: Turn[] = [...turns, { role: "student", text }];
    setTurns(newTurns);
    setInput("");
    setIsSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/converse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, turns: newTurns }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Request failed");
      }
      const decision = (await res.json()) as TutorDecision;
      const withTutor: Turn[] = [
        ...newTurns,
        { role: "tutor", text: decision.text },
      ];
      setTurns(withTutor);
      if (decision.action === "stop") {
        setConcluded(true);
        runEvaluation(withTutor);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleNext() {
    if (currentIndex + 1 >= quiz!.questions.length) {
      setFinished(true);
    } else {
      setCurrentIndex((i) => i + 1);
      setTurns([]);
      setInput("");
      setConcluded(false);
      setEvaluation(null);
      setIsEvaluating(false);
      setError(null);
    }
  }

  if (finished) {
    const evaluated = Object.values(records).filter(
      (r): r is QuestionRecord & { evaluation: Evaluation } =>
        r.evaluation !== null,
    );
    const n = evaluated.length;
    const avgAccuracy = n
      ? evaluated.reduce((s, r) => s + r.evaluation.accuracyScore, 0) / n
      : 0;
    const avgClarity = n
      ? evaluated.reduce((s, r) => s + r.evaluation.clarityScore, 0) / n
      : 0;
    const avgCompleteness = n
      ? evaluated.reduce((s, r) => s + r.evaluation.completenessScore, 0) / n
      : 0;
    const avgOverall = n ? (avgAccuracy + avgClarity + avgCompleteness) / 3 : 0;

    return (
      <>
        <Header />
        <main className="max-w-2xl mx-auto px-6 py-16 animate-in">
          <div className="text-center mb-10">
            <h1 className="text-3xl font-bold text-slate-900 mb-2">
              Quiz Complete!
            </h1>
            <p className="text-slate-500">{quiz.subject}</p>
            {n > 0 && (
              <>
                <p className="text-sm text-slate-400 mt-2">
                  Overall average: {avgOverall.toFixed(1)} / 10
                </p>
                <div className="mt-6 grid grid-cols-3 gap-3 max-w-sm mx-auto">
                  <div
                    className={`rounded-lg p-3 text-center ${scoreColor(Math.round(avgAccuracy))}`}
                  >
                    <p className="text-2xl font-bold">
                      {avgAccuracy.toFixed(1)}/10
                    </p>
                    <p className="text-xs font-medium mt-0.5">Accuracy</p>
                  </div>
                  <div
                    className={`rounded-lg p-3 text-center ${scoreColor(Math.round(avgClarity))}`}
                  >
                    <p className="text-2xl font-bold">
                      {avgClarity.toFixed(1)}/10
                    </p>
                    <p className="text-xs font-medium mt-0.5">Clarity</p>
                  </div>
                  <div
                    className={`rounded-lg p-3 text-center ${scoreColor(Math.round(avgCompleteness))}`}
                  >
                    <p className="text-2xl font-bold">
                      {avgCompleteness.toFixed(1)}/10
                    </p>
                    <p className="text-xs font-medium mt-0.5">Completeness</p>
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="space-y-4">
            {quiz.questions.map((q, i) => {
              const rec = records[q.id];
              return (
                <div
                  key={q.id}
                  className="bg-white rounded-xl border border-slate-200 p-5"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium text-slate-900">
                      {i + 1}. {q.concept}
                    </h3>
                    {rec?.evaluation && (
                      <div className="flex gap-2 text-xs">
                        <span
                          className={`px-1.5 py-0.5 rounded font-semibold ${scoreColor(rec.evaluation.accuracyScore)}`}
                        >
                          A:{rec.evaluation.accuracyScore}/10
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded font-semibold ${scoreColor(rec.evaluation.clarityScore)}`}
                        >
                          C:{rec.evaluation.clarityScore}/10
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded font-semibold ${scoreColor(rec.evaluation.completenessScore)}`}
                        >
                          Co:{rec.evaluation.completenessScore}/10
                        </span>
                      </div>
                    )}
                  </div>
                  {rec ? (
                    <p className="text-sm text-slate-500">
                      {rec.turns.filter((t) => t.role === "student").length}{" "}
                      explanation
                      {rec.turns.filter((t) => t.role === "student").length ===
                      1
                        ? ""
                        : "s"}
                    </p>
                  ) : (
                    <p className="text-sm text-slate-400 italic">Skipped</p>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-10 text-center">
            <button
              onClick={() => router.push("/")}
              className="px-6 py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors"
            >
              Back to Subjects
            </button>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="max-w-2xl mx-auto px-6 py-10">
        <ProgressBar current={currentIndex} total={quiz.questions.length} />

        <div className="mt-8 animate-in">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-medium uppercase tracking-wide text-indigo-500 bg-indigo-50 px-2 py-0.5 rounded">
              {question.difficulty}
            </span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mt-2">
            {question.concept}
          </h2>
          <p className="text-slate-600 mt-3 leading-relaxed">
            {question.prompt}
          </p>
        </div>

        {turns.length > 0 && (
          <div className="mt-8 space-y-4">
            {turns.map((t, i) => (
              <div
                key={i}
                className={`rounded-xl border p-4 ${
                  t.role === "tutor"
                    ? "bg-indigo-50 border-indigo-100"
                    : "bg-white border-slate-200"
                }`}
              >
                <p
                  className={`text-xs font-medium uppercase tracking-wide mb-1 ${
                    t.role === "tutor" ? "text-indigo-500" : "text-slate-400"
                  }`}
                >
                  {t.role === "tutor" ? "Tutor" : "You"}
                </p>
                <p className="text-slate-800 whitespace-pre-wrap leading-relaxed">
                  {t.text}
                </p>
              </div>
            ))}
          </div>
        )}

        {!concluded && (
          <div className="mt-6 space-y-3">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                turns.length === 0
                  ? "Explain the concept in your own words..."
                  : "Your response..."
              }
              disabled={isSubmitting}
              rows={turns.length === 0 ? 6 : 4}
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none disabled:opacity-50 disabled:bg-slate-50"
            />
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">
                {input.trim().length} characters
              </span>
              <button
                onClick={handleSubmit}
                disabled={isSubmitting || input.trim().length < 10}
                className="px-6 py-2.5 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Thinking...
                  </>
                ) : turns.length === 0 ? (
                  "Start"
                ) : (
                  "Send"
                )}
              </button>
            </div>
            {error && <p className="text-sm text-red-500 mt-2">{error}</p>}
          </div>
        )}

        {concluded && isEvaluating && (
          <div className="mt-8 flex items-center gap-3 text-slate-500">
            <span className="w-4 h-4 border-2 border-slate-300 border-t-indigo-600 rounded-full animate-spin" />
            Evaluating your explanation...
          </div>
        )}

        {concluded && evaluation && (
          <div className="mt-8 space-y-4">
            <FeedbackPanel evaluation={evaluation} />
            <div className="flex justify-end">
              <button
                onClick={handleNext}
                className="px-6 py-2.5 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors"
              >
                {currentIndex + 1 >= quiz.questions.length
                  ? "See Results"
                  : "Next Question"}
              </button>
            </div>
          </div>
        )}

        {concluded && !isEvaluating && !evaluation && (
          <div className="mt-8 space-y-3">
            {error && <p className="text-sm text-red-500">{error}</p>}
            <div className="flex justify-end">
              <button
                onClick={handleNext}
                className="px-6 py-2.5 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors"
              >
                {currentIndex + 1 >= quiz.questions.length
                  ? "See Results"
                  : "Next Question"}
              </button>
            </div>
          </div>
        )}
      </main>
    </>
  );
}
