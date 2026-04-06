'use client';
import { useState } from 'react';
import Navbar from '@/components/Navbar';
import SubmitToLibrary from '@/components/SubmitToLibrary';
import { generateInfographic } from '@/lib/api';

const subjects = ['Mathematics', 'Science', 'History', 'Geography', 'English', 'Biology', 'Chemistry', 'Physics'];
const grades = ['Grade 1–3', 'Grade 4–6', 'Grade 7–9', 'Grade 10–12', 'College'];

export default function GenerateInfographic() {
  const [form, setForm] = useState({ subject: '', grade: '', topic: '' });
  const [result, setResult] = useState<string | null>(null);
  const [contentId, setContentId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const data = await generateInfographic(form);
      setResult(data.imageUrl);
      setContentId(data.contentId);
    } catch {
      setError('Failed to generate infographic. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <main className="max-w-3xl mx-auto px-6 py-12">
        <h1 className="text-3xl font-bold mb-2">Generate Infographic</h1>
        <p className="text-gray-500 mb-8">Fill in the details to create an AI-generated educational visual.</p>

        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow p-8 flex flex-col gap-5">
          <div>
            <label className="block text-sm font-medium mb-1">Subject</label>
            <select
              required
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
            >
              <option value="">Select subject</option>
              {subjects.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Grade Level</label>
            <select
              required
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={form.grade}
              onChange={(e) => setForm({ ...form, grade: e.target.value })}
            >
              <option value="">Select grade</option>
              {grades.map((g) => <option key={g}>{g}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Topic</label>
            <input
              required
              type="text"
              placeholder="e.g. Photosynthesis, World War II, Fractions"
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={form.topic}
              onChange={(e) => setForm({ ...form, topic: e.target.value })}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="bg-indigo-600 text-white font-semibold py-3 rounded-lg hover:bg-indigo-700 transition disabled:opacity-50"
          >
            {loading ? 'Generating...' : 'Generate Infographic'}
          </button>

          {error && <p className="text-red-500 text-sm">{error}</p>}
        </form>

        {result && (
          <div className="mt-10">
            <h2 className="text-xl font-semibold mb-4">Your Infographic</h2>
            <img src={result} alt="Generated infographic" className="rounded-xl shadow w-full" />
            <div className="flex gap-3 mt-4">
              <a
                href={result}
                download
                className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition text-sm font-medium"
              >
                Download
              </a>
              {contentId && <SubmitToLibrary contentId={contentId} />}
            </div>
          </div>
        )}
      </main>
    </>
  );
}
