import { FlipHorizontal2, Loader2, RotateCcw, RotateCw, Sparkles, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ASPECT_OPTIONS,
  type ImageEditParams,
  type ImagePreset,
  type OverlayDirection,
  type OverlayTone,
} from "@/lib/image-editor/types";

type Props = {
  preset: ImagePreset;
  params: ImageEditParams;
  isSvg: boolean;
  onChange: (updater: (prev: ImageEditParams) => ImageEditParams) => void;
  onRemoveBackground: () => void;
  bgRemoving: boolean;
  bgProgress: string | null;
  onPickFile: () => void;
  onResetLast: () => void;
  onResetDefault: () => void;
  estimatedBytes: number | null;
  activeTab: string;
  onTabChange: (t: string) => void;
};

export function ImageEditorTabs({
  preset,
  params,
  isSvg,
  onChange,
  onRemoveBackground,
  bgRemoving,
  bgProgress,
  onPickFile,
  onResetLast,
  onResetDefault,
  estimatedBytes,
  activeTab,
  onTabChange,
}: Props) {
  const baseRotation = Math.round(params.rotation / 90) * 90;
  const fineRotation = Math.max(-45, Math.min(45, Math.round(params.rotation - baseRotation)));

  const setRotation = (next: number) => {
    const wrapped = ((next + 180) % 360 + 360) % 360 - 180;
    onChange((p) => ({ ...p, rotation: wrapped }));
  };

  const kb = estimatedBytes !== null ? Math.max(1, Math.round(estimatedBytes / 1024)) : null;

  return (
    <Tabs value={activeTab} onValueChange={onTabChange} className="w-full">
      <TabsList className="grid w-full grid-cols-4">
        <TabsTrigger value="crop">Кадр</TabsTrigger>
        <TabsTrigger value="light">Свет</TabsTrigger>
        <TabsTrigger value="bg">Фон</TabsTrigger>
        <TabsTrigger value="more">Ещё</TabsTrigger>
      </TabsList>

      <TabsContent value="crop" className="mt-4 space-y-4">
        {isSvg ? (
          <p className="rounded-lg border bg-muted/40 p-3 text-sm text-muted-foreground">
            SVG-файлы загружаются как есть без растрового кадрирования. Вы можете указать alt-текст или заменить файл.
          </p>
        ) : (
          <>
            {preset.allowFreeAspect && (
              <div className="space-y-1.5">
                <Label>Соотношение сторон</Label>
                <div className="flex flex-wrap gap-1.5">
                  {ASPECT_OPTIONS.map((opt) => {
                    const active =
                      opt.value === null
                        ? params.aspect === null
                        : params.aspect !== null && Math.abs(params.aspect - opt.value) < 0.01;
                    return (
                      <Button
                        key={opt.label}
                        type="button"
                        size="sm"
                        variant={active ? "default" : "outline"}
                        className="h-8 px-2.5 text-xs"
                        onClick={() => onChange((p) => ({ ...p, aspect: opt.value }))}
                      >
                        {opt.label}
                      </Button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="editor-zoom">Масштаб</Label>
                <span className="text-xs text-muted-foreground">{Math.round(params.zoom * 100)}%</span>
              </div>
              <div className="flex items-center gap-2">
                <Input
                  id="editor-zoom"
                  type="range"
                  aria-label="Масштаб изображения"
                  min={preset.showLogoControls ? 0.5 : 1}
                  max={3}
                  step={0.05}
                  value={params.zoom}
                  onChange={(e) => onChange((p) => ({ ...p, zoom: Number(e.target.value) }))}
                  className="flex-1"
                />
                <Input
                  type="number"
                  aria-label="Масштаб в процентах"
                  min={preset.showLogoControls ? 50 : 100}
                  max={300}
                  step={5}
                  value={Math.round(params.zoom * 100)}
                  onChange={(e) => {
                    const pct = Number(e.target.value);
                    if (Number.isFinite(pct)) {
                      const minZ = preset.showLogoControls ? 0.5 : 1;
                      onChange((p) => ({ ...p, zoom: Math.max(minZ, Math.min(3, pct / 100)) }));
                    }
                  }}
                  className="w-20"
                />
                <span className="text-xs text-muted-foreground">%</span>
              </div>
              <p className="text-xs text-muted-foreground">При 100% весь исходник виден в рабочей области.</p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="editor-rotation">Поворот и отражение</Label>
                <span className="text-xs text-muted-foreground">{Math.round(params.rotation)}°</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button type="button" size="sm" variant="outline" onClick={() => setRotation(params.rotation - 90)}>
                  <RotateCcw className="h-3.5 w-3.5" /> −90°
                </Button>
                <Button type="button" size="sm" variant="outline" onClick={() => setRotation(params.rotation + 90)}>
                  <RotateCw className="h-3.5 w-3.5" /> +90°
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={params.flip ? "default" : "outline"}
                  onClick={() => onChange((p) => ({ ...p, flip: !p.flip }))}
                >
                  <FlipHorizontal2 className="h-3.5 w-3.5" /> Отразить
                </Button>
              </div>
              <Input
                id="editor-rotation"
                type="range"
                aria-label="Тонкий поворот в градусах"
                min={-45}
                max={45}
                step={1}
                value={fineRotation}
                onChange={(e) => setRotation(baseRotation + Number(e.target.value))}
              />
            </div>

            {preset.showLogoControls && (
              <div className="space-y-3 rounded-lg border bg-muted/20 p-3">
                <div className="space-y-1.5">
                  <Label>Кадрирование логотипа</Label>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant={params.fit === "contain" ? "default" : "outline"}
                      onClick={() => onChange((p) => ({ ...p, fit: "contain" }))}
                    >
                      Вписать
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant={params.fit === "cover" ? "default" : "outline"}
                      onClick={() => onChange((p) => ({ ...p, fit: "cover" }))}
                    >
                      Заполнить
                    </Button>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="editor-padding">Внутренний отступ</Label>
                    <span className="text-xs text-muted-foreground">{params.padding}%</span>
                  </div>
                  <Input
                    id="editor-padding"
                    type="range"
                    aria-label="Внутренний отступ логотипа"
                    min={0}
                    max={40}
                    step={2}
                    value={params.padding}
                    onChange={(e) => onChange((p) => ({ ...p, padding: Number(e.target.value) }))}
                  />
                </div>
              </div>
            )}
          </>
        )}
      </TabsContent>

      <TabsContent value="light" className="mt-4 space-y-4">
        {!isSvg && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Коррекция изображения</span>
              {(params.brightness !== 0 || params.contrast !== 0) && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="h-7 px-2 text-xs"
                  onClick={() => onChange((p) => ({ ...p, brightness: 0, contrast: 0 }))}
                >
                  Сбросить
                </Button>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="editor-brightness">Яркость</Label>
                <span className="text-xs text-muted-foreground">
                  {params.brightness > 0 ? `+${params.brightness}` : params.brightness}
                </span>
              </div>
              <Input
                id="editor-brightness"
                type="range"
                aria-label="Яркость"
                min={-100}
                max={100}
                step={1}
                value={params.brightness}
                onChange={(e) => onChange((p) => ({ ...p, brightness: Number(e.target.value) }))}
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="editor-contrast">Контраст</Label>
                <span className="text-xs text-muted-foreground">
                  {params.contrast > 0 ? `+${params.contrast}` : params.contrast}
                </span>
              </div>
              <Input
                id="editor-contrast"
                type="range"
                aria-label="Контраст"
                min={-100}
                max={100}
                step={1}
                value={params.contrast}
                onChange={(e) => onChange((p) => ({ ...p, contrast: Number(e.target.value) }))}
              />
            </div>
          </div>
        )}

        {preset.showOverlayControls && (
          <div className="space-y-3 rounded-lg border bg-muted/20 p-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="editor-overlay-opacity">Оверлей (CSS-пелена)</Label>
              <span className="text-xs text-muted-foreground">{params.overlay.opacity}%</span>
            </div>
            <Input
              id="editor-overlay-opacity"
              type="range"
              aria-label="Прозрачность оверлея"
              min={0}
              max={80}
              step={5}
              value={params.overlay.opacity}
              onChange={(e) =>
                onChange((p) => ({ ...p, overlay: { ...p.overlay, opacity: Number(e.target.value) } }))
              }
            />
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { value: "dark", label: "Тёмный" },
                  { value: "light", label: "Светлый" },
                ] as Array<{ value: OverlayTone; label: string }>
              ).map((t) => (
                <Button
                  key={t.value}
                  type="button"
                  size="sm"
                  variant={params.overlay.tone === t.value ? "default" : "outline"}
                  onClick={() => onChange((p) => ({ ...p, overlay: { ...p.overlay, tone: t.value } }))}
                >
                  {t.label}
                </Button>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { value: "left-to-right", label: "Слева направо" },
                  { value: "bottom-to-top", label: "Снизу вверх" },
                  { value: "uniform", label: "Равномерно" },
                ] as Array<{ value: OverlayDirection; label: string }>
              ).map((d) => (
                <Button
                  key={d.value}
                  type="button"
                  size="sm"
                  variant={params.overlay.direction === d.value ? "default" : "outline"}
                  className="h-8 px-1.5 text-xs"
                  onClick={() => onChange((p) => ({ ...p, overlay: { ...p.overlay, direction: d.value } }))}
                >
                  {d.label}
                </Button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              Оверлей не вшивается в файл — он применяется на сайте через CSS-градиент и меняется без потери качества.
            </p>
          </div>
        )}
      </TabsContent>

      <TabsContent value="bg" className="mt-4 space-y-4">
        {!preset.showBackgroundTab || isSvg ? (
          <p className="rounded-lg border bg-muted/40 p-3 text-sm text-muted-foreground">
            {isSvg
              ? "SVG уже поддерживает прозрачность — удаление фона не требуется."
              : "Удаление фона доступно для иконок и логотипов с прозрачностью."}
          </p>
        ) : (
          <>
            <div className="space-y-2 rounded-lg border p-3">
              <Button type="button" className="w-full" disabled={bgRemoving} onClick={onRemoveBackground}>
                {bgRemoving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> {bgProgress || "Удаляем фон..."}
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" /> Удалить фон (AI)
                  </>
                )}
              </Button>
              <p className="text-xs text-muted-foreground">
                Работает прямо в браузере. Первый запуск может занять время из-за загрузки модели.
              </p>
            </div>

            <div className="space-y-3 rounded-lg border p-3">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="editor-white-transparent">Белый → прозрачный</Label>
                <Switch
                  id="editor-white-transparent"
                  checked={params.whiteToTransparent}
                  onCheckedChange={(checked) => onChange((p) => ({ ...p, whiteToTransparent: checked }))}
                />
              </div>
              {params.whiteToTransparent && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="editor-white-tolerance">Допуск белого</Label>
                    <span className="text-xs text-muted-foreground">{params.whiteTolerance}%</span>
                  </div>
                  <Input
                    id="editor-white-tolerance"
                    type="range"
                    aria-label="Допуск удаления белого фона"
                    min={0}
                    max={100}
                    step={1}
                    value={params.whiteTolerance}
                    onChange={(e) => onChange((p) => ({ ...p, whiteTolerance: Number(e.target.value) }))}
                  />
                </div>
              )}
            </div>
          </>
        )}
      </TabsContent>

      <TabsContent value="more" className="mt-4 space-y-4">
        <div className="space-y-2 rounded-lg border p-3">
          <Button type="button" variant="outline" className="w-full" onClick={onPickFile}>
            <Upload className="h-4 w-4" /> Заменить файл
          </Button>
          <p className="text-xs text-muted-foreground">
            Можно перетащить новый файл в окно редактора или вставить из буфера (Ctrl+V). JPG, PNG, WebP, SVG до 10 МБ.
          </p>
        </div>

        <div className="space-y-1 rounded-lg border bg-muted/20 p-3 text-xs text-muted-foreground">
          <div>Формат сохранения: {isSvg ? "SVG (без изменений)" : "WebP (качество 85%)"}</div>
          <div>Макс. размер: {preset.maxWidth}×{preset.maxHeight} px</div>
          {kb !== null && <div>Ориентировочный размер файла: ~{kb} КБ</div>}
        </div>

        <div className="space-y-2 rounded-lg border p-3">
          <Label>Сброс настроек</Label>
          <Button type="button" variant="outline" className="w-full" onClick={onResetLast}>
            К последним настройкам
          </Button>
          <Button type="button" variant="outline" className="w-full" onClick={onResetDefault}>
            К стандартному виду
          </Button>
          <p className="text-xs text-muted-foreground">
            Последние настройки — вид на момент открытия редактора. Стандартный вид убирает кадрирование и коррекции, но сохраняет изображение и alt-текст.
          </p>
        </div>
      </TabsContent>
    </Tabs>
  );
}