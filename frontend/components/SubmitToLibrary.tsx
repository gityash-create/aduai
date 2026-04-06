'use client';
import { useState } from 'react';
import { submitToLibrary } from '@/lib/api';
import { Library, CheckCircle } from 'lucide-react';

export default function SubmitToLibrary({ contentId }: { contentId: string }) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [msg, setMsg] = useState('');

  const handleSubmit = async () => {
    setStatus('loading');
    try {
      await submitToLibrary(contentId);
      setStatus('done');
      setMsg('Submitted! An admin will review it before it appears in the library.');
    } catch (err: any) {
      setStatus('error');
      setMsg(err?.response?.data?.error || 'Submission failed. Please try again.');
    }
  };

  if (status === 'done') {
    return (
      <div className="flex items-center gap-2 text-green-600 bg-green-50 px-4 py-3 rounded-lg text-sm font-medium">
        <CheckCircle className="w-4 h-4" /> {msg}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1">
      <button
        onClick={handleSubmit}
        disabled={status === 'loading'}
        className="flex items-center gap-2 border border-indigo-300 text-indigo-600 font-medium px-4 py-2 rounded-lg hover:bg-indigo-50 transition text-sm disabled:opacity-50"
      >
        <Library className="w-4 h-4" />
        {status === 'loading' ? 'Submitting...' : 'Submit to Community Library'}
      </button>
      {status === 'error' && <p className="text-red-500 text-xs">{msg}</p>}
    </div>
  );
}
