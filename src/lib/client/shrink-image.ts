/**
 * Reduz a imagem no próprio aparelho antes do envio (máx. `max` px no lado maior).
 * Assim o servidor recebe arquivos pequenos e gasta pouca CPU (plano gratuito da Cloudflare).
 * PNG vira WEBP (mantém transparência); o resto vira JPEG.
 */
export async function shrinkImage(file: File, max = 1600): Promise<File> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const wantAlpha = file.type === "image/png" || file.type === "image/webp";
  const toBlob = (type: string, q: number) =>
    new Promise<Blob | null>((res) => canvas.toBlob(res, type, q));
  let blob = wantAlpha ? await toBlob("image/webp", 0.88) : null;
  if (!blob || blob.type !== "image/webp") blob = await toBlob(wantAlpha ? "image/png" : "image/jpeg", 0.85);
  if (!blob) throw new Error("falha ao converter");
  const ext = blob.type === "image/webp" ? "webp" : blob.type === "image/png" ? "png" : "jpg";
  return new File([blob], `imagem.${ext}`, { type: blob.type });
}

/** Troca o arquivo escolhido no campo pela versão reduzida. */
export async function shrinkInputFile(input: HTMLInputElement, max = 1600): Promise<File | null> {
  const file = input.files?.[0];
  if (!file) return null;
  const small = await shrinkImage(file, max);
  const dt = new DataTransfer();
  dt.items.add(small);
  input.files = dt.files;
  return small;
}
