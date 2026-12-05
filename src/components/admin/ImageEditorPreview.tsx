import { useState } from "react";
import { AlertTriangle, Monitor, Smartphone } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { PromoCard } from "@/components/site/PromoCard";
import { CardCover } from "@/components/site/CardCover";
import type { ImageEditParams, ImagePreset } from "@/lib/image-editor/types";

export type ResolutionInfo = {
  width: number;
  height: number;
  isLowRes: boolean;
  recommendedWidth: number;
  recommendedHeight: number;
};

type Props = {
  preset: ImagePreset;
  previewUrl: string | null;
  params: ImageEditParams;
  alt: string;
  onAltChange: (v: string) => void;
  formValues?: Record<string, any>;
  resolution: ResolutionInfo | null;
  estimatedBytes: number | null;
  beforePreviewUrl?: string | null;
  beforeParams?: ImageEditParams;
  beforeAlt?: string;
};

export function ImageEditorPreview({
  preset,
  previewUrl,
  params,
  alt,
  onAltChange,
  formValues = {},
  resolution,
  estimatedBytes,
  beforePreviewUrl = null,
  beforeParams = params,
  beforeAlt = alt,
}: Props) {
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");

  const title = String(formValues.title || "").trim() || "Пример заголовка";
  const description = String(formValues.description || formValues.excerpt || "").trim();
  const benefit = String(formValues.benefit || "").trim() || "-15%";
  const conditions = String(formValues.conditions || "").trim() || "Условия предложения";
  const kb = estimatedBytes !== null ? Math.max(1, Math.round(estimatedBytes / 1024)) : null;

  const renderPreview = (mode: "before" | "after") => {
    const cardUrl = mode === "before" ? beforePreviewUrl : previewUrl;
    const cardParams = mode === "before" ? beforeParams : params;
    const cardAlt = mode === "before" ? beforeAlt : alt;

    return (
      <div className="min-w-0 space-y-2" aria-label={mode === "before" ? "Текущий сохранённый вид" : "Вид после применения настроек"}>
        <span className="block text-center text-xs font-medium text-muted-foreground">
          {mode === "before" ? "Сейчас" : "После применения"}
        </span>

        {preset.previewKind === "promo" && (
          <div className="pointer-events-none">
            <PromoCard
              eager
              promo={{
                id: `preview-${mode}`,
                kind: formValues.benefit ? "discount" : "promo",
                value: benefit,
                title,
                description: description || "Описание акции или скидки на сайте",
                note: conditions,
                image: cardUrl,
                href: null,
                showOnHome: true,
                overlay: cardParams.overlay.opacity > 0 ? cardParams.overlay : null,
                alt: cardAlt || null,
              }}
            />
          </div>
        )}

        {(preset.previewKind === "service_cover" || preset.previewKind === "article") && (
          <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
            <CardCover
              src={cardUrl}
              alt={cardAlt || title}
              toClass="to-card"
              overlayParams={cardParams.overlay.opacity > 0 ? cardParams.overlay : null}
            />
            <div className="relative z-10 -mt-6 flex flex-col p-5">
              <h3 className="font-semibold">{title}</h3>
              {description && <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{description}</p>}
            </div>
          </div>
        )}

        {preset.previewKind === "service_icon" && (
          <div className="space-y-3">
            <div className="checkerboard-bg mx-auto flex h-24 w-24 items-center justify-center rounded-xl border p-3 sm:h-32 sm:w-32">
              {cardUrl ? (
                <img src={cardUrl} alt={cardAlt || title} className="max-h-full max-w-full object-contain" />
              ) : (
                <span className="text-center text-xs text-muted-foreground">Нет иконки</span>
              )}
            </div>
            <div className="flex items-center gap-3 rounded-xl border bg-card px-4 py-3">
              {cardUrl ? (
                <img src={cardUrl} alt={cardAlt || title} className="h-8 w-8 shrink-0 object-contain" />
              ) : (
                <div className="h-8 w-8 shrink-0 rounded bg-muted" />
              )}
              <span className="min-w-0 truncate text-sm font-medium">{title}</span>
            </div>
          </div>
        )}

        {preset.previewKind === "brand" && (
          <div className="grid grid-cols-1 gap-3">
            <div className="space-y-1.5">
              <span className="block text-xs text-muted-foreground">Светлый фон</span>
              <div className="flex h-20 items-center justify-center overflow-hidden rounded-xl border bg-card px-4">
                {cardUrl ? (
                  <img src={cardUrl} alt={cardAlt || title} className="max-h-10 max-w-[120px] object-contain" />
                ) : (
                  <span className="text-sm font-semibold text-foreground">{title}</span>
                )}
              </div>
            </div>
            <div className="space-y-1.5">
              <span className="block text-xs text-muted-foreground">Тёмный фон</span>
              <div className="flex h-20 items-center justify-center overflow-hidden rounded-xl border bg-foreground px-4">
                {cardUrl ? (
                  <img src={cardUrl} alt={cardAlt || title} className="max-h-10 max-w-[120px] object-contain" />
                ) : (
                  <span className="text-sm font-semibold text-background">{title}</span>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 rounded-lg border bg-muted/40 p-1">
          <Button
            type="button"
            size="sm"
            variant={viewport === "desktop" ? "secondary" : "ghost"}
            className="h-7 px-2.5 text-xs"
            onClick={() => setViewport("desktop")}
          >
            <Monitor className="h-3.5 w-3.5" /> Десктоп
          </Button>
          <Button
            type="button"
            size="sm"
            variant={viewport === "mobile" ? "secondary" : "ghost"}
            className="h-7 px-2.5 text-xs"
            onClick={() => setViewport("mobile")}
          >
            <Smartphone className="h-3.5 w-3.5" /> Мобильный
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          {resolution && (
            <span>
              {resolution.width}×{resolution.height} px
            </span>
          )}
          {kb !== null && <span>· ~{kb} КБ</span>}
        </div>
      </div>

      {resolution?.isLowRes && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-lg border border-warning/50 bg-warning/15 px-3 py-2 text-xs text-foreground"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
          <span>
            Низкое разрешение: {resolution.width}×{resolution.height}, рекомендуется от{" "}
            {resolution.recommendedWidth}×{resolution.recommendedHeight}
          </span>
        </div>
      )}

      <div className="flex justify-center rounded-xl border bg-muted/30 p-3 sm:p-4">
        <div className={`grid w-full grid-cols-1 items-start gap-4 sm:grid-cols-2 sm:gap-3 ${viewport === "mobile" ? "max-w-[640px]" : "max-w-[860px]"}`}>
          {renderPreview("before")}
          {renderPreview("after")}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="image-editor-alt">
          Alt-текст {preset.altDecorative ? "(необязательно для декоративного фона)" : "(для SEO и доступности)"}
        </Label>
        <Input
          id="image-editor-alt"
          value={alt}
          onChange={(e) => onAltChange(e.target.value)}
          placeholder={
            preset.altDecorative
              ? "Оставьте пустым для декоративного фона или опишите фото"
              : `Например: ${title}`
          }
        />
        <p className="text-xs text-muted-foreground">
          Alt-текст помогает поисковым системам понять изображение и озвучивается программами чтения с экрана.
        </p>
      </div>
    </div>
  );
}