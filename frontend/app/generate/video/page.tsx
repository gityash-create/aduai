'use client';
import { useState, useRef, useEffect, useCallback } from 'react';
import Navbar from '@/components/Navbar';
import { generateVideoScript } from '@/lib/api';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Download, ChevronRight } from 'lucide-react';
import SubmitToLibrary from '@/components/SubmitToLibrary';

const subjects = ['Mathematics', 'Science', 'History', 'Geography', 'English', 'Biology', 'Chemistry', 'Physics'];
const grades = ['Grade 1–3', 'Grade 4–6', 'Grade 7–9', 'Grade 10–12', 'College'];

interface Section {
  heading: string;
  narration: string;
  searchQuery: string;
  clip: { url: string; thumbnail: string; photographer: string; pexelsUrl: string } | null;
}

interface VideoData {
  title: string;
  duration: string;
  sections: Section[];
  hasPexels: boolean;
  hasGemini: boolean;
}

export default function VideoGenerator() {
  const [form, setForm] = useState({ subject: '', grade: '', topic: '' });
  const [videoData, setVideoData] = useState<VideoData | null>(null);
  const [contentId, setContentId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Player state
  const [currentSection, setCurrentSection] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [speechEnabled, setSpeechEnabled] = useState(true);

  const videoRef = useRef<HTMLVideoElement>(null);
  const speechRef = useRef<SpeechSynthesisUtterance | null>(null);

  const stopSpeech = useCallback(() => {
    if (typeof window !== 'undefined') window.speechSynthesis.cancel();
  }, []);

  const speakSection = useCallback((text: string, onEnd: () => void) => {
    if (!speechEnabled || isMuted) { onEnd(); return; }
    stopSpeech();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.onend = onEnd;
    utterance.onerror = onEnd;
    speechRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  }, [speechEnabled, isMuted, stopSpeech]);

  const playSection = useCallback((index: number, sections: Section[]) => {
    if (!sections[index]) { setIsPlaying(false); return; }
    setCurrentSection(index);

    const section = sections[index];
    const vid = videoRef.current;

    if (vid && section.clip?.url) {
      vid.src = section.clip.url;
      vid.muted = true; // always mute the stock clip; narration is via speech
      vid.play().catch(() => {});
    }

    speakSection(section.narration, () => {
      // Auto-advance after narration
      if (index + 1 < sections.length) {
        playSection(index + 1, sections);
      } else {
        setIsPlaying(false);
      }
    });
  }, [speakSection]);

  // Cleanup speech on unmount
  useEffect(() => () => stopSpeech(), [stopSpeech]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    stopSpeech();
    setIsPlaying(false);
    setCurrentSection(0);
    setLoading(true);
    setError('');
    setVideoData(null);
    try {
      const data = await generateVideoScript(form);
      setVideoData(data);
      setContentId(data.contentId);
    } catch {
      setError('Failed to generate video. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePlay = () => {
    if (!videoData) return;
    setIsPlaying(true);
    playSection(currentSection, videoData.sections);
  };

  const handlePause = () => {
    setIsPlaying(false);
    stopSpeech();
    videoRef.current?.pause();
  };

  const handleNext = () => {
    if (!videoData) return;
    stopSpeech();
    const next = Math.min(currentSection + 1, videoData.sections.length - 1);
    setCurrentSection(next);
    if (isPlaying) playSection(next, videoData.sections);
  };

  const handlePrev = () => {
    if (!videoData) return;
    stopSpeech();
    const prev = Math.max(currentSection - 1, 0);
    setCurrentSection(prev);
    if (isPlaying) playSection(prev, videoData.sections);
  };

  const handleToggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    if (next) stopSpeech();
  };

  const handleDownloadScript = () => {
    if (!videoData) return;
    const lines = [
      `# ${videoData.title}`,
      `Grade: ${form.grade} | Subject: ${form.subject} | Topic: ${form.topic}`,
      `Estimated duration: ${videoData.duration}`,
      '',
      ...videoData.sections.flatMap((s, i) => [
        `## Section ${i + 1}: ${s.heading}`,
        s.narration,
        '',
      ]),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${form.topic.replace(/\s+/g, '_')}_script.txt`;
    a.click();
  };

  const section = videoData?.sections[currentSection];

  return (
    <>
      <Navbar />
      <main className="max-w-6xl mx-auto px-6 py-12">
        <h1 className="text-3xl font-bold mb-2">Video Generator</h1>
        <p className="text-gray-500 mb-8">
          AI writes the script · Pexels provides free stock footage · Browser narrates with speech synthesis.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Form */}
          <div>
            <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow p-8 flex flex-col gap-5">
              <div>
                <label className="block text-sm font-medium mb-1">Subject</label>
                <select
                  required
                  className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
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
                  className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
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
                  placeholder="e.g. The Water Cycle, Newton's Laws"
                  className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  value={form.topic}
                  onChange={(e) => setForm({ ...form, topic: e.target.value })}
                />
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="speech"
                  checked={speechEnabled}
                  onChange={(e) => setSpeechEnabled(e.target.checked)}
                  className="accent-purple-600"
                />
                <label htmlFor="speech" className="text-sm text-gray-600">
                  Enable voice narration (Web Speech API)
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="bg-purple-600 text-white font-semibold py-3 rounded-lg hover:bg-purple-700 transition disabled:opacity-50"
              >
                {loading ? 'Generating script...' : 'Generate Video'}
              </button>

              {error && <p className="text-red-500 text-sm">{error}</p>}
            </form>

            {/* Script panel */}
            {videoData && (
              <div className="mt-6 bg-white rounded-xl shadow p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-semibold">Script Sections</h2>
                  <button
                    onClick={handleDownloadScript}
                    className="flex items-center gap-1 text-xs text-purple-600 hover:underline"
                  >
                    <Download className="w-3 h-3" /> Download script
                  </button>
                </div>
                <div className="flex flex-col gap-2">
                  {videoData.sections.map((s, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        stopSpeech();
                        setCurrentSection(i);
                        if (isPlaying) playSection(i, videoData.sections);
                      }}
                      className={`text-left px-4 py-3 rounded-lg border text-sm transition flex items-center gap-2 ${
                        i === currentSection
                          ? 'border-purple-500 bg-purple-50 text-purple-700'
                          : 'border-gray-100 hover:border-gray-200'
                      }`}
                    >
                      <ChevronRight className={`w-4 h-4 flex-shrink-0 ${i === currentSection ? 'text-purple-500' : 'text-gray-300'}`} />
                      <span className="font-medium">{s.heading}</span>
                    </button>
                  ))}
                </div>

                {/* Submit to library */}
                {contentId && (
                  <div className="mt-4">
                    <SubmitToLibrary contentId={contentId} />
                  </div>
                )}

                {/* API status badges */}
                <div className="flex gap-2 mt-4">
                  <span className={`text-xs px-2 py-1 rounded-full ${videoData.hasGemini ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                    {videoData.hasGemini ? 'Gemini AI script' : 'Template script'}
                  </span>
                  <span className={`text-xs px-2 py-1 rounded-full ${videoData.hasPexels ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {videoData.hasPexels ? 'Pexels clips' : 'No Pexels key'}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Video player */}
          <div>
            {videoData && section ? (
              <div className="bg-white rounded-xl shadow overflow-hidden">
                {/* Video area */}
                <div className="relative bg-gray-900 aspect-video">
                  {section.clip?.url ? (
                    <video
                      ref={videoRef}
                      src={section.clip.url}
                      className="w-full h-full object-cover"
                      loop
                      muted
                      playsInline
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-white text-center px-8">
                      <p className="text-lg font-semibold mb-2">{section.heading}</p>
                      <p className="text-sm text-gray-300">{section.narration}</p>
                      <p className="text-xs text-gray-500 mt-4">Add PEXELS_API_KEY to show stock footage</p>
                    </div>
                  )}

                  {/* Section overlay */}
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                    <p className="text-white font-semibold text-sm">{section.heading}</p>
                    <p className="text-gray-300 text-xs mt-1 line-clamp-2">{section.narration}</p>
                  </div>

                  {/* Section counter */}
                  <div className="absolute top-3 right-3 bg-black/50 text-white text-xs px-2 py-1 rounded-full">
                    {currentSection + 1} / {videoData.sections.length}
                  </div>
                </div>

                {/* Progress bar */}
                <div className="flex">
                  {videoData.sections.map((_, i) => (
                    <div
                      key={i}
                      className={`h-1 flex-1 transition-colors ${
                        i < currentSection ? 'bg-purple-600' : i === currentSection ? 'bg-purple-400' : 'bg-gray-200'
                      }`}
                    />
                  ))}
                </div>

                {/* Controls */}
                <div className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <button onClick={handlePrev} disabled={currentSection === 0} className="p-2 rounded-full hover:bg-gray-100 disabled:opacity-30 transition">
                      <SkipBack className="w-5 h-5" />
                    </button>
                    {isPlaying ? (
                      <button onClick={handlePause} className="p-3 bg-purple-600 text-white rounded-full hover:bg-purple-700 transition">
                        <Pause className="w-5 h-5" />
                      </button>
                    ) : (
                      <button onClick={handlePlay} className="p-3 bg-purple-600 text-white rounded-full hover:bg-purple-700 transition">
                        <Play className="w-5 h-5" />
                      </button>
                    )}
                    <button onClick={handleNext} disabled={currentSection === videoData.sections.length - 1} className="p-2 rounded-full hover:bg-gray-100 disabled:opacity-30 transition">
                      <SkipForward className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <button onClick={handleToggleMute} className="p-2 rounded-full hover:bg-gray-100 transition">
                      {isMuted ? <VolumeX className="w-5 h-5 text-gray-400" /> : <Volume2 className="w-5 h-5" />}
                    </button>
                    <div className="text-right">
                      <p className="text-xs font-medium text-gray-700 truncate max-w-[160px]">{videoData.title}</p>
                      <p className="text-xs text-gray-400">{videoData.duration}</p>
                    </div>
                  </div>
                </div>

                {/* Photographer credit */}
                {section.clip?.photographer && (
                  <div className="px-4 pb-3 text-xs text-gray-400">
                    Video by{' '}
                    <a href={section.clip.pexelsUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">
                      {section.clip.photographer}
                    </a>{' '}
                    on Pexels
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-gray-50 rounded-xl border-2 border-dashed border-gray-200 aspect-video flex flex-col items-center justify-center text-center p-8">
                <p className="text-gray-400 text-sm">Your video player will appear here.</p>
                <p className="text-gray-300 text-xs mt-1">Fill in the form and click Generate.</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
