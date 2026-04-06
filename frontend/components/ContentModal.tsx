'use client';
import { useEffect } from 'react';
import { X, Heart, Download, ExternalLink } from 'lucide-react';
import { likeContent } from '@/lib/api';

interface ContentItem {
  _id: string;
  topic: string;
  subject: string;
  grade: string;
  type: string;
  url: string;
  tag: string;
  likes: number;
  createdAt: string;
}

interface Props {
  item: ContentItem;
  onClose: () => void;
  onLiked: (id: string, likes: number) => void;
}

export default function ContentModal({ item, onClose, onLiked }: Props) {
  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const handleLike = async () => {
    try {
      const { likes } = await likeContent(item._id);
      onLiked(item._id, likes);
    } catch {}
  };

  const handleDownload = async () => {
    const res = await fetch(item.url);
    const blob = await res.blob();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${item.tag || item.topic}.${item.type === 'video' ? 'mp4' : 'png'}`;
    a.click();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Media */}
        <div className="relative bg-gray-900">
          {item.type === 'video' ? (
            <video src={item.url} controls className="w-full max-h-96 object-contain" />
          ) : (
            <img src={item.url} alt={item.topic} className="w-full max-h-96 object-contain" />
          )}
          <button
            onClick={onClose}
            className="absolute top-3 right-3 bg-black/50 text-white p-1.5 rounded-full hover:bg-black/70 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Details */}
        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold">{item.topic}</h2>
              <p className="text-sm text-gray-500 mt-1">
                {item.subject} · {item.grade} · <span className="capitalize">{item.type}</span>
              </p>
              {item.tag && (
                <span className="inline-block mt-2 text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full">
                  {item.tag}
                </span>
              )}
            </div>
            <p className="text-xs text-gray-400 whitespace-nowrap">
              {new Date(item.createdAt).toLocaleDateString()}
            </p>
          </div>

          <div className="flex gap-3 mt-6">
            <button
              onClick={handleLike}
              className="flex items-center gap-2 border border-red-200 text-red-500 px-4 py-2 rounded-lg hover:bg-red-50 transition text-sm font-medium"
            >
              <Heart className="w-4 h-4" />
              {item.likes} {item.likes === 1 ? 'Like' : 'Likes'}
            </button>
            <button
              onClick={handleDownload}
              className="flex items-center gap-2 border border-gray-200 text-gray-600 px-4 py-2 rounded-lg hover:bg-gray-50 transition text-sm font-medium"
            >
              <Download className="w-4 h-4" /> Download
            </button>
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 border border-gray-200 text-gray-600 px-4 py-2 rounded-lg hover:bg-gray-50 transition text-sm font-medium ml-auto"
            >
              <ExternalLink className="w-4 h-4" /> Open original
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
