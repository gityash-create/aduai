import Link from 'next/link';
import { BookOpen, Image, Video, Users } from 'lucide-react';

const features = [
  {
    icon: <Image className="w-8 h-8 text-primary" />,
    title: 'AI Infographics',
    desc: 'Generate visual diagrams and infographics for any topic, subject, or grade level.',
  },
  {
    icon: <Video className="w-8 h-8 text-secondary" />,
    title: 'AI Videos',
    desc: 'Create short chapter intro videos with AI voiceovers and stock footage.',
  },
  {
    icon: <Users className="w-8 h-8 text-accent" />,
    title: 'Community Library',
    desc: 'Browse and share educator-reviewed content with teachers worldwide.',
  },
  {
    icon: <BookOpen className="w-8 h-8 text-green-500" />,
    title: 'Teacher Analytics',
    desc: 'Track trends across topics, chapters, and grade levels.',
  },
];

export default function LandingPage() {
  return (
    <main className="min-h-screen">
      {/* Hero */}
      <section className="bg-gradient-to-br from-indigo-600 to-purple-700 text-white py-24 px-6 text-center">
        <h1 className="text-5xl font-bold mb-4">AI Content Generator</h1>
        <p className="text-xl text-indigo-100 mb-8 max-w-2xl mx-auto">
          Designed for teachers. Create infographics, diagrams, and intro videos for your classroom — free.
        </p>
        <div className="flex gap-4 justify-center">
          <Link
            href="/auth/login"
            className="bg-white text-indigo-700 font-semibold px-8 py-3 rounded-lg hover:bg-indigo-50 transition"
          >
            Get Started Free
          </Link>
          <Link
            href="/library"
            className="border border-white text-white font-semibold px-8 py-3 rounded-lg hover:bg-white/10 transition"
          >
            Browse Library
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-6 max-w-5xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-12">Everything you need in one place</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((f) => (
            <div key={f.title} className="bg-white rounded-xl shadow p-6 flex flex-col gap-3">
              {f.icon}
              <h3 className="font-semibold text-lg">{f.title}</h3>
              <p className="text-gray-500 text-sm">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="text-center py-8 text-gray-400 text-sm border-t">
        © {new Date().getFullYear()} AI Content Generator for Educators — Built with free-tier APIs
      </footer>
    </main>
  );
}
