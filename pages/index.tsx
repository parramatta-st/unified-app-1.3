import Nav from '../components/Nav';
import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-100 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100">
      <Nav />
      <main className="mx-auto max-w-5xl px-4 py-6">
        <h1 className="text-xl font-semibold mb-4">Success Tutoring Portal</h1>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          <Link href="/feedback" className="rounded-xl p-4 bg-white dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800 hover:ring-2 hover:ring-orange-500 transition">
            <div className="text-4xl mb-2">✉️</div>
            <div className="font-medium">Feedback</div>
            <div className="text-xs opacity-70">Send lesson emails in seconds</div>
          </Link>
          <Link href="/print" className="rounded-xl p-4 bg-white dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800 hover:ring-2 hover:ring-orange-500 transition">
            <div className="text-4xl mb-2">🖨️</div>
            <div className="font-medium">Print</div>
            <div className="text-xs opacity-70">Lesson · Revision · Homework</div>
          </Link>
        </div>
      </main>
    </div>
  );
}
