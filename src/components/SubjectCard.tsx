import Link from "next/link";
import type { Quiz } from "@/lib/types";

export default function SubjectCard({ quiz }: { quiz: Quiz }) {
  return (
    <Link
      href={`/quiz/${quiz.id}`}
      className="group block bg-white rounded-xl border border-slate-200 p-6 hover:border-indigo-300 hover:shadow-md transition-all duration-200"
    >
      <div className="text-4xl mb-4">{quiz.icon}</div>
      <h3 className="font-semibold text-lg text-slate-900 group-hover:text-indigo-600 transition-colors">
        {quiz.subject}
      </h3>
      <p className="text-sm text-slate-500 mt-1">{quiz.description}</p>
      <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
        <span className="bg-slate-100 px-2 py-1 rounded-full">
          {quiz.questions.length} questions
        </span>
      </div>
    </Link>
  );
}
