'use client';
import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import SubmitToLibrary from '@/components/SubmitToLibrary';
import { useAuthGuard } from '@/lib/useAuthGuard';
import { fetchMyContent, deleteMyContent } from '@/lib/api';
import { Trash2, CheckCircle, Clock, Globe, GitBranch, Image, Video } from 'lucide-react';

interface ContentItem {
  _id: string;
  topic: string;
  subject: string;
  grade: string;
  type: string;
  url: string;
  public: boolean;
  submittedForReview: boolean;
  createdAt: string;
}

const typeIcon: Record<string, React.ReactNode> = {
  infographic: <Image className="w-4 h-4 text-indigo-500" />,
  diagram:     <GitBranch className="w-4 h-4 text-purple-500" />,
  video:       <Video className="w-4 h-4 text-pink-500" />,
};

function StatusBadge({ item }: { item: ContentItem }) {
  if (item.public) return (
    <span className="flex items-center gap-1 text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">
      <Globe className="w-3 h-3" /> In Library
    </span>
  );
  if (item.submittedForReview) return (
    <span className="flex items-center gap-1 text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full font-medium">
      <Clock className="w-3 h-3" /> Under Review
    </span>
  );
  return (
    <span className="flex items-center gap-1 text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full font-medium">
      <CheckCircle className="w-3 h-3" /> Draft
    </span>
  );
}

export default function MyContent() {
  const { loading: authLoading } = useAuthGuard();
  const [items, setItems] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState('');
  const [filter, setFilter] = useState<'all' | 'draft' | 'review' | 'published'>('all');

  useEffect(() => {
    if (authLoading) return;
    fetchMyContent().then((data) => { setItems(data); setLoading(false); });
  }, [authLoading]);

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this item? This cannot be undone.')) return;
    setDeletingId(id);
    try {
      await deleteMyContent(id);
      setItems((prev) => prev.filter((i) => i._id !== id));
    } catch (err: any) {
      alert(err?.response?.data?.error || 'Delete failed');
    } finally {
      setDeletingId('');
    }
  };

  const filtered = items.filter((i) => {
    if (filter === 'draft')     return !i.public && !i.submittedForReview;
    if (filter === 'review')    return !i.public && i.submittedForReview;
    if (filter === 'published') return i.public;
    return true;
  });

  const counts = {
    all:       items.length,
    draft:     items.filter((i) => !i.public && !i.submittedForReview).length,
    review:    items.filter((i) => !i.public && i.submittedForReview).length,
    published: items.filter((i) => i.public).length,
  };

  if (authLoading || loading) return (
    <>
      <Navbar />
      <main className="max-w-5xl mx-auto px-6 py-12">
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-gray-100 rounded-xl h-24 animate-pulse" />
          ))}
        </div>
      </main>
    </>
  );

  return (
    <>
      <Navbar />
      <main className="max-w-5xl mx-auto px-6 py-12">
        <h1 className="text-3xl font-bold mb-2">My Content</h1>
        <p className="text-gray-500 mb-8">Manage your generated content and submit it to the community library.</p>

        {/* Filter tabs */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {(['all', 'draft', 'review', 'published'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium capitalize transition flex items-center gap-1.5 ${
                filter === f ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {f === 'all' ? 'All' : f === 'draft' ? 'Drafts' : f === 'review' ? 'Under Review' : 'In Library'}
              <span className={`text-xs rounded-full px-1.5 py-0.5 ${filter === f ? 'bg-white/20' : 'bg-gray-200'}`}>
                {counts[f]}
              </span>
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <p className="font-medium">No items here yet.</p>
            <p className="text-sm mt-1">Generate some content and it will appear here.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {filtered.map((item) => (
              <div key={item._id} className="bg-white rounded-xl shadow-sm border p-5 flex gap-5 items-center">
                {/* Thumbnail */}
                <div className="w-20 h-14 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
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
                  <p className="text-xs text-gray-500">{item.subject} · {item.grade}</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {new Date(item.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                </div>

                {/* Status + Actions */}
                <div className="flex flex-col items-end gap-3 flex-shrink-0">
                  <StatusBadge item={item} />
                  <div className="flex items-center gap-2">
                    {!item.public && !item.submittedForReview && (
                      <SubmitToLibrary contentId={item._id} />
                    )}
                    {!item.public && (
                      <button
                        onClick={() => handleDelete(item._id)}
                        disabled={deletingId === item._id}
                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition disabled:opacity-50"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </>
  );
}
