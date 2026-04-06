import axios from 'axios';
import { getSession } from 'next-auth/react';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000/api',
  withCredentials: true,
});

// Attach backend JWT from session to every request automatically
api.interceptors.request.use(async (config) => {
  const session = await getSession() as any;
  if (session?.backendToken) {
    config.headers.Authorization = `Bearer ${session.backendToken}`;
  }
  return config;
});

// ── Infographic ─────────────────────────────────────────────────
export async function generateInfographic(payload: {
  subject: string;
  grade: string;
  topic: string;
}) {
  const { data } = await api.post('/generate/infographic', payload);
  return data; // { imageUrl: string }
}

// ── Video ───────────────────────────────────────────────────────
export async function generateVideo(payload: {
  subject: string;
  grade: string;
  topic: string;
}) {
  const { data } = await api.post('/generate/video', payload);
  return data; // { videoUrl: string }
}

// ── Library ─────────────────────────────────────────────────────
export async function fetchLibrary(params: {
  subject?: string;
  grade?: string;
  type?: string;
  search?: string;
  page?: number;
  limit?: number;
  sort?: string;
}) {
  const { data } = await api.get('/library', { params });
  return data; // { items, total, page, pages }
}

export async function fetchLibrarySubjects() {
  const { data } = await api.get('/library/subjects');
  return data as string[];
}

export async function submitToLibrary(contentId: string) {
  const { data } = await api.post(`/library/submit/${contentId}`);
  return data;
}

export async function likeContent(contentId: string) {
  const { data } = await api.post(`/library/like/${contentId}`);
  return data;
}

// ── Admin ────────────────────────────────────────────────────────
export async function fetchPendingContent() {
  const { data } = await api.get('/admin/pending');
  return data;
}

export async function reviewContent(id: string, approved: boolean, qualityScore?: number) {
  const { data } = await api.patch(`/admin/review/${id}`, { approved, qualityScore });
  return data;
}

export async function fetchAdminStats() {
  const { data } = await api.get('/admin/stats');
  return data;
}

// ── Video ────────────────────────────────────────────────────────
export async function generateVideoScript(payload: {
  subject: string;
  grade: string;
  topic: string;
}) {
  const { data } = await api.post('/video/generate', payload);
  return data;
}

// ── Diagram ─────────────────────────────────────────────────────
export async function generateDiagram(payload: {
  subject: string;
  grade: string;
  topic: string;
  diagramType: string;
}) {
  const { data } = await api.post('/diagram/generate', payload);
  return data; // { mermaidCode, diagramType, source, contentId }
}

export async function saveDiagramUrl(id: string, url: string) {
  const { data } = await api.patch(`/diagram/save/${id}`, { url });
  return data;
}

// ── My Content ──────────────────────────────────────────────────
export async function fetchMyContent() {
  const { data } = await api.get('/my-content');
  return data;
}

export async function deleteMyContent(id: string) {
  const { data } = await api.delete(`/my-content/${id}`);
  return data;
}

// ── Analytics ───────────────────────────────────────────────────
export async function fetchAnalytics() {
  const { data } = await api.get('/analytics');
  return data;
}
