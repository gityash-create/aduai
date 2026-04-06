'use client';
import { useAuthGuard } from '@/lib/useAuthGuard';
import Navbar from '@/components/Navbar';
import Link from 'next/link';
import { Image, Video, BookOpen, BarChart2, GitBranch } from 'lucide-react';

const actions = [
  {
    href: '/generate/diagram',
    icon: <GitBranch className="w-8 h-8 text-indigo-500" />,
    title: 'Generate Diagram',
    desc: 'Flowcharts, mind maps, timelines — AI-powered & free.',
    bg: 'bg-indigo-50',
  },
  {
    href: '/generate/infographic',
    icon: <Image className="w-8 h-8 text-violet-500" />,
    title: 'Generate Infographic',
    desc: 'AI image infographic via Pollinations.ai.',
    bg: 'bg-violet-50',
  },
  {
    href: '/generate/video',
    icon: <Video className="w-8 h-8 text-purple-500" />,
    title: 'Generate Video',
    desc: 'AI script + Pexels footage + voice narration.',
    bg: 'bg-purple-50',
  },
  {
    href: '/library',
    icon: <BookOpen className="w-8 h-8 text-cyan-500" />,
    title: 'Browse Library',
    desc: 'Find community-reviewed content.',
    bg: 'bg-cyan-50',
  },
  {
    href: '/analytics',
    icon: <BarChart2 className="w-8 h-8 text-green-500" />,
    title: 'Analytics',
    desc: 'Track your content trends.',
    bg: 'bg-green-50',
  },
];

export default function Dashboard() {
  const { session, loading } = useAuthGuard();

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  return (
    <>
      <Navbar />
      <main className="max-w-5xl mx-auto px-6 py-12">
        <h1 className="text-3xl font-bold mb-2">
          Welcome back, {session?.user?.name?.split(' ')[0]}
        </h1>
        <p className="text-gray-500 mb-10">What would you like to create today?</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {actions.map((a) => (
            <Link
              key={a.href}
              href={a.href}
              className={`${a.bg} rounded-xl p-6 flex flex-col gap-3 hover:shadow-md transition`}
            >
              {a.icon}
              <h2 className="font-semibold">{a.title}</h2>
              <p className="text-sm text-gray-500">{a.desc}</p>
            </Link>
          ))}
        </div>
      </main>
    </>
  );
}
