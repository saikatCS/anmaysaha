import { useMemo, useSyncExternalStore } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { artworks as staticArtworks, projects as staticProjects } from '@/lib/portfolio';
import { greenProjects as staticGreen, type GreenProject } from '@/lib/green-constructions';

export type Artwork = (typeof staticArtworks)[number] & {
  remoteId?: string;
  youtubeUrl?: string | null;
};
export type Project = (typeof staticProjects)[number] & {
  remoteId?: string;
  scope?: string;
  approach?: string;
  youtubeUrl?: string | null;
  gallery?: { src: string; caption: string; youtube_url?: string | null }[];
};
export type GcSection = { title: string; copy: string; image: string };
export type GcGalleryItem = { src: string; caption: string; youtube_url?: string | null };
export type BlogVideo = { id: string; category: 'artworld' | 'construction'; videoId: string; embedUrl: string; title: string };
export type Certificate = { id: string; title: string; fileUrl: string; fileType: string };

type State = { ready: boolean; artworks: Artwork[]; projects: Project[]; green: GreenProject[]; blogVideos: BlogVideo[]; certificates: Certificate[] };
const empty: State = { ready: false, artworks: [], projects: [], green: [], blogVideos: [], certificates: [] };
let state: State = empty;
let loaded = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

// The five cards in Admin > GC Project. They are also the filters on the Projects page.
export const GC_CATEGORIES = ['Building Planning', 'Construction', 'Interior Planning', 'Interior Designing', 'Renovation'] as const;
export type GcCategory = (typeof GC_CATEGORIES)[number];

// Maps a saved category (including older names) to one of the five filters, or null.
export function normalizeProjectCategory(category: string | null | undefined): GcCategory | null {
  const normalized = category?.trim().toLowerCase();
  if (!normalized) return null;
  if (['residential', 'planning', 'building planning', 'building planning & design'].includes(normalized)) return 'Building Planning';
  if (['commercial', 'construction', 'construction management'].includes(normalized)) return 'Construction';
  if (['interior', 'interior planning'].includes(normalized)) return 'Interior Planning';
  if (normalized === 'interior designing') return 'Interior Designing';
  if (['renovation', 'renovation & remodeling'].includes(normalized)) return 'Renovation';
  return null;
}

// Returns the YouTube thumbnail picture for a video link, or null if the link is not a YouTube video.
export function youtubeThumbnail(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value.trim());
    let id: string | null = null;
    if (url.hostname === 'youtu.be' || url.hostname === 'www.youtu.be') id = url.pathname.slice(1).split('/')[0] || null;
    else if (url.hostname === 'youtube.com' || url.hostname === 'www.youtube.com') {
      id = url.pathname === '/watch' ? url.searchParams.get('v') : url.pathname.match(/^\/(?:shorts|live)\/([^/?]+)/)?.[1] ?? null;
    }
    return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null;
  } catch { return null; }
}

export const GC_SECTION_TITLES = ['Project overview', 'Design & planning', 'Construction', 'Interior', 'Completed space'];

export async function refreshRemoteContent() {
  const [a, p, g, v, c] = await Promise.all([
    supabase.from('artworks').select('*').order('sort_order').order('created_at'),
    supabase.from('projects').select('*').order('sort_order').order('created_at'),
    supabase.from('gc_projects').select('*').order('sort_order').order('created_at'),
    supabase.from('blog_videos').select('*').order('sort_order').order('created_at'),
    supabase.from('certificates').select('*').order('sort_order').order('created_at'),
  ]);
  if (a.error || p.error || g.error || v.error || c.error) throw a.error ?? p.error ?? g.error ?? v.error ?? c.error;
  state = {
    ready: true,
    artworks: (a.data ?? []).map((r) => ({ remoteId: r.id, slug: `art-${r.id}`, title: r.title, medium: r.medium || 'Artwork', image: r.image ?? '', description: r.description, youtubeUrl: r.youtube_url })),
    projects: (p.data ?? []).map((r) => ({
      remoteId: r.id, slug: r.slug, title: r.title, category: r.tagline || r.category, image: r.cover_image ?? '',
      location: r.location, year: r.year ? String(r.year) : '', overview: r.description,
      features: r.key_features.split('\n').map((s) => s.trim()).filter(Boolean),
      scope: r.scope, approach: r.approach, youtubeUrl: r.youtube_url, gallery: (r.gallery as GcGalleryItem[]) ?? [],
    })),
    green: (g.data ?? []).map((r) => {
      const sections = (r.sections as GcSection[]) ?? [];
      return {
        slug: `gc-${r.id}`, title: r.title, category: r.category, location: r.location, overview: r.brief,
        scope: sections[0]?.copy ?? '', cover: r.cover_image || sections[4]?.image || sections[0]?.image || undefined, youtubeUrl: r.youtube_url,
        sections: sections.map((s, i) => ({ number: `0${i + 1}`, title: s.title || GC_SECTION_TITLES[i] || '', copy: s.copy, images: s.image ? [{ src: s.image, alt: `${r.title} — ${s.title}` }] : [] })),
        gallery: ((r.gallery as GcGalleryItem[]) ?? []).map((x) => ({ src: x.src, alt: x.caption || r.title })),
      } satisfies GreenProject;
    }),
    blogVideos: (v.data ?? []).map((r) => ({
      id: r.id,
      category: r.category as 'artworld' | 'construction',
      videoId: r.video_id,
      embedUrl: r.video_url,
      title: r.caption,
    })),
    certificates: (c.data ?? []).map((r) => ({
      id: r.id,
      title: r.title,
      fileUrl: r.file_url,
      fileType: r.file_type,
    })),
  };
  loaded = true;
  emit();
}

function subscribe(l: () => void) {
  listeners.add(l);
  if (!loaded) { loaded = true; refreshRemoteContent().catch(() => { loaded = false; }); }
  return () => listeners.delete(l);
}
const useRemote = () => useSyncExternalStore(subscribe, () => state, () => empty);

// All items (including the original ones) live in the database so they can be edited/deleted in /admin.
// Static data is only shown until the database answers (or if it cannot be reached).
export const useArtworks = (): Artwork[] => { const s = useRemote(); return useMemo(() => s.ready ? s.artworks : staticArtworks, [s]); };
export const useProjects = (): Project[] => { const s = useRemote(); return useMemo(() => s.ready ? s.projects : staticProjects, [s]); };
export const useGreenProjects = (): GreenProject[] => { const s = useRemote(); return useMemo(() => s.ready ? s.green : staticGreen, [s]); };
export const useBlogVideos = (category: 'artworld' | 'construction'): BlogVideo[] => {
  const s = useRemote();
  return useMemo(() => s.blogVideos.filter((video) => video.category === category), [category, s]);
};
export const useCertificates = (): Certificate[] => {
  const s = useRemote();
  return useMemo(() => s.certificates, [s]);
};