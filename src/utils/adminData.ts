import { Achievement, Project, Experience } from '../types';
import { ACHIEVEMENTS, PROJECTS, CAREERS, ORGANIZATIONS } from '../constants';

const KEYS = {
  projects: 'admin_projects',
  careers: 'admin_careers',
  organizations: 'admin_organizations',
  achievements: 'admin_achievements',
};

function getItem<T>(key: string, fallback: T[]): T[] {
  try {
    const stored = localStorage.getItem(key);
    if (stored) return JSON.parse(stored);
  } catch {
    /* ignore */
  }
  return fallback;
}

function setItem<T>(key: string, data: T[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error('localStorage quota exceeded:', e);
    alert('Storage penuh. Coba hapus beberapa gambar yang tidak diperlukan.');
  }
}

// ── Getters ──────────────────────────────────────────────
export function getProjects(): Project[] {
  return getItem<Project>(KEYS.projects, PROJECTS);
}
export function getCareers(): Experience[] {
  return getItem<Experience>(KEYS.careers, CAREERS);
}
export function getOrganizations(): Experience[] {
  return getItem<Experience>(KEYS.organizations, ORGANIZATIONS);
}
export function getAchievements(): Achievement[] {
  return getItem<Achievement>(KEYS.achievements, ACHIEVEMENTS);
}

// ── Setters ──────────────────────────────────────────────
export function saveProjects(data: Project[]): void {
  setItem(KEYS.projects, data);
}
export function saveCareers(data: Experience[]): void {
  setItem(KEYS.careers, data);
}
export function saveOrganizations(data: Experience[]): void {
  setItem(KEYS.organizations, data);
}
export function saveAchievements(data: Achievement[]): void {
  setItem(KEYS.achievements, data);
}

// ── Image compression via Canvas ─────────────────────────
/** Compress an uploaded image file to a base64 JPEG string */
export function compressImage(
  file: File,
  maxWidth = 900,
  quality = 0.82,
): Promise<string> {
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
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  });
}

// ── Auth helpers ─────────────────────────────────────────
const ADMIN_USER = 'pasqualito';
const ADMIN_PASS = 'Qwertyuiop00*';
const SESSION_KEY = 'isAdminLoggedIn';

export function adminLogin(username: string, password: string): boolean {
  if (username === ADMIN_USER && password === ADMIN_PASS) {
    sessionStorage.setItem(SESSION_KEY, 'true');
    return true;
  }
  return false;
}

export function adminLogout(): void {
  sessionStorage.removeItem(SESSION_KEY);
}

export function isAdminLoggedIn(): boolean {
  return sessionStorage.getItem(SESSION_KEY) === 'true';
}

// ── ID generator ─────────────────────────────────────────
export function generateId(title: string): string {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') +
    '-' +
    Date.now().toString(36)
  );
}
