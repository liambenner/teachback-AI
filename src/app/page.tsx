import Header from "@/components/Header";
import SubjectCard from "@/components/SubjectCard";
import { getAllQuizzes } from "@/lib/quizzes";

export default function Home() {
  const quizzes = getAllQuizzes();

  return (
    <>
      <Header />
      <main className="flex-1">
        {/* Hero */}
        <section className="max-w-5xl mx-auto px-6 pt-20 pb-16 text-center">
          <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 tracking-tight">
            Learn by <span className="text-indigo-600">teaching</span>
          </h1>
          <p className="mt-4 text-lg text-slate-500 max-w-2xl mx-auto">
            The best way to know if you truly understand something is to explain
            it in simple words. Pick a subject, teach it back, and get instant
            AI-powered feedback.
          </p>
        </section>

        {/* How it works */}
        <section className="max-w-5xl mx-auto px-6 pb-16">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
            <Step
              num="1"
              title="Read the concept"
              desc="You'll see a question about a key concept."
            />
            <Step
              num="2"
              title="Explain it simply"
              desc="Write your explanation as if teaching a friend."
            />
            <Step
              num="3"
              title="Get feedback"
              desc="AI evaluates your accuracy, clarity, and completeness."
            />
          </div>
        </section>

        {/* Subjects */}
        <section className="max-w-5xl mx-auto px-6 pb-20">
          <h2 className="text-xl font-semibold text-slate-900 mb-6">
            Choose a subject
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {quizzes.map((quiz) => (
              <SubjectCard key={quiz.id} quiz={quiz} />
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 py-6 text-center text-xs text-slate-400">
        teachback.ai — powered by Claude
      </footer>
    </>
  );
}

function Step({
  num,
  title,
  desc,
}: {
  num: string;
  title: string;
  desc: string;
}) {
  return (
    <div className="p-6">
      <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 font-bold flex items-center justify-center mx-auto mb-3">
        {num}
      </div>
      <h3 className="font-semibold text-slate-900">{title}</h3>
      <p className="text-sm text-slate-500 mt-1">{desc}</p>
    </div>
  );
}
