'use client';
import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import { useAuthGuard } from '@/lib/useAuthGuard';
import { fetchAnalytics } from '@/lib/api';
import { BarChart2, BookOpen, Users, Layers } from 'lucide-react';

interface AnalyticsData {
  topSubjects: { subject: string; count: number }[];
  topTopics:   { topic: string;   count: number }[];
  gradeBreakdown: { grade: string; count: number }[];
  totalGenerated: number;
}

function BarChart({
  data,
  labelKey,
  valueKey,
  color,
}: {
  data: Record<string, any>[];
  labelKey: string;
  valueKey: string;
  color: string;
}) {
  const max = Math.max(...data.map((d) => d[valueKey]), 1);
  return (
    <div className="flex flex-col gap-3">
      {data.map((d) => (
        <div key={d[labelKey]}>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-gray-700 truncate max-w-[70%]">{d[labelKey]}</span>
            <span className="font-semibold text-gray-600">{d[valueKey]}</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-2.5">
            <div
              className={`h-2.5 rounded-full transition-all duration-700 ${color}`}
              style={{ width: `${(d[valueKey] / max) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function DonutSlice({ percentage, color }: { percentage: number; color: string }) {
  const r = 40;
  const circ = 2 * Math.PI * r;
  const dash = (percentage / 100) * circ;
  return (
    <circle
      r={r}
      cx={50}
      cy={50}
      fill="none"
      strokeWidth={12}
      className={color}
      strokeDasharray={`${dash} ${circ}`}
      strokeLinecap="round"
      transform="rotate(-90 50 50)"
    />
  );
}

export default function AnalyticsPage() {
  const { loading: authLoading } = useAuthGuard();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    fetchAnalytics().then((d) => { setData(d); setLoading(false); });
  }, [authLoading]);

  if (authLoading || loading) return (
    <>
      <Navbar />
      <main className="max-w-5xl mx-auto px-6 py-12 animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-48 mb-2" />
        <div className="h-4 bg-gray-100 rounded w-64 mb-10" />
        <div className="grid grid-cols-3 gap-6 mb-10">
          {[1,2,3].map((i) => <div key={i} className="h-28 bg-gray-100 rounded-xl" />)}
        </div>
        <div className="grid grid-cols-2 gap-8">
          {[1,2].map((i) => <div key={i} className="h-64 bg-gray-100 rounded-xl" />)}
        </div>
      </main>
    </>
  );

  if (!data) return null;

  const totalTopSubjects = data.topSubjects.reduce((a, b) => a + b.count, 0) || 1;

  return (
    <>
      <Navbar />
      <main className="max-w-5xl mx-auto px-6 py-12">
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
          <BarChart2 className="w-8 h-8 text-indigo-600" /> Teacher Analytics
        </h1>
        <p className="text-gray-500 mb-10">Your content generation trends at a glance.</p>

        {/* Stat cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
          {[
            { label: 'Total Generations', value: data.totalGenerated, icon: <Layers className="w-6 h-6 text-indigo-500" />, bg: 'bg-indigo-50' },
            { label: 'Subjects Covered',  value: data.topSubjects.length, icon: <BookOpen className="w-6 h-6 text-purple-500" />, bg: 'bg-purple-50' },
            { label: 'Grade Levels',      value: data.gradeBreakdown.length, icon: <Users className="w-6 h-6 text-cyan-500" />, bg: 'bg-cyan-50' },
          ].map((s) => (
            <div key={s.label} className={`${s.bg} rounded-xl p-6 flex items-center gap-4`}>
              {s.icon}
              <div>
                <p className="text-3xl font-bold">{s.value}</p>
                <p className="text-sm text-gray-500">{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Top Subjects bar chart */}
          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="font-semibold text-lg mb-6 flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-indigo-500 inline-block" />
              Top Subjects
            </h2>
            {data.topSubjects.length === 0 ? (
              <p className="text-gray-400 text-sm">No data yet. Start generating content!</p>
            ) : (
              <BarChart data={data.topSubjects} labelKey="subject" valueKey="count" color="bg-indigo-500" />
            )}
          </div>

          {/* Grade breakdown bar chart */}
          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="font-semibold text-lg mb-6 flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-purple-500 inline-block" />
              Grade Breakdown
            </h2>
            {data.gradeBreakdown.length === 0 ? (
              <p className="text-gray-400 text-sm">No data yet.</p>
            ) : (
              <BarChart data={data.gradeBreakdown} labelKey="grade" valueKey="count" color="bg-purple-500" />
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Top Topics */}
          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="font-semibold text-lg mb-6 flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-cyan-500 inline-block" />
              Top Topics
            </h2>
            {data.topTopics.length === 0 ? (
              <p className="text-gray-400 text-sm">No data yet.</p>
            ) : (
              <BarChart data={data.topTopics} labelKey="topic" valueKey="count" color="bg-cyan-500" />
            )}
          </div>

          {/* Subject donut */}
          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="font-semibold text-lg mb-6 flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-green-500 inline-block" />
              Subject Share
            </h2>
            {data.topSubjects.length === 0 ? (
              <p className="text-gray-400 text-sm">No data yet.</p>
            ) : (
              <div className="flex items-center gap-6">
                <svg viewBox="0 0 100 100" className="w-32 h-32 flex-shrink-0">
                  <circle r={40} cx={50} cy={50} fill="none" strokeWidth={12} className="stroke-gray-100" />
                  {data.topSubjects.slice(0, 5).reduce<{ els: React.ReactNode[]; offset: number }>(
                    (acc, s, i) => {
                      const pct = (s.count / totalTopSubjects) * 100;
                      const colors = ['stroke-indigo-500', 'stroke-purple-500', 'stroke-cyan-500', 'stroke-green-500', 'stroke-yellow-500'];
                      const r = 40, circ = 2 * Math.PI * r;
                      const dash = (pct / 100) * circ;
                      const el = (
                        <circle
                          key={s.subject}
                          r={r} cx={50} cy={50}
                          fill="none" strokeWidth={12}
                          className={colors[i % colors.length]}
                          strokeDasharray={`${dash} ${circ}`}
                          strokeDashoffset={-acc.offset}
                          strokeLinecap="butt"
                          transform="rotate(-90 50 50)"
                        />
                      );
                      return { els: [...acc.els, el], offset: acc.offset + dash };
                    },
                    { els: [], offset: 0 }
                  ).els}
                </svg>
                <div className="flex flex-col gap-2">
                  {data.topSubjects.slice(0, 5).map((s, i) => {
                    const colors = ['bg-indigo-500', 'bg-purple-500', 'bg-cyan-500', 'bg-green-500', 'bg-yellow-500'];
                    return (
                      <div key={s.subject} className="flex items-center gap-2 text-sm">
                        <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${colors[i % colors.length]}`} />
                        <span className="text-gray-600 truncate max-w-[120px]">{s.subject}</span>
                        <span className="text-gray-400 text-xs ml-auto">
                          {Math.round((s.count / totalTopSubjects) * 100)}%
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
