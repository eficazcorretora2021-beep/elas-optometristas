"use client";
import { useRef, useState } from "react";

/**
 * Foto pela câmera do celular ou pela galeria, com pré-visualização.
 * A imagem é reduzida no aparelho (máx. 1200 px, JPEG) antes do envio.
 */
export function PhotoInput({ name = "photo", label = "Fotografia (opcional)" }: { name?: string; label?: string }) {
  const fieldRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handle(file: File | undefined) {
    setError(null);
    if (!file) return;
    if (!file.type.startsWith("image/")) return setError("Escolha um arquivo de imagem.");
    if (file.size > 15 * 1024 * 1024) return setError("Imagem muito grande (máx. 15 MB antes da redução).");
    setBusy(true);
    try {
      const bitmap = await createImageBitmap(file);
      const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(bitmap.width * scale);
      canvas.height = Math.round(bitmap.height * scale);
      canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const blob: Blob = await new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error("falha"))), "image/jpeg", 0.85));
      const out = new File([blob], "foto.jpg", { type: "image/jpeg" });
      const dt = new DataTransfer();
      dt.items.add(out);
      if (fieldRef.current) fieldRef.current.files = dt.files;
      setPreview((old) => {
        if (old) URL.revokeObjectURL(old);
        return URL.createObjectURL(out);
      });
    } catch {
      setError("Não foi possível ler esta imagem. Tente outra.");
    } finally {
      setBusy(false);
    }
  }

  function clear() {
    if (fieldRef.current) fieldRef.current.value = "";
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
  }

  return (
    <div>
      <p className="field-label">{label}</p>
      <input ref={fieldRef} type="file" name={name} accept="image/jpeg" className="hidden" tabIndex={-1} aria-hidden="true" />
      <input ref={cameraRef} type="file" accept="image/*" capture="user" className="hidden" onChange={(e) => handle(e.target.files?.[0])} />
      <input ref={galleryRef} type="file" accept="image/*" className="hidden" onChange={(e) => handle(e.target.files?.[0])} />
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border border-dashed border-gold-400 bg-cream-100">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="Pré-visualização da foto" className="h-full w-full object-cover" />
          ) : (
            <svg viewBox="0 0 24 24" className="h-8 w-8 text-gold-500" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="9" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></svg>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-outline btn-sm" onClick={() => cameraRef.current?.click()} disabled={busy}>Tirar foto</button>
            <button type="button" className="btn-outline btn-sm" onClick={() => galleryRef.current?.click()} disabled={busy}>Escolher da galeria</button>
            {preview && <button type="button" className="btn-ghost btn-sm" onClick={clear}>Remover</button>}
          </div>
          <p className="field-hint">{busy ? "Preparando imagem..." : "JPG, PNG ou WEBP. A foto é reduzida antes do envio."}</p>
          {error && <p className="text-xs text-red-700">{error}</p>}
        </div>
      </div>
    </div>
  );
}
