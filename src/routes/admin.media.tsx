import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Upload, Trash2, Copy, Archive, ImageOff } from "lucide-react";
import { zipSync, strToU8 } from "fflate";
import { uploadImageToMedia, mediaUrl, MAX_MEDIA_FILE_SIZE } from "@/lib/media-upload";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export const Route = createFileRoute("/admin/media")({
  head: () => ({ meta: [{ title: "Медиа — Админка" }, { name: "robots", content: "noindex" }] }),
  component: MediaAdmin,
});

type MediaRow = {
  id: string;
  filename: string;
  content_type: string;
  size: number;
  created_at: string;
};

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} Б`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} КБ`;
  return `${(bytes / 1024 / 1024).toFixed(2)} МБ`;
}

function base64ToU8(base64: string): Uint8Array {
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

function MediaAdmin() {
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data: items = [], isLoading } = useQuery({
    queryKey: ["admin", "media"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("media")
        .select("id, filename, content_type, size, created_at")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as MediaRow[];
    },
  });

  const refresh = () => qc.invalidateQueries({ queryKey: ["admin", "media"] });

  const handleUpload = async (files: FileList) => {
    setUploading(true);
    try {
      let count = 0;
      for (const file of Array.from(files)) {
        await uploadImageToMedia(file);
        count++;
      }
      toast.success(`Загружено: ${count}`);
      refresh();
    } catch (e: any) {
      toast.error(e.message || "Ошибка загрузки");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    const { error } = await supabase.from("media").delete().eq("id", deleteId);
    if (error) toast.error(error.message);
    else { toast.success("Удалено"); refresh(); }
    setDeleteId(null);
  };

  const copyUrl = (id: string) => {
    const url = `${window.location.origin}${mediaUrl(id)}`;
    navigator.clipboard.writeText(url);
    toast.success("URL скопирован");
  };

  const exportZip = async () => {
    setExporting(true);
    try {
      const { data, error } = await supabase
        .from("media")
        .select("id, filename, content_type, data, created_at");
      if (error) throw error;
      if (!data?.length) {
        toast.info("Нет изображений для экспорта");
        return;
      }
      const files: Record<string, Uint8Array> = {};
      for (const row of data) {
        const date = new Date(row.created_at);
        const folder = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
        const safeName = row.filename.replace(/[^\w.\-а-яА-ЯёЁ]+/g, "_");
        files[`media/${folder}/${row.id.slice(0, 8)}_${safeName}`] = base64ToU8(row.data);
      }
      files["media/index.txt"] = strToU8(
        data.map((r) => `${r.id}\t${r.filename}\t${mediaUrl(r.id)}`).join("\n"),
      );
      const zipped = zipSync(files, { level: 6 });
      const blob = new Blob([zipped], { type: "application/zip" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `media-export-${new Date().toISOString().slice(0, 10)}.zip`;
      a.click();
      URL.revokeObjectURL(a.href);
      toast.success(`Экспортировано файлов: ${data.length}`);
    } catch (e: any) {
      toast.error(e.message || "Ошибка экспорта");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Медиа</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Изображения хранятся в базе данных (base64). Максимальный размер файла — {formatSize(MAX_MEDIA_FILE_SIZE)}.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportZip} disabled={exporting || items.length === 0}>
            <Archive className="h-4 w-4" /> {exporting ? "Экспорт..." : "Выгрузить ZIP"}
          </Button>
          <Button onClick={() => fileRef.current?.click()} disabled={uploading}>
            <Upload className="h-4 w-4" /> {uploading ? "Загрузка..." : "Загрузить"}
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={(e) => {
              if (e.target.files?.length) handleUpload(e.target.files);
              e.target.value = "";
            }}
          />
        </div>
      </div>

      {isLoading ? (
        <p className="text-muted-foreground">Загрузка...</p>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-border py-16 text-muted-foreground">
          <ImageOff className="h-8 w-8" />
          <p>Пока нет загруженных изображений</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {items.map((m) => (
            <div key={m.id} className="group relative overflow-hidden rounded-lg border border-border bg-card">
              <img src={mediaUrl(m.id)} alt={m.filename} className="h-32 w-full object-contain bg-secondary" loading="lazy" />
              <div className="p-2">
                <p className="truncate text-xs font-medium" title={m.filename}>{m.filename}</p>
                <p className="text-xs text-muted-foreground">{formatSize(m.size)}</p>
              </div>
              <div className="absolute right-1 top-1 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                <Button size="icon" variant="secondary" className="h-7 w-7" onClick={() => copyUrl(m.id)} title="Копировать URL">
                  <Copy className="h-3.5 w-3.5" />
                </Button>
                <Button size="icon" variant="destructive" className="h-7 w-7" onClick={() => setDeleteId(m.id)} title="Удалить">
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Удалить изображение?</AlertDialogTitle></AlertDialogHeader>
          <p className="text-sm text-muted-foreground">
            Если это изображение используется на сайте, оно перестанет отображаться.
          </p>
          <AlertDialogFooter>
            <AlertDialogCancel>Отмена</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Удалить</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
