import Link from "next/link";

export default function Header() {
  return (
    <header className="border-b border-slate-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">T</span>
          </div>
          <span className="font-semibold text-lg text-slate-900">
            teachback<span className="text-indigo-600">.ai</span>
          </span>
        </Link>
        <nav className="text-sm text-slate-500">
          Learn by teaching
        </nav>
      </div>
    </header>
  );
}
