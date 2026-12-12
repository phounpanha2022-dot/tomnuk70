"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { decodeQr } from "@/lib/qr-decode.ts";
import { checkPath, parseScan } from "@/lib/scan.ts";

const SCAN_INTERVAL_MS = 300;

/** Icons from Lucide (ISC licence). */
const UploadIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M12 3v12" /><path d="m17 8-5-5-5 5" /><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
  </svg>
);
const CameraIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" /><circle cx="12" cy="13" r="3" />
  </svg>
);

/** Scan a product QR from a photo or the live camera, then open its check. Images never leave the device. */
export function Scanner() {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  /** Opens the check if the payload is one of ours; true if it was. */
  function openIfOurs(payload: string | null) {
    const target = payload === null ? null : parseScan(payload);
    if (target) router.push(checkPath(target));
    return target !== null;
  }

  function stopCamera() {
    stream.current?.getTracks().forEach((track) => track.stop());
    stream.current = null;
    dialog.current?.close();
  }
  useEffect(() => stopCamera, []);

  async function onPhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setMessage("Reading photo…");
    try {
      const found = openIfOurs(decodeQr(await createImageBitmap(file)));
      setMessage(found ? null : "No Tomnuk70 product code found in this photo. Try a closer, sharper shot.");
    } catch {
      setMessage("Couldn't open this photo. Try a JPG or PNG, or use the camera.");
    }
  }

  async function openCamera() {
    setMessage(null);
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
    } catch {
      return setMessage("Camera not available. Allow camera access, or use Upload photo.");
    }
    dialog.current?.showModal();
    const el = video.current!;
    el.srcObject = stream.current;
    await el.play();
    const tick = () => {
      if (!stream.current) return;
      if (el.readyState >= 2 && openIfOurs(decodeQr(el))) return stopCamera();
      setTimeout(tick, SCAN_INTERVAL_MS);
    };
    tick();
  }

  return (
    <section className="scanner">
      <div className="scan-actions">
        <input id="photo-input" type="file" accept="image/*,.heic,.heif" className="sr-only" onChange={onPhoto} />
        <label htmlFor="photo-input" className="action-button action-button--primary"><UploadIcon />Upload photo</label>
        <button type="button" aria-haspopup="dialog" className="action-button action-button--secondary" onClick={openCamera}>
          <CameraIcon />Use camera
        </button>
      </div>
      {message && <p className="muted scan-message" role="status">{message}</p>}
      <dialog ref={dialog} className="camera" onCancel={stopCamera} aria-label="Scan a product QR code">
        <video ref={video} playsInline muted />
        <p>Point at the QR code on the pack.</p>
        <button type="button" className="action-button action-button--secondary" onClick={stopCamera}>Cancel</button>
      </dialog>
    </section>
  );
}
