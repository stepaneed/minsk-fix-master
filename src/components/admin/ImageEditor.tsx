import { useCallback, useEffect, useRef, useState } from "react";
import Cropper from "react-easy-crop";
import { Upload, Pencil, Trash2, Undo2, Redo2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { toast } from "sonner";
import { ImageEditorPreview } from "./ImageEditorPreview";
import { ImageEditorTabs } from "./ImageEditorTabs";
import { createDefaultEditParams, IMAGE_PRESETS, normalizeEditParams, type ImageEditParams, type ImagePresetId } from "@/lib/image-editor/types";
import { validateImageFile, isSvgFile, isSvgUrl, loadHtmlImage, renderProcessedImage, estimateOutputResolution } from "@/lib/image-editor/processor";
import { uploadEditorOriginal, uploadEditorProcessed, removeStorageFiles } from "@/lib/image-editor/storage";
import { useHistory } from "@/lib/image-editor/useHistory";

export type EditedImage = { url: string | null; original_url: string | null; edit_params: ImageEditParams | null; alt: string };
type Props = {
  value: string | null | undefined;
  originalUrl?: string | null;
  editParams?: unknown;
  alt?: string | null;
  preset?: ImagePresetId;
  formValues?: Record<string, any>;
  onChange: (image: EditedImage) => void;
};

export function ImageEditor(props: Props) {
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<File | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const candidates = useRef<Array<string | null | undefined>>([props.value, props.originalUrl]);
  useEffect(() => () => { void removeStorageFiles(candidates.current); }, []);
  const pick = (file: File) => {
    const error = validateImageFile(file);
    if (error) { toast.error(error); return; }
    setPicked(file); setOpen(true);
  };
  return <div className="space-y-2" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); const file = e.dataTransfer.files[0]; if (file) pick(file); }}>
    {props.value ? <img src={props.value} alt={props.alt || ""} className="checkerboard-bg h-24 w-32 rounded-lg border object-contain" /> : <div className="flex h-20 items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">Нет изображения</div>}
    <div className="flex flex-wrap gap-2">
      <Button type="button" variant="outline" size="sm" onClick={() => input.current?.click()}><Upload className="size-4" />Загрузить</Button>
      <Button type="button" variant="outline" size="sm" disabled={!props.value} onClick={() => { setPicked(null); setOpen(true); }}><Pencil className="size-4" />Редактировать</Button>
      {props.value && <Button type="button" variant="ghost" size="icon" title="Удалить изображение" aria-label="Удалить изображение" onClick={() => { if (window.confirm("Удалить изображение из поля? Изменение вступит в силу после сохранения формы.")) props.onChange({ url: null, original_url: null, edit_params: null, alt: "" }); }}><Trash2 className="size-4" /></Button>}
    </div>
    <input hidden ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/svg+xml" onChange={e => { const file = e.target.files?.[0]; if (file) pick(file); e.target.value = ""; }} />
    {open && <EditorModal {...props} onChange={image => { candidates.current.push(image.url, image.original_url); props.onChange(image); }} picked={picked} onClose={() => setOpen(false)} />}
  </div>;
}

function EditorModal({ picked, onClose, ...props }: Props & { picked: File | null; onClose: () => void }) {
  const preset = IMAGE_PRESETS[props.preset ?? "article_cover"];
  const initialParams = useRef((() => {
    const initial = normalizeEditParams(picked ? null : props.editParams, preset, props.formValues);
    return initial.zoom === 1 ? { ...initial, x: 0, y: 0 } : initial;
  })());
  const initialValue = useRef({ params: initialParams.current, alt: props.alt ?? "" });
  const history = useHistory(initialValue.current);
  const { params, alt } = history.value;
  const [file, setFile] = useState(picked);
  const [source, setSource] = useState("");
  const [svg, setSvg] = useState(false);
  const [natural, setNatural] = useState({ width: 0, height: 0 });
  const [preview, setPreview] = useState<string | null>(props.value ?? null);
  const [bytes, setBytes] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [background, setBackground] = useState("");
  const [bgBusy, setBgBusy] = useState(false);
  const [progress, setProgress] = useState<string | null>(null);
  const [tab, setTab] = useState("crop");
  const fileInput = useRef<HTMLInputElement>(null);
  const update = useCallback((fn: (p: ImageEditParams) => ImageEditParams) => history.set(v => {
    const next = fn(v.params);
    return { ...v, params: next.zoom === 1 && v.params.zoom !== 1 ? { ...next, x: 0, y: 0 } : next };
  }), [history.set]);
  const dirty = file !== null || history.isDirty;
  const close = () => { if (!busy && (!dirty || window.confirm("Есть несохранённые изменения. Закрыть без применения?"))) onClose(); };
  const replace = useCallback((next: File) => {
    const validation = validateImageFile(next);
    if (validation) { setError(validation); return; }
    setError(""); setFile(next); setBackground("");
    history.set(v => ({ ...v, params: normalizeEditParams(null, preset) }));
  }, [history.set, preset]);

  useEffect(() => {
    let disposed = false;
    let objectUrl = "";
    setError("");
    const load = async () => {
      try {
        const original = file ?? await fetch(props.originalUrl || props.value || "").then(r => { if (!r.ok) throw new Error("Не удалось загрузить оригинал"); return r.blob(); });
        if (!original) throw new Error("Нет исходного изображения");
        objectUrl = URL.createObjectURL(original);
        const vector = (file ? isSvgFile(file) : original.type === "image/svg+xml" || isSvgUrl(props.originalUrl || props.value)) && preset.allowSvgPassthrough;
        const image = await loadHtmlImage(objectUrl);
        if (!disposed) { setSvg(vector); setSource(objectUrl); setNatural({ width: image.naturalWidth, height: image.naturalHeight }); }
      } catch (e) { if (!disposed) setError(e instanceof Error ? e.message : "Ошибка загрузки изображения"); }
    };
    void load();
    return () => { disposed = true; if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [file, props.originalUrl, props.value, preset.allowSvgPassthrough]);

  const removeBackground = useCallback(async () => {
    if (!source || bgBusy) return;
    setBgBusy(true); setError(""); setProgress("Загрузка модели…");
    try {
      const { removeBackground: remove } = await import("@imgly/background-removal");
      const blob = await remove(source, { progress: (_key, value, total) => setProgress(total > 0 ? `${Math.round(value / total * 100)}%` : "Обработка…") });
      const url = URL.createObjectURL(blob);
      setBackground(old => { if (old) URL.revokeObjectURL(old); return url; });
      update(p => ({ ...p, bgRemoved: true }));
    } catch (e) { setError(e instanceof Error ? `Не удалось удалить фон: ${e.message}` : "Не удалось удалить фон. Попробуйте «Белый → прозрачный»."); }
    finally { setBgBusy(false); setProgress(null); }
  }, [source, bgBusy, update]);

  // Reconstruct removed background from the untouched original when reopening.
  useEffect(() => {
    if (source && params.bgRemoved && !background && !bgBusy && !error) void removeBackground();
  }, [source, params.bgRemoved, background, bgBusy, error, removeBackground]);
  useEffect(() => () => { if (background) URL.revokeObjectURL(background); }, [background]);

  const renderSource = params.bgRemoved && background ? background : source;
  useEffect(() => {
    if (!renderSource) return;
    let disposed = false;
    let url = "";
    const timer = setTimeout(async () => {
      try {
        if (svg) { setPreview(renderSource); return; }
        const image = await loadHtmlImage(renderSource);
        const result = await renderProcessedImage(image, params, preset);
        url = URL.createObjectURL(result.blob);
        if (!disposed) { setPreview(url); setBytes(result.blob.size); } else URL.revokeObjectURL(url);
      } catch (e) { if (!disposed) setError(e instanceof Error ? e.message : "Не удалось обработать изображение"); }
    }, 90);
    return () => { disposed = true; clearTimeout(timer); if (url) URL.revokeObjectURL(url); };
  }, [renderSource, params, preset, svg]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== "z") return;
      const target = e.target;
      if (target instanceof HTMLInputElement && target.type !== "range") return;
      e.preventDefault(); e.stopPropagation(); if (e.shiftKey) history.redo(); else history.undo();
    };
    const paste = (e: ClipboardEvent) => {
      const pasted = Array.from(e.clipboardData?.files ?? []).find(f => f.type.startsWith("image/"));
      if (pasted) { e.preventDefault(); replace(pasted); }
    };
    document.addEventListener("keydown", handler); document.addEventListener("paste", paste);
    return () => { document.removeEventListener("keydown", handler); document.removeEventListener("paste", paste); };
  }, [history.undo, history.redo, replace]);

  const apply = async () => {
    if (!source || busy || bgBusy) return;
    setBusy(true); setError("");
    const created: string[] = [];
    try {
      let originalUrl = props.originalUrl;
      if (file || !originalUrl) {
        const original = file ?? await fetch(source).then(r => r.blob()).then(b => new File([b], svg ? "original.svg" : "original.png", { type: b.type }));
        if (!original) throw new Error("Нет исходного файла");
        originalUrl = await uploadEditorOriginal(original, preset.folder); created.push(originalUrl);
      }
      if (!originalUrl) throw new Error("Не удалось сохранить оригинал");
      let url: string;
      if (svg) url = originalUrl;
      else {
        const result = await renderProcessedImage(await loadHtmlImage(renderSource), params, preset);
        url = await uploadEditorProcessed(result.blob, preset.folder, result.ext); created.push(url);
        toast.success(`Изображение готово: ${Math.round(result.blob.size / 1024)} КБ`);
      }
      props.onChange({ url, original_url: originalUrl, edit_params: params, alt });
      onClose();
    } catch (e) {
      await removeStorageFiles(created);
      setError(e instanceof Error ? e.message : "Не удалось сохранить изображение");
    } finally { setBusy(false); }
  };

  const resetLast = () => {
    if (!window.confirm("Вернуть настройки, которые были при открытии редактора?")) return;
    setFile(picked);
    setBackground("");
    setError("");
    history.reset(initialValue.current);
  };
  const resetDefault = () => {
    history.set(v => ({ ...v, params: createDefaultEditParams(preset) }));
  };

  return <Dialog open onOpenChange={v => { if (!v) close(); }}>
    <DialogContent aria-describedby="image-editor-description" className="inset-0 flex h-dvh max-h-dvh w-screen max-w-none translate-x-0 translate-y-0 flex-col gap-0 rounded-none p-0 sm:rounded-none [&>button]:hidden" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) replace(f); }}>
      <header className="flex shrink-0 items-center justify-between gap-2 border-b px-3 py-3 sm:px-6">
        <DialogTitle className="text-base">{preset.label}</DialogTitle>
        <div className="flex gap-1">
          <Button type="button" variant="ghost" size="icon" title="Отменить действие" aria-label="Отменить действие" disabled={!history.canUndo} onClick={history.undo}><Undo2 className="size-4" /></Button>
          <Button type="button" variant="ghost" size="icon" title="Повторить действие" aria-label="Повторить действие" disabled={!history.canRedo} onClick={history.redo}><Redo2 className="size-4" /></Button>
          <Button type="button" variant="outline" size="sm" disabled={busy} onClick={close}>Отмена</Button>
        </div>
      </header>
      <DialogDescription id="image-editor-description" className="sr-only">Редактор изображения: кадр, свет, фон и настройки качества</DialogDescription>
      <div className="min-h-0 flex-1 overflow-y-auto lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(320px,400px)]">
        <div className="space-y-4 p-3 sm:p-6">
          {!source ? <div className="flex h-48 items-center justify-center text-muted-foreground"><Loader2 className="mr-2 size-5 animate-spin" />Загрузка изображения…</div> : !svg && <div className={`relative h-[240px] overflow-hidden rounded-lg border sm:h-[360px] ${preset.transparency ? "checkerboard-bg" : "bg-secondary"}`} onKeyDown={e => {
            const shifts: Record<string, [number, number]> = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] };
            const shift = shifts[e.key]; if (shift) { e.preventDefault(); update(p => ({ ...p, x: p.x + shift[0], y: p.y + shift[1] })); }
          }} tabIndex={0} aria-label="Кадр изображения — перемещение стрелками">
            <Cropper image={renderSource} crop={{ x: params.x, y: params.y }} zoom={params.zoom} minZoom={preset.showLogoControls ? 0.5 : 1} maxZoom={3} rotation={params.rotation} aspect={params.aspect ?? natural.width / Math.max(1, natural.height)} objectFit="contain" restrictPosition={!preset.transparency} transform={`translate(${params.x}px, ${params.y}px) rotate(${params.rotation}deg) scale(${params.zoom}) scaleX(${params.flip ? -1 : 1})`} onCropChange={crop => history.set(v => v.params.x === crop.x && v.params.y === crop.y ? v : { ...v, params: { ...v.params, x: crop.x, y: crop.y } })} onZoomChange={zoom => history.set(v => v.params.zoom === zoom ? v : { ...v, params: { ...v.params, zoom, ...(zoom === 1 ? { x: 0, y: 0 } : {}) } })} onCropComplete={(_area, pixels) => history.set(v => JSON.stringify(v.params.crop) === JSON.stringify(pixels) ? v : { ...v, params: { ...v.params, crop: pixels } }, false)} />
          </div>}
          <ImageEditorPreview preset={preset} previewUrl={preview} params={params} alt={alt} onAltChange={next => history.set(v => ({ ...v, alt: next }))} formValues={props.formValues} estimatedBytes={bytes} resolution={natural.width && !svg ? estimateOutputResolution(natural.width, natural.height, params, preset) : null} beforePreviewUrl={props.value ?? null} beforeParams={initialParams.current} beforeAlt={props.alt ?? ""} />
        </div>
        <aside className="space-y-3 border-t p-3 sm:p-6 lg:border-l lg:border-t-0">
          {error && <p role="alert" className="rounded-lg border border-destructive p-3 text-sm text-destructive">{error}</p>}
          <ImageEditorTabs preset={preset} params={params} isSvg={svg} onChange={update} onRemoveBackground={() => void removeBackground()} bgRemoving={bgBusy} bgProgress={progress} onPickFile={() => fileInput.current?.click()} onResetLast={resetLast} onResetDefault={resetDefault} estimatedBytes={bytes} activeTab={tab} onTabChange={setTab} />
        </aside>
      </div>
      <footer className="flex shrink-0 items-center justify-end gap-2 border-t bg-background p-3 pb-[max(12px,env(safe-area-inset-bottom))]">
        <Button type="button" variant="outline" onClick={close} disabled={busy}>Отмена</Button>
        <Button type="button" onClick={() => void apply()} disabled={busy || bgBusy || !source}>{busy && <Loader2 className="size-4 animate-spin" />}{busy ? "Сохранение…" : "Применить"}</Button>
      </footer>
      <input ref={fileInput} hidden type="file" accept="image/jpeg,image/png,image/webp,image/svg+xml" onChange={e => { const f = e.target.files?.[0]; if (f) replace(f); e.target.value = ""; }} />
    </DialogContent>
  </Dialog>;
}