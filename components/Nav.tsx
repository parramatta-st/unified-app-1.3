import Link from 'next/link';
import { useEffect, useState } from 'react';

export default function Nav() {
  const [dark, setDark] = useState<boolean>(true);
  const [tutor, setTutor] = useState<string>('');
  const [campus, setCampus] = useState<string>('');

  useEffect(() => {
    setTutor(typeof window !== 'undefined' ? (localStorage.getItem('st_tutor') || '') : '');
    setCampus(typeof window !== 'undefined' ? (localStorage.getItem('st_campus') || '') : '');
    const saved = typeof window !== 'undefined' ? (localStorage.getItem('st_theme') || 'dark') : 'dark';
    if (saved === 'light') document.documentElement.classList.remove('dark');
    else document.documentElement.classList.add('dark');
    setDark(saved !== 'light');
  }, []);

  const toggle = () => {
    const next = dark ? 'light' : 'dark';
    localStorage.setItem('st_theme', next);
    if (next === 'light') document.documentElement.classList.remove('dark');
    else document.documentElement.classList.add('dark');
    setDark(!dark);
  };

  return (
    <header className="sticky top-0 z-40 backdrop-blur supports-[backdrop-filter]:bg-black/40 bg-black/50 text-white">
      <div className="mx-auto max-w-5xl px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img src={process.env.NEXT_PUBLIC_CAMPUS_LOGO_URL || '/favicon.svg'} alt="logo" className="h-7 w-7 rounded" />
          <span className="font-semibold">{process.env.NEXT_PUBLIC_CAMPUS_NAME || 'Success Tutoring'}</span>
          <nav className="ml-6 flex items-center gap-4 text-sm">
            <Link href="/" className="hover:underline">Home</Link>
            <Link href="/feedback" className="hover:underline">Feedback</Link>
            <Link href="/print" className="hover:underline">Print</Link>
          </nav>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <span className="hidden sm:inline opacity-80">{campus} · {tutor}</span>
          <button onClick={toggle} className="rounded border border-white/20 px-2 py-1">
            {dark ? '🌙' : '☀️'}
          </button>
        </div>
      </div>
    </header>
  );
}
