// Browser-only QR decoding with jsQR, so every browser (including iPhone Safari and Firefox) behaves the same.
import jsQR from "jsqr";

const MAX_SIDE = 1024;
let canvas: HTMLCanvasElement | undefined;

/** The QR payload in a photo or the current video frame, or null. Pixels stay on the device. */
export function decodeQr(source: ImageBitmap | HTMLVideoElement): string | null {
  const width = source instanceof HTMLVideoElement ? source.videoWidth : source.width;
  const height = source instanceof HTMLVideoElement ? source.videoHeight : source.height;
  if (!width || !height) return null;
  const scale = Math.min(1, MAX_SIDE / Math.max(width, height));
  canvas ??= document.createElement("canvas");
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
  return jsQR(data, canvas.width, canvas.height)?.data ?? null;
}
