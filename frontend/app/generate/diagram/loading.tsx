export default function Loading() {
  return (
    <div className="max-w-6xl mx-auto px-6 py-12 animate-pulse">
      <div className="h-8 bg-gray-200 rounded w-56 mb-2" />
      <div className="h-4 bg-gray-100 rounded w-96 mb-10" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="bg-white rounded-xl shadow p-8 flex flex-col gap-5">
          <div className="h-4 bg-gray-200 rounded w-20" />
          <div className="h-10 bg-gray-100 rounded" />
          <div className="h-4 bg-gray-200 rounded w-20" />
          <div className="h-10 bg-gray-100 rounded" />
          <div className="h-4 bg-gray-200 rounded w-16" />
          <div className="h-10 bg-gray-100 rounded" />
          <div className="grid grid-cols-2 gap-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-14 bg-gray-100 rounded-lg" />
            ))}
          </div>
          <div className="h-12 bg-indigo-100 rounded-lg" />
        </div>
        <div className="bg-gray-100 rounded-xl border-2 border-dashed border-gray-200 min-h-80" />
      </div>
    </div>
  );
}
