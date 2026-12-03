import type { ImageEditParams, ImagePreset } from "./types";

export const MAX_UPLOAD_SIZE_BYTES = 10 * 1024 * 1024; // 10 МБ
export const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/svg+xml",
]);

export function validateImageFile(file: File): string | null {
  const lower = file.name.toLowerCase();
  const extOk = /\.(jpe?g|png|webp|svg)$/.test(lower);
  const mimeOk = ALLOWED_MIME_TYPES.has(file.type);
  if (!mimeOk && !extOk) {
    return "Поддерживаются только JPG, PNG, WebP и SVG";
  }
  if (file.size > MAX_UPLOAD_SIZE_BYTES) {
    return "Файл больше 10 МБ — выберите изображение меньшего размера";
  }
  return null;
}

export function isSvgFile(file: File): boolean {
  return file.type === "image/svg+xml" || file.name.toLowerCase().endsWith(".svg");
}

export function isSvgUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  return /\.svg(\?.*)?$/i.test(url) || url.startsWith("data:image/svg+xml");
}

/**
 * Pixel-by-pixel brightness & contrast adjustment on ImageData (Safari-safe, no ctx.filter).
 * brightness: -100..+100, contrast: -100..+100
 */
export function applyBrightnessContrast(
  data: Uint8ClampedArray,
  brightness: number,
  contrast: number,
): void {
  if (brightness === 0 && contrast === 0) return;
  const bOffset = (brightness / 100) * 128;
  const c = (contrast / 100) * 255;
  const factor = (259 * (c + 255)) / (255 * (259 - c));

  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3] ?? 255;
    if (a === 0) continue;
    for (let ch = 0; ch < 3; ch++) {
      const val = (data[i + ch] ?? 0) + bOffset;
      const out = factor * (val - 128) + 128;
      data[i + ch] = out < 0 ? 0 : out > 255 ? 255 : Math.round(out);
    }
  }
}

/**
 * Replaces near-white pixels with transparency based on tolerance (0..100).
 */
export function applyWhiteToTransparent(data: Uint8ClampedArray, tolerance: number): void {
  const t = Math.max(0, Math.min(100, tolerance));
  // Distance threshold in RGB space (0..255)
  const hardThreshold = (t / 100) * 140;
  const softEdge = Math.max(12, hardThreshold * 0.35);

  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3] ?? 255;
    if (a === 0) continue;
    const r = data[i] ?? 0;
    const g = data[i + 1] ?? 0;
    const b = data[i + 2] ?? 0;
    const dist = Math.sqrt((255 - r) ** 2 + (255 - g) ** 2 + (255 - b) ** 2);
    if (dist <= hardThreshold) {
      data[i + 3] = 0;
    } else if (dist < hardThreshold + softEdge) {
      const ratio = (dist - hardThreshold) / softEdge;
      data[i + 3] = Math.round(a * ratio);
    }
  }
}

export function estimateOutputResolution(
  naturalWidth: number,
  naturalHeight: number,
  params: ImageEditParams,
  preset: ImagePreset,
): {
  width: number;
  height: number;
  isLowRes: boolean;
  recommendedWidth: number;
  recommendedHeight: number;
} {
  const rawW = params.crop ? Math.round(params.crop.width) : Math.round(naturalWidth / Math.max(1, params.zoom));
  const rawH = params.crop ? Math.round(params.crop.height) : Math.round(naturalHeight / Math.max(1, params.zoom));

  const scale = Math.min(1, preset.maxWidth / Math.max(1, rawW), preset.maxHeight / Math.max(1, rawH));
  const width = Math.max(1, Math.round(rawW * scale));
  const height = Math.max(1, Math.round(rawH * scale));

  const isLowRes = width < preset.recommendedWidth || height < preset.recommendedHeight;
  return {
    width,
    height,
    isLowRes,
    recommendedWidth: preset.recommendedWidth,
    recommendedHeight: preset.recommendedHeight,
  };
}

export function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (!src.startsWith("blob:") && !src.startsWith("data:")) {
      img.crossOrigin = "anonymous";
    }
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Не удалось загрузить изображение для обработки"));
    img.src = src;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, mimeType: string, quality?: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b), mimeType, quality));
}

export async function renderProcessedImage(
  img: HTMLImageElement,
  params: ImageEditParams,
  preset: ImagePreset,
): Promise<{ blob: Blob; width: number; height: number; mimeType: string; ext: string }> {
  const rad = (params.rotation * Math.PI) / 180;
  const sin = Math.abs(Math.sin(rad));
  const cos = Math.abs(Math.cos(rad));
  const bBoxW = Math.round(img.naturalWidth * cos + img.naturalHeight * sin);
  const bBoxH = Math.round(img.naturalWidth * sin + img.naturalHeight * cos);

  // 1. Draw rotated + flipped full image onto intermediate canvas
  const rotCanvas = document.createElement("canvas");
  rotCanvas.width = Math.max(1, bBoxW);
  rotCanvas.height = Math.max(1, bBoxH);
  const rotCtx = rotCanvas.getContext("2d");
  if (!rotCtx) throw new Error("Canvas 2D недоступен");

  rotCtx.translate(rotCanvas.width / 2, rotCanvas.height / 2);
  rotCtx.rotate(rad);
  rotCtx.scale(params.flip ? -1 : 1, 1);
  rotCtx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);

  // 2. Determine crop rectangle
  const crop = params.crop ?? { x: 0, y: 0, width: rotCanvas.width, height: rotCanvas.height };
  const srcW = Math.max(1, Math.round(crop.width));
  const srcH = Math.max(1, Math.round(crop.height));

  // 3. Target output dimensions (auto-downscale to maxWidth / maxHeight)
  const downscale = Math.min(1, preset.maxWidth / srcW, preset.maxHeight / srcH);
  const outW = Math.max(1, Math.round(srcW * downscale));
  const outH = Math.max(1, Math.round(srcH * downscale));

  const outCanvas = document.createElement("canvas");
  outCanvas.width = outW;
  outCanvas.height = outH;
  const outCtx = outCanvas.getContext("2d", { willReadFrequently: true });
  if (!outCtx) throw new Error("Canvas 2D недоступен");

  if (!preset.transparency) {
    outCtx.fillStyle = "#ffffff";
    outCtx.fillRect(0, 0, outW, outH);
  }

  if (preset.showLogoControls && params.fit === "contain") {
    const padPx = Math.round((Math.min(outW, outH) * Math.max(0, Math.min(40, params.padding))) / 100);
    const innerW = Math.max(1, outW - padPx * 2);
    const innerH = Math.max(1, outH - padPx * 2);
    const fitScale = Math.min(innerW / srcW, innerH / srcH);
    const drawW = Math.round(srcW * fitScale);
    const drawH = Math.round(srcH * fitScale);
    const dx = Math.round((outW - drawW) / 2);
    const dy = Math.round((outH - drawH) / 2);
    outCtx.drawImage(rotCanvas, crop.x, crop.y, srcW, srcH, dx, dy, drawW, drawH);
  } else {
    const padPx =
      preset.showLogoControls && params.padding > 0
        ? Math.round((Math.min(outW, outH) * Math.max(0, Math.min(40, params.padding))) / 100)
        : 0;
    outCtx.drawImage(
      rotCanvas,
      crop.x,
      crop.y,
      srcW,
      srcH,
      padPx,
      padPx,
      Math.max(1, outW - padPx * 2),
      Math.max(1, outH - padPx * 2),
    );
  }

  // 4. Pixel-level adjustments (Safari-safe)
  if (params.brightness !== 0 || params.contrast !== 0 || (preset.transparency && params.whiteToTransparent)) {
    const imageData = outCtx.getImageData(0, 0, outW, outH);
    applyBrightnessContrast(imageData.data, params.brightness, params.contrast);
    if (preset.transparency && params.whiteToTransparent) {
      applyWhiteToTransparent(imageData.data, params.whiteTolerance);
    }
    outCtx.putImageData(imageData, 0, 0);
  }

  // 5. Encode to WebP (0.85), fallback to PNG (if transparent) or JPEG
  const webpBlob = await canvasToBlob(outCanvas, "image/webp", 0.85);
  if (webpBlob && webpBlob.type === "image/webp") {
    return { blob: webpBlob, width: outW, height: outH, mimeType: "image/webp", ext: "webp" };
  }

  const fallbackMime = preset.transparency ? "image/png" : "image/jpeg";
  const fallbackExt = preset.transparency ? "png" : "jpg";
  const fallbackBlob = await canvasToBlob(outCanvas, fallbackMime, preset.transparency ? undefined : 0.85);
  if (!fallbackBlob) throw new Error("Не удалось сохранить изображение");
  return { blob: fallbackBlob, width: outW, height: outH, mimeType: fallbackMime, ext: fallbackExt };
}