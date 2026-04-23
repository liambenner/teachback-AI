"use client";

import type { Evaluation } from "@/lib/types";

const scoreColor = (s: number) =>
  s <= 3
    ? "text-red-600 bg-red-50"
    : s <= 5
      ? "text-orange-600 bg-orange-50"
      : s <= 7
        ? "text-amber-600 bg-amber-50"
        : "text-emerald-600 bg-emerald-50";

function avgScore(e: Evaluation) {
  return (
    (e.accuracyScore + e.clarityScore + e.completenessScore) /
    3
  ).toFixed(1);
}

export default function FeedbackPanel({
  evaluation,
}: {
  evaluation: Evaluation;
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-5 animate-in">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-slate-900">Your Evaluation</h3>
        <span className="text-sm text-slate-400">
          Avg: {avgScore(evaluation)} / 10
        </span>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <ScoreCard label="Accuracy" score={evaluation.accuracyScore} />
        <ScoreCard label="Clarity" score={evaluation.clarityScore} />
        <ScoreCard label="Completeness" score={evaluation.completenessScore} />
      </div>

      <div className="space-y-4">
        <FeedbackSection
          title="Accuracy"
          icon="🎯"
          score={evaluation.accuracyScore}
          content={evaluation.accuracy}
        />
        <FeedbackSection
          title="Clarity"
          icon="💡"
          score={evaluation.clarityScore}
          content={evaluation.clarity}
        />
        <FeedbackSection
          title="Completeness"
          icon="📋"
          score={evaluation.completenessScore}
          content={evaluation.completeness}
        />
      </div>

      <div className="bg-indigo-50 border border-indigo-100 rounded-lg p-4">
        <p className="text-sm font-medium text-indigo-900 mb-1">Suggestion</p>
        <p className="text-sm text-indigo-700">{evaluation.suggestion}</p>
      </div>
    </div>
  );
}

function ScoreCard({ label, score }: { label: string; score: number }) {
  return (
    <div className={`rounded-lg p-3 text-center ${scoreColor(score)}`}>
      <p className="text-2xl font-bold">{score}/10</p>
      <p className="text-xs font-medium mt-0.5">{label}</p>
    </div>
  );
}

function FeedbackSection({
  title,
  icon,
  score,
  content,
}: {
  title: string;
  icon: string;
  score: number;
  content: string;
}) {
  return (
    <div className="border-l-2 border-slate-200 pl-4">
      <div className="flex items-center gap-2 mb-1">
        <p className="text-sm font-medium text-slate-700">
          {icon} {title}
        </p>
        <span
          className={`text-xs font-semibold px-1.5 py-0.5 rounded ${scoreColor(score)}`}
        >
          {score}/10
        </span>
      </div>
      <p className="text-sm text-slate-600">{content}</p>
    </div>
  );
}
