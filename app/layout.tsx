import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'vyk - Fastest Way to Learn Anything',
  description: 'AI note taker and intelligent study platform. Turn lectures, docs, and notes into interactive lessons, quizzes, and flashcards.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased bg-[#0c0d12] text-slate-100 selection:bg-purple-600 selection:text-white font-sans min-h-screen">{children}</body>
    </html>
  );
}
