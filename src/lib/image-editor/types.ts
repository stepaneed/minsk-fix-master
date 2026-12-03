export type ImagePresetId =
  | "service_icon"
  | "service_cover"
  | "promo_cover"
  | "brand_logo"
  | "article_cover";

export type OverlayDirection = "left-to-right" | "bottom-to-top" | "uniform";
export type OverlayTone = "dark" | "light";

export type OverlayParams = {
  opacity: number; // 0..80
  tone: OverlayTone;
  direction: OverlayDirection;
};

export type PixelCrop = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type ImageEditParams = {
  crop: PixelCrop | null;
  zoom: number;
  x: number;
  y: number;
  rotation: number; // -180..180
  flip: boolean;
  aspect: number | null;
  fit: "contain" | "cover";
  padding: number; // 0..40 (%)
  brightness: number; // -100..100
  contrast: number; // -100..100
  overlay: OverlayParams;
  bgRemoved: boolean;
  whiteToTransparent: boolean;
  whiteTolerance: number; // 0..100
};

export type ImagePreset = {
  id: ImagePresetId;
  label: string;
  folder: string;
  aspect: number | null;
  allowFreeAspect: boolean;
  allowSvgPassthrough: boolean;
  transparency: boolean;
  maxWidth: number;
  maxHeight: number;
  /** Recommended minimum output dimensions (site block size × 2). */
  recommendedWidth: number;
  recommendedHeight: number;
  previewKind: "service_icon" | "service_cover" | "promo" | "brand" | "article";
  showOverlayControls: boolean;
  showLogoControls: boolean;
  showBackgroundTab: boolean;
  altDecorative: boolean;
};

export const ASPECT_OPTIONS: Array<{ label: string; value: number | null }> = [
  { label: "1:1", value: 1 },
  { label: "4:3", value: 4 / 3 },
  { label: "8:7", value: 8 / 7 },
  { label: "16:9", value: 16 / 9 },
  { label: "Свободно", value: null },
];

export const IMAGE_PRESETS: Record<ImagePresetId, ImagePreset> = {
  service_icon: {
    id: "service_icon",
    label: "Иконка услуги",
    folder: "service-icons",
    aspect: 1,
    allowFreeAspect: false,
    allowSvgPassthrough: true,
    transparency: true,
    maxWidth: 512,
    maxHeight: 512,
    recommendedWidth: 256,
    recommendedHeight: 256,
    previewKind: "service_icon",
    showOverlayControls: false,
    showLogoControls: false,
    showBackgroundTab: true,
    altDecorative: false,
  },
  service_cover: {
    id: "service_cover",
    label: "Фоновое фото услуги",
    folder: "service-covers",
    aspect: 16 / 10,
    allowFreeAspect: false,
    allowSvgPassthrough: false,
    transparency: false,
    maxWidth: 1600,
    maxHeight: 1600,
    recommendedWidth: 800,
    recommendedHeight: 500,
    previewKind: "service_cover",
    showOverlayControls: true,
    showLogoControls: false,
    showBackgroundTab: false,
    altDecorative: true,
  },
  promo_cover: {
    id: "promo_cover",
    label: "Фон акции / скидки",
    folder: "promo-covers",
    aspect: 8 / 7,
    allowFreeAspect: false,
    allowSvgPassthrough: false,
    transparency: false,
    maxWidth: 1600,
    maxHeight: 1600,
    recommendedWidth: 1200,
    recommendedHeight: 1050,
    previewKind: "promo",
    showOverlayControls: true,
    showLogoControls: false,
    showBackgroundTab: false,
    altDecorative: true,
  },
  brand_logo: {
    id: "brand_logo",
    label: "Логотип бренда",
    folder: "brand-logos",
    aspect: 1,
    allowFreeAspect: true,
    allowSvgPassthrough: true,
    transparency: true,
    maxWidth: 512,
    maxHeight: 512,
    recommendedWidth: 280,
    recommendedHeight: 128,
    previewKind: "brand",
    showOverlayControls: false,
    showLogoControls: true,
    showBackgroundTab: true,
    altDecorative: false,
  },
  article_cover: {
    id: "article_cover",
    label: "Обложка статьи",
    folder: "article-covers",
    aspect: 16 / 10,
    allowFreeAspect: true,
    allowSvgPassthrough: false,
    transparency: false,
    maxWidth: 1600,
    maxHeight: 1600,
    recommendedWidth: 1200,
    recommendedHeight: 750,
    previewKind: "article",
    showOverlayControls: true,
    showLogoControls: false,
    showBackgroundTab: false,
    altDecorative: true,
  },
};

export function createDefaultEditParams(
  preset: ImagePreset,
  legacy?: { logo_fit?: string | null; logo_scale?: number | null },
): ImageEditParams {
  const legacyFit = legacy?.logo_fit === "cover" ? "cover" : "contain";
  const legacyZoom =
    typeof legacy?.logo_scale === "number" && Number.isFinite(legacy.logo_scale)
      ? Math.max(0.5, Math.min(3, legacy.logo_scale))
      : 1;

  return {
    crop: null,
    zoom: preset.showLogoControls ? legacyZoom : 1,
    x: 0,
    y: 0,
    rotation: 0,
    flip: false,
    aspect: preset.aspect,
    fit: preset.showLogoControls ? legacyFit : "cover",
    padding: 0,
    brightness: 0,
    contrast: 0,
    overlay: {
      opacity: 0,
      tone: preset.id === "promo_cover" ? "light" : "dark",
      direction: preset.id === "promo_cover" ? "left-to-right" : "bottom-to-top",
    },
    bgRemoved: false,
    whiteToTransparent: false,
    whiteTolerance: 18,
  };
}

export function normalizeEditParams(
  raw: unknown,
  preset: ImagePreset,
  legacy?: { logo_fit?: string | null; logo_scale?: number | null },
): ImageEditParams {
  const base = createDefaultEditParams(preset, legacy);
  if (!raw || typeof raw !== "object") return base;
  const r = raw as Partial<ImageEditParams>;
  return {
    crop: r.crop ?? base.crop,
    zoom: typeof r.zoom === "number" && Number.isFinite(r.zoom) ? r.zoom : base.zoom,
    x: typeof r.x === "number" && Number.isFinite(r.x) ? r.x : base.x,
    y: typeof r.y === "number" && Number.isFinite(r.y) ? r.y : base.y,
    rotation: typeof r.rotation === "number" && Number.isFinite(r.rotation) ? r.rotation : base.rotation,
    flip: typeof r.flip === "boolean" ? r.flip : base.flip,
    aspect: r.aspect === null || typeof r.aspect === "number" ? r.aspect : base.aspect,
    fit: r.fit === "contain" || r.fit === "cover" ? r.fit : base.fit,
    padding: typeof r.padding === "number" && Number.isFinite(r.padding) ? r.padding : base.padding,
    brightness: typeof r.brightness === "number" && Number.isFinite(r.brightness) ? r.brightness : base.brightness,
    contrast: typeof r.contrast === "number" && Number.isFinite(r.contrast) ? r.contrast : base.contrast,
    overlay: {
      opacity:
        typeof r.overlay?.opacity === "number" && Number.isFinite(r.overlay.opacity)
          ? Math.max(0, Math.min(80, r.overlay.opacity))
          : base.overlay.opacity,
      tone: r.overlay?.tone === "light" || r.overlay?.tone === "dark" ? r.overlay.tone : base.overlay.tone,
      direction:
        r.overlay?.direction === "left-to-right" ||
        r.overlay?.direction === "bottom-to-top" ||
        r.overlay?.direction === "uniform"
          ? r.overlay.direction
          : base.overlay.direction,
    },
    bgRemoved: typeof r.bgRemoved === "boolean" ? r.bgRemoved : base.bgRemoved,
    whiteToTransparent:
      typeof r.whiteToTransparent === "boolean" ? r.whiteToTransparent : base.whiteToTransparent,
    whiteTolerance:
      typeof r.whiteTolerance === "number" && Number.isFinite(r.whiteTolerance)
        ? r.whiteTolerance
        : base.whiteTolerance,
  };
}

/** Builds a CSS background gradient for non-destructive overlay rendering on site cards. */
export function buildOverlayGradient(overlay?: OverlayParams | null): string | undefined {
  if (!overlay || !Number.isFinite(overlay.opacity) || overlay.opacity <= 0) return undefined;
  const alpha = Math.max(0, Math.min(80, overlay.opacity)) / 100;
  const midAlpha = +(alpha * 0.72).toFixed(3);
  const softAlpha = +(alpha * 0.14).toFixed(3);
  const rgb = overlay.tone === "light" ? "255, 255, 255" : "15, 23, 42";

  if (overlay.direction === "uniform") {
    return `rgba(${rgb}, ${alpha.toFixed(3)})`;
  }
  if (overlay.direction === "bottom-to-top") {
    return `linear-gradient(0deg, rgba(${rgb}, ${alpha.toFixed(3)}) 0%, rgba(${rgb}, ${midAlpha}) 40%, rgba(${rgb}, ${softAlpha}) 75%, transparent 100%)`;
  }
  return `linear-gradient(90deg, rgba(${rgb}, ${alpha.toFixed(3)}) 0%, rgba(${rgb}, ${midAlpha}) 40%, rgba(${rgb}, ${softAlpha}) 75%, transparent 100%)`;
}

export function extractOverlayFromEditParams(editParams: unknown): OverlayParams | null {
  if (!editParams || typeof editParams !== "object") return null;
  const ov = (editParams as { overlay?: Partial<OverlayParams> }).overlay;
  if (!ov || typeof ov.opacity !== "number" || ov.opacity <= 0) return null;
  return {
    opacity: Math.max(0, Math.min(80, ov.opacity)),
    tone: ov.tone === "light" ? "light" : "dark",
    direction:
      ov.direction === "bottom-to-top" || ov.direction === "uniform" ? ov.direction : "left-to-right",
  };
}