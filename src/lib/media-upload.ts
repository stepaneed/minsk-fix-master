import { supabase } from "@/integrations/supabase/client";

export const MAX_MEDIA_FILE_SIZE = 2 * 1024 * 1024; // 2 МБ

export function mediaUrl(id: string): string {
  return `/api/public/media/${id}`;
}

export function isMediaUrl(url: string | null | undefined): boolean {
  return !!url && url.startsWith("/api/public/media/");
}

function readAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result ?? "");
      const comma = result.indexOf(",");
      resolve(comma >= 0 ? result.slice(comma + 1) : result);
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

/**
 * Загружает файл в таблицу media (base64) и возвращает публичный URL вида /api/public/media/{id}.
 */
export async function uploadImageToMedia(file: File): Promise<string> {
  if (file.size > MAX_MEDIA_FILE_SIZE) {
    throw new Error(`Файл «${file.name}» больше 2 МБ — уменьшите размер изображения`);
  }
  const base64 = await readAsBase64(file);
  const { data, error } = await supabase
    .from("media")
    .insert({
      filename: file.name,
      content_type: file.type || "image/jpeg",
      size: file.size,
      data: base64,
    })
    .select("id")
    .single();
  if (error) throw error;
  return mediaUrl(data.id);
}
