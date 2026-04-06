'use client';
import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import { useAuthGuard } from '@/lib/useAuthGuard';
import { fetchPendingContent, reviewContent, fetchAdminStats } from '@/lib/api';
import { Users, Globe, Clock, LayoutGrid, CheckCircle, XCircle, GitBranch, Image, Video } from 'lucide-react';

interface PendingItem {
  _id: string;
  topic: string;
  subject: string;
  grade: string;
  type: string;
  url: string;
  createdBy: string;
  createdAt: string;
}

interface Stats {
  totalContent: number;
  totalPublic: number;
  totalPending: number;
  totalUsers: number;
  byType: { type: string; count: number }[];
}

const typeIcon: Record<string, React.ReactNode> = {
  infographic: <Image className="w-4 h-4 text-indigo-500" />,
  diagram:     <GitBranch className="w-4 h-4 text-purple-500" />,
  video:       <Video className="w-4 h-4 text-pink-500" />,
};

export default function AdminPage() {
  const { loading: authLoading } = useAuthGuard(true);
  const [items, setItems]         = useState<PendingItem[]>([]);
  const [stats, setStats]         = useState<Stats | null>(null);
  const [loading, setLoading]     = useState(true);
  const [scores, setScores]       = useState<Record<string, string>>({});
  const [processingId, setProcessingId] = useState('');

  useEffect(() => {
    if (authLoading) return;
    Promise.all([fetchPendingContent(), fetchAdminStats()]).then(([pending, s]) => {
      setItems(pending);
      setStats(s);
      setLoading(false);
    });
  }, [authLoading]);

  const handleReview = async (id: string, approved: boolean) => {
    setProcessingId(id);
    try {
      const score = scores[id] ? Number(scores[id]) : undefined;
      await reviewContent(id, approved, score);
      setItems((prev) => prev.filter((i) => i._id !== id));
      setStats((s) => s ? {
        ...s,
        totalPending: s.totalPending - 1,
        totalPublic: approved ? s.totalPublic + 1 : s.totalPublic,
      } : s);
    } finally {
      setProcessingId('');
    }
  };

  if (authLoading || loading) return (
    <>
      <Navbar />
      <main className="max-w-6xl mx-auto px-6 py-12">
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-gray-100 rounded-xl h-28 animate-pulse" />
          ))}
        </div>
      </main>
    </>
  );

  return (
    <>
      <Navbar />
      <main className="max-w-6xl mx-auto px-6 py-12">
        <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
        <p className="text-gray-500 mb-8">Review submitted content and manage the public library.</p>

        {/* Stats row */}
        {stats && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
            {[
              { label: 'Total Generations', value: stats.totalContent, icon: <LayoutGrid className="w-5 h-5 text-indigo-500" />, bg: 'bg-indigo-50' },
              { label: 'In Public Library', value: stats.totalPublic,  icon: <Globe className="w-5 h-5 text-green-500" />,  bg: 'bg-green-50' },
              { label: 'Pending Review',    value: stats.totalPending, icon: <Clock className="w-5 h-5 text-yellow-500" />, bg: 'bg-yellow-50' },
              { label: 'Registered Teachers', value: stats.totalUsers, icon: <Users className="w-5 h-5 text-purple-500" />, bg: 'bg-purple-50' },
            ].map((s) => (
              <div key={s.label} className={`${s.bg} rounded-xl p-5 flex items-center gap-4`}>
                {s.icon}
                <div>
                  <p className="text-2xl font-bold">{s.value}</p>
                  <p className="text-xs text-gray-500">{s.label}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Content by type */}
        {stats?.byType?.length > 0 && (
          <div className="flex gap-3 mb-8">
            {stats.byType.map((t) => (
              <div key={t.type} className="bg-white border rounded-lg px-4 py-2 flex items-center gap-2 text-sm">
                {typeIcon[t.type]}
                <span className="capitalize font-medium">{t.type}</span>
                <span className="text-gray-400">{t.count}</span>
              </div>
            ))}
          </div>
        )}

        {/* Review queue */}
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <Clock className="w-5 h-5 text-yellow-500" />
          Review Queue
          {items.length > 0 && (
            <span className="bg-yellow-100 text-yellow-700 text-xs px-2 py-0.5 rounded-full">{items.length}</span>
          )}
        </h2>

        {items.length === 0 ? (
          <div className="bg-green-50 border border-green-200 rounded-xl p-8 text-center">
            <CheckCircle className="w-10 h-10 text-green-500 mx-auto mb-2" />
            <p className="text-green-700 font-medium">All clear — no pending submissions.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {items.map((item) => (
              <div key={item._id} className="bg-white rounded-xl shadow-sm border p-5 flex gap-5 items-start">
                {/* Thumbnail */}
                <div className="w-28 h-20 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                  {item.type === 'video' ? (
                    <video src={item.url} className="w-full h-full object-cover" muted />
                  ) : item.url ? (
                    <img src={item.url} alt={item.topic} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      {typeIcon[item.type]}
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    {typeIcon[item.type]}
                    <p className="font-semibold truncate">{item.topic}</p>
                  </div>
                  <p className="text-sm text-gray-500">{item.subject} · {item.grade}</p>
                  <p className="text-xs text-gray-400 mt-1">by {item.createdBy}</p>
                  <p className="text-xs text-gray-400">
                    {new Date(item.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>

                  {/* Quality score input */}
                  <div className="flex items-center gap-2 mt-3">
                    <label className="text-xs text-gray-500">Quality Score (1–10):</label>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      placeholder="—"
                      value={scores[item._id] || ''}
                      onChange={(e) => setScores((s) => ({ ...s, [item._id]: e.target.value }))}
                      className="w-16 border rounded px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-400"
                    />
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col gap-2 flex-shrink-0">
                  <button
                    onClick={() => handleReview(item._id, true)}
                    disabled={processingId === item._id}
                    className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 text-sm font-medium disabled:opacity-50 transition"
                  >
                    <CheckCircle className="w-4 h-4" /> Approve
                  </button>
                  <button
                    onClick={() => handleReview(item._id, false)}
                    disabled={processingId === item._id}
                    className="flex items-center gap-2 bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 text-sm font-medium disabled:opacity-50 transition"
                  >
                    <XCircle className="w-4 h-4" /> Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </>
  );
}
