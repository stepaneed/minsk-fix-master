import { describe, test } from "node:test";
import assert from "node:assert/strict";
import {
  applyBrightnessContrast,
  applyWhiteToTransparent,
  estimateOutputResolution,
  validateImageFile,
} from "./processor";
import {
  IMAGE_PRESETS,
  buildOverlayGradient,
  normalizeEditParams,
} from "./types";

describe("image editor rules", () => {
  test("validates allowed formats and 10 MB size limit", () => {
    const ok = new File([new Uint8Array(1024)], "photo.webp", { type: "image/webp" });
    assert.equal(validateImageFile(ok), null);

    const svg = new File(["<svg/>"], "icon.svg", { type: "image/svg+xml" });
    assert.equal(validateImageFile(svg), null);

    const badType = new File(["hello"], "doc.pdf", { type: "application/pdf" });
    assert.notEqual(validateImageFile(badType), null);

    const tooBig = new File([new Uint8Array(10 * 1024 * 1024 + 1)], "huge.jpg", { type: "image/jpeg" });
    assert.notEqual(validateImageFile(tooBig), null);
  });

  test("applies brightness and contrast pixel-by-pixel without ctx.filter", () => {
    const data = new Uint8ClampedArray([100, 100, 100, 255, 50, 50, 50, 0]);
    applyBrightnessContrast(data, 50, 20);
    assert.ok((data[0] ?? 0) > 150, "brightened opaque pixel should increase");
    assert.equal(data[3], 255);
    assert.equal(data[4], 50, "fully transparent pixel should stay untouched");
    assert.equal(data[7], 0);
  });

  test("converts near-white pixels to transparent based on tolerance", () => {
    const data = new Uint8ClampedArray([255, 255, 255, 255, 20, 40, 80, 255]);
    applyWhiteToTransparent(data, 20);
    assert.equal(data[3], 0, "pure white becomes transparent");
    assert.equal(data[7], 255, "dark pixel stays opaque");
  });

  test("warns when cropped resolution is below 2x block size", () => {
    const preset = IMAGE_PRESETS.promo_cover;
    const params = normalizeEditParams({ crop: { x: 0, y: 0, width: 600, height: 500 } }, preset);
    const low = estimateOutputResolution(600, 500, params, preset);
    assert.equal(low.isLowRes, true);
    assert.equal(low.recommendedWidth, 1200);
    assert.equal(low.recommendedHeight, 1050);

    const highParams = normalizeEditParams({ crop: { x: 0, y: 0, width: 1400, height: 1225 } }, preset);
    const high = estimateOutputResolution(1400, 1225, highParams, preset);
    assert.equal(high.isLowRes, false);
  });

  test("builds non-destructive CSS overlay gradient and picks up legacy brand settings", () => {
    assert.equal(buildOverlayGradient({ opacity: 0, tone: "dark", direction: "uniform" }), undefined);
    const grad = buildOverlayGradient({ opacity: 40, tone: "dark", direction: "left-to-right" });
    assert.ok(grad?.includes("linear-gradient(90deg"));

    const brandParams = normalizeEditParams(null, IMAGE_PRESETS.brand_logo, {
      logo_fit: "cover",
      logo_scale: 1.4,
    });
    assert.equal(brandParams.fit, "cover");
    assert.equal(brandParams.zoom, 1.4);
  });
});