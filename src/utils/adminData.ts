import { Achievement, Project, Experience } from '../types';
import { ACHIEVEMENTS, PROJECTS, CAREERS, ORGANIZATIONS } from '../constants';
import { supabase } from '../lib/supabase';

const STORAGE_BUCKET = 'portfolio-media';

// ── Row Mappers (DB snake_case <-> App camelCase) ────────
interface ProjectRow {
  id: string;
  sort_order: number;
  title: string;
  role: string;
  period: string;
  description: string;
  color: string;
  location: { name: string; lat: number; lng: number } | null;
  skills: string[] | null;
  image: string;
  thumbnail: string | null;
  github_url: string | null;
  demo_url: string | null;
  article_url: string | null;
  device: string | null;
  associated_with: string | null;
  industry: string | null;
  year: string | null;
  overview: string | null;
  goal: string | null;
  approach: { title: string; body: string }[] | null;
  collage: { type: 'image' | 'video'; src: string; alt?: string }[] | null;
  detail_skills: string[] | null;
  category: string | null;
}

function rowToProject(row: ProjectRow): Project {
  return {
    id: row.id,
    title: row.title,
    role: row.role,
    period: row.period,
    description: row.description,
    color: row.color,
    location: row.location ?? { name: '', lat: 0, lng: 0 },
    skills: row.skills ?? [],
    image: row.image,
    thumbnail: row.thumbnail ?? undefined,
    githubUrl: row.github_url ?? undefined,
    demoUrl: row.demo_url ?? undefined,
    articleUrl: row.article_url ?? undefined,
    device: row.device ?? undefined,
    associatedWith: row.associated_with ?? undefined,
    industry: row.industry ?? undefined,
    year: row.year ?? undefined,
    overview: row.overview ?? undefined,
    goal: row.goal ?? undefined,
    approach: row.approach ?? [],
    collage: row.collage ?? [],
    detailSkills: row.detail_skills ?? [],
    category: row.category ?? undefined,
  };
}

function projectToRow(p: Project, sortOrder: number): ProjectRow {
  return {
    id: p.id,
    sort_order: sortOrder,
    title: p.title,
    role: p.role,
    period: p.period,
    description: p.description,
    color: p.color,
    location: p.location,
    skills: p.skills,
    image: p.image,
    thumbnail: p.thumbnail || null,
    github_url: p.githubUrl || null,
    demo_url: p.demoUrl || null,
    article_url: p.articleUrl || null,
    device: p.device || null,
    associated_with: p.associatedWith || null,
    industry: p.industry || null,
    year: p.year || null,
    overview: p.overview || null,
    goal: p.goal || null,
    approach: p.approach ?? [],
    collage: p.collage ?? [],
    detail_skills: p.detailSkills ?? [],
    category: p.category || null,
  };
}

// ── In-memory cache for fast navigation ──────────────────
const cache: {
  projects?: Project[];
  careers?: Experience[];
  organizations?: Experience[];
  achievements?: Achievement[];
} = {};

export function getCachedProjects(): Project[] {
  return cache.projects ?? PROJECTS;
}
export function getCachedCareers(): Experience[] {
  return cache.careers ?? CAREERS;
}
export function getCachedOrganizations(): Experience[] {
  return cache.organizations ?? ORGANIZATIONS;
}
export function getCachedAchievements(): Achievement[] {
  return cache.achievements ?? ACHIEVEMENTS;
}

// ── Fetchers (Supabase with constants.ts fallback) ───────
export async function fetchProjects(): Promise<Project[]> {
  if (!supabase) return PROJECTS;
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .order('sort_order', { ascending: true });
  if (error || !data) {
    console.error('Failed to fetch projects:', error);
    return cache.projects ?? PROJECTS;
  }
  const mapped = (data as ProjectRow[]).map(rowToProject);
  cache.projects = mapped;
  return mapped;
}

export async function fetchExperiences(type: 'career' | 'organization'): Promise<Experience[]> {
  const fallback = type === 'career' ? CAREERS : ORGANIZATIONS;
  if (!supabase) return fallback;
  const { data, error } = await supabase
    .from('experiences')
    .select('id, title, company, period, description, image, skills')
    .eq('type', type)
    .order('sort_order', { ascending: true });
  if (error || !data) {
    console.error(`Failed to fetch ${type}:`, error);
    return (type === 'career' ? cache.careers : cache.organizations) ?? fallback;
  }
  const mapped: Experience[] = data.map((row) => ({
    id: row.id,
    title: row.title,
    company: row.company,
    period: row.period,
    description: row.description,
    image: row.image,
    skills: row.skills ?? [],
  }));
  if (type === 'career') cache.careers = mapped;
  else cache.organizations = mapped;
  return mapped;
}

export const fetchCareers = () => fetchExperiences('career');
export const fetchOrganizations = () => fetchExperiences('organization');

export async function fetchAchievements(): Promise<Achievement[]> {
  if (!supabase) return ACHIEVEMENTS;
  const { data, error } = await supabase
    .from('achievements')
    .select('id, title, issuer, image')
    .order('sort_order', { ascending: true });
  if (error || !data) {
    console.error('Failed to fetch achievements:', error);
    return cache.achievements ?? ACHIEVEMENTS;
  }
  const mapped: Achievement[] = data.map((row) => ({
    id: row.id,
    title: row.title,
    issuer: row.issuer,
    image: row.image,
  }));
  cache.achievements = mapped;
  return mapped;
}

// ── Mutations (Admin only, protected by RLS) ─────────────
export async function upsertProject(project: Project, sortOrder: number): Promise<void> {
  if (!supabase) throw new Error('Supabase belum dikonfigurasi.');
  const { error } = await supabase
    .from('projects')
    .upsert(projectToRow(project, sortOrder), { onConflict: 'id' });
  if (error) throw new Error(error.message);
  cache.projects = undefined;
}

export async function deleteProject(id: string): Promise<void> {
  if (!supabase) throw new Error('Supabase belum dikonfigurasi.');
  const { error } = await supabase.from('projects').delete().eq('id', id);
  if (error) throw new Error(error.message);
  cache.projects = undefined;
}

export async function saveExperiences(
  type: 'career' | 'organization',
  items: Experience[],
): Promise<Experience[]> {
  if (!supabase) throw new Error('Supabase belum dikonfigurasi.');

  // Fetch existing IDs for this type so we can delete removed ones
  const { data: existing, error: fetchErr } = await supabase
    .from('experiences')
    .select('id')
    .eq('type', type);
  if (fetchErr) throw new Error(fetchErr.message);

  const keepIds = new Set(items.map((item) => item.id).filter(Boolean));
  const toDelete = (existing ?? [])
    .map((r) => r.id as string)
    .filter((id) => !keepIds.has(id));

  if (toDelete.length > 0) {
    const { error: delErr } = await supabase
      .from('experiences')
      .delete()
      .in('id', toDelete);
    if (delErr) throw new Error(delErr.message);
  }

  // Upsert existing items with updated sort_order, insert new ones
  const existingItems = items
    .map((item, idx) => ({ item, idx }))
    .filter(({ item }) => Boolean(item.id));
  const newItems = items
    .map((item, idx) => ({ item, idx }))
    .filter(({ item }) => !item.id);

  if (existingItems.length > 0) {
    const { error: upErr } = await supabase.from('experiences').upsert(
      existingItems.map(({ item, idx }) => ({
        id: item.id,
        type,
        sort_order: idx,
        title: item.title,
        company: item.company,
        period: item.period,
        description: item.description,
        image: item.image,
        skills: item.skills,
      })),
      { onConflict: 'id' },
    );
    if (upErr) throw new Error(upErr.message);
  }

  if (newItems.length > 0) {
    const { error: insErr } = await supabase.from('experiences').insert(
      newItems.map(({ item, idx }) => ({
        type,
        sort_order: idx,
        title: item.title,
        company: item.company,
        period: item.period,
        description: item.description,
        image: item.image,
        skills: item.skills,
      })),
    );
    if (insErr) throw new Error(insErr.message);
  }

  if (type === 'career') cache.careers = undefined;
  else cache.organizations = undefined;

  return fetchExperiences(type);
}

export async function upsertAchievement(
  item: Achievement,
  sortOrder: number,
): Promise<Achievement[]> {
  if (!supabase) throw new Error('Supabase belum dikonfigurasi.');
  if (item.id) {
    const { error } = await supabase
      .from('achievements')
      .update({
        title: item.title,
        issuer: item.issuer,
        image: item.image,
        sort_order: sortOrder,
      })
      .eq('id', item.id);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await supabase.from('achievements').insert({
      title: item.title,
      issuer: item.issuer,
      image: item.image,
      sort_order: sortOrder,
    });
    if (error) throw new Error(error.message);
  }
  cache.achievements = undefined;
  return fetchAchievements();
}

export async function deleteAchievement(id: string): Promise<Achievement[]> {
  if (!supabase) throw new Error('Supabase belum dikonfigurasi.');
  const { error } = await supabase.from('achievements').delete().eq('id', id);
  if (error) throw new Error(error.message);
  cache.achievements = undefined;
  return fetchAchievements();
}

// ── Image Compression & Upload to Supabase Storage ───────
function compressImageToBlob(
  file: File,
  maxWidth = 1200,
  quality = 0.82,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        let { width, height } = img;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            if (blob) resolve(blob);
            else reject(new Error('Failed to encode image'));
          },
          'image/webp',
          quality,
        );
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  });
}

/** Compress image to WebP and upload to Supabase Storage, returning its public URL */
export async function uploadMedia(
  file: File,
  folder: 'projects' | 'journey' | 'achievements' = 'projects',
): Promise<string> {
  if (!supabase) throw new Error('Supabase belum dikonfigurasi.');

  const isImage = file.type.startsWith('image/');
  const uploadBody = isImage ? await compressImageToBlob(file, 1200, 0.82) : file;
  const ext = isImage ? 'webp' : (file.name.split('.').pop()?.toLowerCase() || 'mp4');
  const contentType = isImage ? 'image/webp' : file.type;
  const uniqueName = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(uniqueName, uploadBody, {
      contentType,
      cacheControl: '31536000',
      upsert: false,
    });

  if (error) throw new Error(error.message);

  const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(uniqueName);
  return data.publicUrl;
}

// ── Supabase Auth helpers ────────────────────────────────
export async function adminLogin(
  email: string,
  password: string,
): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) {
    return { ok: false, error: 'Supabase belum dikonfigurasi di .env.' };
  }
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: true };
}

export async function adminLogout(): Promise<void> {
  if (!supabase) return;
  await supabase.auth.signOut();
}

export async function getAdminUserEmail(): Promise<string | null> {
  if (!supabase) return null;
  const { data } = await supabase.auth.getUser();
  return data.user?.email ?? null;
}

export function generateId(title: string): string {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || `item-${Date.now()}`
  );
}
