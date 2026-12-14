import {
  fetchAchievements,
  fetchCareers,
  fetchOrganizations,
  fetchProjects,
} from './adminData';

const VIDEO_EXT_RE = /\.(mp4|webm|mov|ogg)(\?.*)?$/i;

const preloadedImages = new Set<string>();
const preloadedVideos = new Map<string, string>(); // original src -> object URL

export function isVideoUrl(src: string): boolean {
  return VIDEO_EXT_RE.test(src);
}

export function isImagePreloaded(src: string): boolean {
  return preloadedImages.has(src);
}

export function getPreloadedMediaUrl(src: string): string {
  return preloadedVideos.get(src) ?? src;
}

function preloadImage(src: string): Promise<void> {
  if (!src || preloadedImages.has(src)) return Promise.resolve();
  return new Promise<void>((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    const done = () => {
      preloadedImages.add(src);
      resolve();
    };
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(done).catch(done);
      } else {
        done();
      }
    };
    img.onerror = () => resolve();
    img.src = src;
  });
}

async function preloadVideo(
  src: string,
  onFraction: (fraction: number) => void,
): Promise<void> {
  if (!src || preloadedVideos.has(src)) {
    onFraction(1);
    return;
  }
  try {
    const res = await fetch(src);
    if (!res.ok) {
      onFraction(1);
      return;
    }

    const totalHeader = res.headers.get('content-length');
    const totalBytes = totalHeader ? parseInt(totalHeader, 10) : 0;

    let blob: Blob;
    if (res.body && totalBytes > 0) {
      const reader = res.body.getReader();
      const chunks: Uint8Array<ArrayBuffer>[] = [];
      let received = 0;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          chunks.push(value);
          received += value.byteLength;
          onFraction(Math.min(1, received / totalBytes));
        }
      }
      blob = new Blob(chunks, {
        type: res.headers.get('content-type') || 'video/mp4',
      });
    } else {
      blob = await res.blob();
    }

    const objectUrl = URL.createObjectURL(blob);
    preloadedVideos.set(src, objectUrl);
    onFraction(1);
  } catch {
    onFraction(1);
  }
}

/**
 * Downloads fonts, Supabase data, and ALL portfolio images + videos into browser
 * memory/cache before the intro screen completes. Reports smooth 0..100 progress.
 */
export async function preloadAllAssets(
  onProgress: (percent: number) => void,
): Promise<void> {
  onProgress(2);

  // 1. Wait for fonts + live portfolio data from Supabase (0% -> 10%)
  const fontsPromise = Promise.all([
    document.fonts.load('400 64px "Anton"'),
    document.fonts.load('400 16px "Inter"'),
    document.fonts.load('600 16px "Inter"'),
  ]).catch(() => undefined);

  const [projects, careers, orgs, achievements] = await Promise.all([
    fetchProjects(),
    fetchCareers(),
    fetchOrganizations(),
    fetchAchievements(),
    fontsPromise,
  ]);

  onProgress(10);

  // 2. Collect every unique image and video URL used across the site
  const imageSet = new Set<string>(['/foto.webp', '/logo-dark.png']);
  const videoSet = new Set<string>();

  const registerMedia = (src?: string) => {
    if (!src || src.startsWith('data:')) return;
    if (isVideoUrl(src)) videoSet.add(src);
    else imageSet.add(src);
  };

  for (const a of achievements) registerMedia(a.image);
  for (const c of careers) registerMedia(c.image);
  for (const o of orgs) registerMedia(o.image);
  for (const p of projects) {
    registerMedia(p.image);
    registerMedia(p.thumbnail);
    if (p.collage) {
      for (const item of p.collage) {
        if (item.type === 'video' || isVideoUrl(item.src)) {
          if (item.src) videoSet.add(item.src);
        } else {
          registerMedia(item.src);
        }
      }
    }
  }

  const images = Array.from(imageSet);
  const videos = Array.from(videoSet);

  if (images.length === 0 && videos.length === 0) {
    onProgress(100);
    return;
  }

  // Weighted progress: each image = 1 unit, each video = 8 units (byte-streamed)
  const IMAGE_WEIGHT = 1;
  const VIDEO_WEIGHT = 8;
  const totalWeight = images.length * IMAGE_WEIGHT + videos.length * VIDEO_WEIGHT;

  let completedImages = 0;
  const videoFractions = new Array<number>(videos.length).fill(0);

  const report = () => {
    const videoProgress = videoFractions.reduce((sum, f) => sum + f * VIDEO_WEIGHT, 0);
    const doneWeight = completedImages * IMAGE_WEIGHT + videoProgress;
    const pct = 10 + (doneWeight / totalWeight) * 90;
    onProgress(Math.min(100, pct));
  };

  await Promise.all([
    ...images.map((src) =>
      preloadImage(src).then(() => {
        completedImages += 1;
        report();
      }),
    ),
    ...videos.map((src, i) =>
      preloadVideo(src, (fraction) => {
        videoFractions[i] = fraction;
        report();
      }),
    ),
  ]);

  onProgress(100);
}
