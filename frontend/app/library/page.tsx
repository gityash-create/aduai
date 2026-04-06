'use client';
import { useEffect, useState, useCallback } from 'react';
import Navbar from '@/components/Navbar';
import ContentCard from '@/components/ContentCard';
import ContentModal from '@/components/ContentModal';
import { fetchLibrary, fetchLibrarySubjects } from '@/lib/api';
import { Search, SlidersHorizontal, BookOpen } from 'lucide-react';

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

const grades = ['All Grades', 'Grade 1–3', 'Grade 4–6', 'Grade 7–9', 'Grade 10–12', 'College'];
const types  = ['all', 'infographic', 'diagram', 'video'];
const sorts  = [
  { value: 'newest',  label: 'Newest' },
  { value: 'popular', label: 'Most Liked' },
  { value: 'oldest',  label: 'Oldest' },
];

export default function Library() {
  const [items, setItems]           = useState<ContentItem[]>([]);
  const [total, setTotal]           = useState(0);
  const [pages, setPages]           = useState(1);
  const [page, setPage]             = useState(1);
  const [loading, setLoading]       = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [subjects, setSubjects]     = useState<string[]>([]);
  const [selected, setSelected]     = useState<ContentItem | null>(null);

  const [search,  setSearch]  = useState('');
  const [subject, setSubject] = useState('');
  const [grade,   setGrade]   = useState('');
  const [type,    setType]    = useState('all');
  const [sort,    setSort]    = useState('newest');
  const [showFilters, setShowFilters] = useState(false);

  const loadItems = useCallback(async (pg: number, append = false) => {
    append ? setLoadingMore(true) : setLoading(true);
    try {
      const data = await fetchLibrary({
        search:  search  || undefined,
        subject: subject || undefined,
        grade:   grade === 'All Grades' ? undefined : grade || undefined,
        type:    type   !== 'all' ? type : undefined,
        sort,
        page:    pg,
        limit:   12,
      });
      setItems((prev) => append ? [...prev, ...data.items] : data.items);
      setTotal(data.total);
      setPages(data.pages);
      setPage(pg);
    } finally {
      append ? setLoadingMore(false) : setLoading(false);
    }
  }, [search, subject, grade, type, sort]);

  // Load subjects once
  useEffect(() => {
    fetchLibrarySubjects().then(setSubjects).catch(() => {});
  }, []);

  // Reload on filter change
  useEffect(() => { loadItems(1); }, [loadItems]);

  const handleLiked = (id: string, likes: number) => {
    setItems((prev) => prev.map((i) => i._id === id ? { ...i, likes } : i));
    if (selected?._id === id) setSelected((s) => s ? { ...s, likes } : s);
  };

  return (
    <>
      <Navbar />
      <main className="max-w-7xl mx-auto px-6 py-12">

        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <BookOpen className="w-8 h-8 text-indigo-600" /> Community Library
            </h1>
            <p className="text-gray-500 mt-1">
              {total > 0 ? `${total} educator-reviewed resources` : 'Browse educator-reviewed content'}
            </p>
          </div>
        </div>

        {/* Search + Filter bar */}
        <div className="bg-white rounded-xl shadow-sm border p-4 mb-8 flex flex-col gap-4">
          {/* Search row */}
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search topics, subjects..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <button
              onClick={() => setShowFilters((v) => !v)}
              className={`flex items-center gap-2 px-4 py-2 border rounded-lg text-sm font-medium transition ${showFilters ? 'bg-indigo-50 border-indigo-300 text-indigo-700' : 'hover:bg-gray-50'}`}
            >
              <SlidersHorizontal className="w-4 h-4" /> Filters
            </button>
          </div>

          {/* Type tabs */}
          <div className="flex gap-2 flex-wrap">
            {types.map((t) => (
              <button
                key={t}
                onClick={() => setType(t)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium capitalize transition ${
                  type === t ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {t === 'all' ? 'All Types' : t}
              </button>
            ))}
            <div className="ml-auto flex items-center gap-2">
              <span className="text-xs text-gray-400">Sort:</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="text-sm border rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {sorts.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
          </div>

          {/* Expanded filters */}
          {showFilters && (
            <div className="flex gap-3 flex-wrap pt-2 border-t">
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">All Subjects</option>
                {subjects.map((s) => <option key={s}>{s}</option>)}
              </select>
              <select
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {grades.map((g) => <option key={g}>{g}</option>)}
              </select>
              {(subject || (grade && grade !== 'All Grades') || search) && (
                <button
                  onClick={() => { setSubject(''); setGrade(''); setSearch(''); }}
                  className="text-sm text-red-500 hover:underline px-2"
                >
                  Clear filters
                </button>
              )}
            </div>
          )}
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-gray-100 rounded-xl h-56 animate-pulse" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-24">
            <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 font-medium">No content found</p>
            <p className="text-gray-400 text-sm mt-1">Try different filters or be the first to contribute!</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {items.map((item) => (
                <ContentCard
                  key={item._id}
                  item={item}
                  onClick={() => setSelected(item)}
                />
              ))}
            </div>

            {/* Load more */}
            {page < pages && (
              <div className="text-center mt-10">
                <button
                  onClick={() => loadItems(page + 1, true)}
                  disabled={loadingMore}
                  className="bg-white border border-gray-200 text-gray-700 font-medium px-8 py-3 rounded-lg hover:bg-gray-50 transition disabled:opacity-50"
                >
                  {loadingMore ? 'Loading...' : `Load more (${total - items.length} remaining)`}
                </button>
              </div>
            )}
          </>
        )}
      </main>

      {/* Content detail modal */}
      {selected && (
        <ContentModal
          item={selected}
          onClose={() => setSelected(null)}
          onLiked={handleLiked}
        />
      )}
    </>
  );
}
