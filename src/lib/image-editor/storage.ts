import { supabase } from "@/integrations/supabase/client";

export const STORAGE_BUCKET = "admin-images";

const BUCKET_MARKER = `/storage/v1/object/public/${STORAGE_BUCKET}/`;

/** Extracts object path inside `admin-images` bucket from a public URL, or null for external/legacy URLs. */
export function extractStoragePath(url: string | null | undefined): string | null {
  if (!url) return null;
  const idx = url.indexOf(BUCKET_MARKER);
  if (idx < 0) return null;
  const raw = url.slice(idx + BUCKET_MARKER.length).split("?")[0] ?? "";
  return raw ? decodeURIComponent(raw) : null;
}

function safeExt(filename: string, fallback: string): string {
  const match = filename.toLowerCase().match(/\.([a-z0-9]+)$/);
  return match?.[1] ?? fallback;
}

export async function uploadEditorOriginal(file: File, folder: string): Promise<string> {
  const ext = safeExt(file.name, "bin");
  const path = `originals/${folder}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from(STORAGE_BUCKET).upload(path, file, {
    contentType: file.type || (ext === "svg" ? "image/svg+xml" : "image/png"),
    upsert: false,
  });
  if (error) throw new Error(`Ошибка загрузки оригинала: ${error.message}`);
  const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path);
  return data.publicUrl;
}

export async function uploadEditorProcessed(blob: Blob, folder: string, ext: string): Promise<string> {
  const path = `processed/${folder}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from(STORAGE_BUCKET).upload(path, blob, {
    contentType: blob.type || "image/webp",
    upsert: false,
  });
  if (error) throw new Error(`Ошибка сохранения изображения: ${error.message}`);
  const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path);
  return data.publicUrl;
}

export async function removeStorageFiles(urls: Array<string | null | undefined>): Promise<void> {
  // Fail closed: never remove a file if checking its references fails.
  const unique = Array.from(new Set(urls.filter((url): url is string => Boolean(url && extractStoragePath(url)))));
  const candidates = await Promise.all(unique.map(async url => {
    const { data, error } = await supabase.rpc("image_editor_url_in_use", { image_url_to_check: url });
    return !error && data === false ? extractStoragePath(url) : null;
  }));
  const paths = candidates.filter((path): path is string => Boolean(path));
  if (paths.length === 0) return;
  const { error } = await supabase.storage.from(STORAGE_BUCKET).remove(paths);
  if (error) {
    console.warn("[ImageEditor] Не удалось удалить старые файлы из хранилища:", error.message);
  }
}