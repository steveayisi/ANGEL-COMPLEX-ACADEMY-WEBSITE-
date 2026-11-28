export interface UpdateMedia {
  images: string[];
  videos: string[];
}

const VIDEO_EXTENSIONS = [".mp4", ".webm", ".ogg", ".mov", ".m4v"];

export const isLikelyVideoUrl = (url: string) => {
  const normalized = url.toLowerCase();
  return (
    VIDEO_EXTENSIONS.some((ext) => normalized.includes(ext)) ||
    normalized.includes("youtube.com") ||
    normalized.includes("youtu.be") ||
    normalized.includes("vimeo.com")
  );
};

const sanitizeUrlArray = (value: unknown): string[] => {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
};

export const parseNewsMedia = (imageUrl?: string): UpdateMedia => {
  if (!imageUrl || !imageUrl.trim()) {
    return { images: [], videos: [] };
  }

  const raw = imageUrl.trim();

  try {
    const parsed: unknown = JSON.parse(raw);

    if (Array.isArray(parsed)) {
      const urls = sanitizeUrlArray(parsed);
      return {
        images: urls.filter((url) => !isLikelyVideoUrl(url)),
        videos: urls.filter((url) => isLikelyVideoUrl(url)),
      };
    }

    if (parsed && typeof parsed === "object") {
      const mediaObject = parsed as Record<string, unknown>;
      return {
        images: sanitizeUrlArray(mediaObject.images),
        videos: sanitizeUrlArray(mediaObject.videos),
      };
    }
  } catch {
    // Ignore parse failures and fall back to single-url handling.
  }

  if (isLikelyVideoUrl(raw)) {
    return { images: [], videos: [raw] };
  }

  return { images: [raw], videos: [] };
};

export const serializeNewsMedia = (media: UpdateMedia): string => {
  const images = media.images.map((url) => url.trim()).filter(Boolean);
  const videos = media.videos.map((url) => url.trim()).filter(Boolean);

  if (images.length === 0 && videos.length === 0) {
    return "";
  }

  if (videos.length === 0 && images.length === 1) {
    return images[0];
  }

  return JSON.stringify({ images, videos });
};
