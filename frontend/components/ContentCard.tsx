import { Heart, Image, Video, GitBranch } from 'lucide-react';

interface ContentItem {
  _id: string;
  topic: string;
  subject: string;
  grade: string;
  type: string;
  url: string;
  likes: number;
}

const typeIcon = {
  infographic: <Image className="w-3 h-3" />,
  diagram:     <GitBranch className="w-3 h-3" />,
  video:       <Video className="w-3 h-3" />,
};

const typeBg = {
  infographic: 'bg-indigo-50 text-indigo-600',
  diagram:     'bg-purple-50 text-purple-600',
  video:       'bg-pink-50 text-pink-600',
};

export default function ContentCard({
  item,
  onClick,
}: {
  item: ContentItem;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="bg-white rounded-xl shadow hover:shadow-md transition overflow-hidden text-left w-full group"
    >
      {/* Thumbnail */}
      <div className="relative bg-gray-100 h-40 overflow-hidden">
        {item.type === 'video' ? (
          <video src={item.url} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" muted />
        ) : (
          <img src={item.url} alt={item.topic} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        )}
        <span className={`absolute top-2 left-2 flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium ${typeBg[item.type as keyof typeof typeBg] || 'bg-gray-100 text-gray-500'}`}>
          {typeIcon[item.type as keyof typeof typeIcon]}
          <span className="capitalize">{item.type}</span>
        </span>
      </div>

      {/* Info */}
      <div className="p-4">
        <p className="font-semibold text-sm truncate">{item.topic}</p>
        <p className="text-xs text-gray-500 mt-1 truncate">{item.subject} · {item.grade}</p>
        <div className="flex items-center gap-1 mt-3 text-xs text-gray-400">
          <Heart className="w-3 h-3" />
          <span>{item.likes}</span>
        </div>
      </div>
    </button>
  );
}
