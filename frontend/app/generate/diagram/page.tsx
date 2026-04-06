'use client';
import { useState, useEffect, useRef } from 'react';
import Navbar from '@/components/Navbar';
import { generateDiagram, saveDiagramUrl } from '@/lib/api';
import mermaid from 'mermaid';
import SubmitToLibrary from '@/components/SubmitToLibrary';

const subjects = ['Mathematics', 'Science', 'History', 'Geography', 'English', 'Biology', 'Chemistry', 'Physics'];
const grades = ['Grade 1–3', 'Grade 4–6', 'Grade 7–9', 'Grade 10–12', 'College'];

const diagramTypes = [
  { value: 'flowchart',   label: 'Flowchart',   desc: 'Process or relationships' },
  { value: 'mindmap',     label: 'Mind Map',    desc: 'Central concept with branches' },
  { value: 'timeline',    label: 'Timeline',    desc: 'Chronological events' },
  { value: 'cycle',       label: 'Cycle',       desc: 'Repeating process' },
  { value: 'comparison',  label: 'Comparison',  desc: 'Side-by-side concepts' },
  { value: 'hierarchy',   label: 'Hierarchy',   desc: 'Classification tree' },
];

mermaid.initialize({
  startOnLoad: false,
  theme: 'default',
  themeVariables: {
    primaryColor: '#4F46E5',
    primaryTextColor: '#fff',
    primaryBorderColor: '#4338CA',
    lineColor: '#6B7280',
    secondaryColor: '#EEF2FF',
    tertiaryColor: '#F5F3FF',
  },
});

export default function GenerateDiagram() {
  const [form, setForm] = useState({ subject: '', grade: '', topic: '', diagramType: 'flowchart' });
  const [mermaidCode, setMermaidCode] = useState('');
  const [editableCode, setEditableCode] = useState('');
  const [source, setSource] = useState<'gemini' | 'template' | ''>('');
  const [contentId, setContentId] = useState('');
  const [loading, setLoading] = useState(false);
  const [rendering, setRendering] = useState(false);
  const [error, setError] = useState('');
  const diagramRef = useRef<HTMLDivElement>(null);

  // Re-render diagram whenever editableCode changes
  useEffect(() => {
    if (!editableCode || !diagramRef.current) return;
    setRendering(true);
    const id = `diagram-${Date.now()}`;
    mermaid.render(id, editableCode)
      .then(({ svg }) => {
        if (diagramRef.current) diagramRef.current.innerHTML = svg;
      })
      .catch(() => {
        if (diagramRef.current)
          diagramRef.current.innerHTML = '<p class="text-red-500 text-sm">Invalid diagram syntax. Check the code editor.</p>';
      })
      .finally(() => setRendering(false));
  }, [editableCode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMermaidCode('');
    setEditableCode('');
    try {
      const data = await generateDiagram(form);
      setMermaidCode(data.mermaidCode);
      setEditableCode(data.mermaidCode);
      setSource(data.source);
      setContentId(data.contentId);
    } catch {
      setError('Failed to generate diagram. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadSVG = () => {
    const svg = diagramRef.current?.innerHTML;
    if (!svg) return;
    const blob = new Blob([svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${form.topic.replace(/\s+/g, '_')}_diagram.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadPNG = async () => {
    const svg = diagramRef.current?.querySelector('svg');
    if (!svg) return;
    const canvas = document.createElement('canvas');
    const scale = 2;
    canvas.width = svg.clientWidth * scale;
    canvas.height = svg.clientHeight * scale;
    const ctx = canvas.getContext('2d')!;
    ctx.scale(scale, scale);
    const img = new Image();
    const svgBlob = new Blob([svg.outerHTML], { type: 'image/svg+xml' });
    img.src = URL.createObjectURL(svgBlob);
    img.onload = () => {
      ctx.drawImage(img, 0, 0);
      const a = document.createElement('a');
      a.download = `${form.topic.replace(/\s+/g, '_')}_diagram.png`;
      a.href = canvas.toDataURL('image/png');
      a.click();
    };
  };

  return (
    <>
      <Navbar />
      <main className="max-w-6xl mx-auto px-6 py-12">
        <h1 className="text-3xl font-bold mb-2">Diagram Generator</h1>
        <p className="text-gray-500 mb-8">
          Generate sharp, editable educational diagrams powered by{' '}
          <span className="text-indigo-600 font-medium">Gemini AI</span> + Mermaid.js — completely free.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Form */}
          <div>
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
                  placeholder="e.g. Photosynthesis, World War II"
                  className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={form.topic}
                  onChange={(e) => setForm({ ...form, topic: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Diagram Type</label>
                <div className="grid grid-cols-2 gap-2">
                  {diagramTypes.map((d) => (
                    <button
                      key={d.value}
                      type="button"
                      onClick={() => setForm({ ...form, diagramType: d.value })}
                      className={`text-left px-3 py-2 rounded-lg border text-sm transition ${
                        form.diagramType === d.value
                          ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <span className="font-medium">{d.label}</span>
                      <span className="block text-xs text-gray-400">{d.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="bg-indigo-600 text-white font-semibold py-3 rounded-lg hover:bg-indigo-700 transition disabled:opacity-50"
              >
                {loading ? 'Generating...' : 'Generate Diagram'}
              </button>

              {error && <p className="text-red-500 text-sm">{error}</p>}
            </form>

            {/* Code editor */}
            {editableCode && (
              <div className="mt-6">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-gray-700">Edit Diagram Code</label>
                  {source && (
                    <span className={`text-xs px-2 py-1 rounded-full ${source === 'gemini' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {source === 'gemini' ? 'AI Generated' : 'Template'}
                    </span>
                  )}
                </div>
                <textarea
                  className="w-full border rounded-lg px-3 py-2 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500 h-48 resize-none"
                  value={editableCode}
                  onChange={(e) => setEditableCode(e.target.value)}
                  spellCheck={false}
                />
                <p className="text-xs text-gray-400 mt-1">Edit the code above — the diagram updates live.</p>
              </div>
            )}
          </div>

          {/* Diagram output */}
          <div>
            {editableCode ? (
              <div className="bg-white rounded-xl shadow p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-semibold text-lg">
                    {form.topic} — {diagramTypes.find(d => d.value === form.diagramType)?.label}
                  </h2>
                  {rendering && <span className="text-xs text-gray-400">Rendering...</span>}
                </div>
                <div
                  ref={diagramRef}
                  className="overflow-auto flex justify-center items-start min-h-48"
                />
                <div className="flex flex-col gap-3 mt-6">
                  <div className="flex gap-3">
                    <button
                      onClick={handleDownloadSVG}
                      className="flex-1 border border-indigo-500 text-indigo-600 font-medium py-2 rounded-lg hover:bg-indigo-50 transition text-sm"
                    >
                      Download SVG
                    </button>
                    <button
                      onClick={handleDownloadPNG}
                      className="flex-1 bg-indigo-600 text-white font-medium py-2 rounded-lg hover:bg-indigo-700 transition text-sm"
                    >
                      Download PNG
                    </button>
                  </div>
                  {contentId && <SubmitToLibrary contentId={contentId} />}
                </div>
              </div>
            ) : (
              <div className="bg-gray-50 rounded-xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center min-h-80 text-center p-8">
                <p className="text-gray-400 text-sm">Your diagram will appear here.</p>
                <p className="text-gray-300 text-xs mt-1">Fill in the form and click Generate.</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
