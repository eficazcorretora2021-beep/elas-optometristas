"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const MAX_SECONDS = 5 * 60;

function pickMime() {
  if (typeof MediaRecorder === "undefined") return "";
  for (const t of ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"]) {
    if (MediaRecorder.isTypeSupported(t)) return t;
  }
  return "";
}

/**
 * Campo "Sua história": a pessoa escreve ou fala (grava na hora ou envia um áudio, como os do WhatsApp).
 * O áudio vira texto revisado, que aparece no campo para ela conferir e ajustar antes de enviar.
 */
export function StoryField({ error }: { error?: string }) {
  const [mode, setMode] = useState<"escrever" | "audio">("escrever");
  const [text, setText] = useState("");
  const [status, setStatus] = useState<{ kind: "info" | "erro" | "ok"; msg: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const recRef = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const areaRef = useRef<HTMLTextAreaElement>(null);
  // Gravar só aparece quando o navegador permite (no servidor, considera que não).
  const canRecord = useSyncExternalStore(
    () => () => {},
    () => !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== "undefined",
    () => false,
  );

  useEffect(() => () => {
    if (timer.current) clearInterval(timer.current);
    recRef.current?.stream.getTracks().forEach((t) => t.stop());
  }, []);

  async function transcribe(blob: Blob) {
    if (blob.size > 6 * 1024 * 1024) {
      setStatus({ kind: "erro", msg: "Áudio muito longo. Envie um áudio de até 5 minutos." });
      return;
    }
    setBusy(true);
    setStatus({ kind: "info", msg: "Transformando o áudio em texto e revisando… isso pode levar até 1 minuto." });
    try {
      const res = await fetch("/api/transcrever", {
        method: "POST",
        headers: { "content-type": blob.type || "application/octet-stream" },
        body: blob,
      });
      const data = (await res.json().catch(() => ({}))) as { text?: string; error?: string; revised?: boolean };
      if (!res.ok || !data.text) {
        setStatus({ kind: "erro", msg: data.error ?? "Não foi possível transcrever agora. Tente de novo ou escreva a história." });
        return;
      }
      setText((old) => (old.trim() ? old.trim() + "\n\n" + data.text : data.text!).slice(0, 6000));
      setMode("escrever");
      setStatus({
        kind: "ok",
        msg: data.revised
          ? "Pronto! O texto revisado está no campo abaixo. Leia, corrija o que precisar e depois envie."
          : "Pronto! O texto está no campo abaixo. Leia e corrija o que precisar antes de enviar.",
      });
      setTimeout(() => areaRef.current?.focus(), 50);
    } catch {
      setStatus({ kind: "erro", msg: "Sem conexão no momento. Tente de novo." });
    } finally {
      setBusy(false);
    }
  }

  async function startRecording() {
    setStatus(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = pickMime();
      const rec = new MediaRecorder(stream, { ...(mime ? { mimeType: mime } : {}), audioBitsPerSecond: 32000 });
      chunks.current = [];
      rec.ondataavailable = (e) => e.data.size && chunks.current.push(e.data);
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        if (timer.current) clearInterval(timer.current);
        setRecording(false);
        const blob = new Blob(chunks.current, { type: (rec.mimeType || mime || "audio/webm").split(";")[0] });
        if (blob.size) transcribe(blob);
      };
      recRef.current = rec;
      rec.start(1000);
      setRecording(true);
      setSeconds(0);
      timer.current = setInterval(() => {
        setSeconds((s) => {
          if (s + 1 >= MAX_SECONDS && recRef.current?.state === "recording") recRef.current.stop();
          return s + 1;
        });
      }, 1000);
    } catch {
      setStatus({ kind: "erro", msg: "Não conseguimos usar o microfone. Permita o acesso ao microfone no navegador ou envie um arquivo de áudio." });
    }
  }

  const mmss = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

  return (
    <div className="space-y-3 sm:col-span-2">
      <div>
        <p className="field-label">Sua história <span className="text-gold-600">*</span></p>
        <div className="inline-flex rounded-full border border-cream-200 bg-cream-100 p-1 text-sm" role="tablist">
          {(["escrever", "audio"] as const).map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={mode === m}
              onClick={() => setMode(m)}
              className={`rounded-full px-4 py-1.5 font-semibold transition ${mode === m ? "bg-navy-900 text-cream-50" : "text-navy-800 hover:bg-cream-200"}`}
            >
              {m === "escrever" ? "Escrever" : "Contar por áudio"}
            </button>
          ))}
        </div>
      </div>

      {mode === "audio" && (
        <div className="space-y-3 rounded-xl border border-gold-300 bg-gold-100/50 p-4 text-sm">
          <p className="text-slate-700">
            Conte sua história falando. Nós transformamos o áudio em texto já revisado (pontuação e correções), e ele aparece no campo
            abaixo para você conferir antes de enviar. Até 5 minutos. O áudio não fica guardado.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {canRecord && !recording && (
              <button type="button" onClick={startRecording} disabled={busy} className="btn-navy btn-sm">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-red-500" /> Gravar agora
              </button>
            )}
            {recording && (
              <button type="button" onClick={() => recRef.current?.stop()} className="btn-danger btn-sm">
                ■ Parar e transcrever ({mmss})
              </button>
            )}
            <label className={`btn-outline btn-sm cursor-pointer ${busy || recording ? "pointer-events-none opacity-60" : ""}`}>
              Enviar arquivo de áudio
              <input
                type="file"
                accept="audio/*,.ogg,.opus,.m4a,.mp3,.wav,.aac"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (file) transcribe(file);
                }}
              />
            </label>
          </div>
          {recording && <p className="text-xs text-red-700">Gravando… fale perto do microfone. A gravação para sozinha em 5 minutos.</p>}
        </div>
      )}

      {status && (
        <p
          role="status"
          className={`rounded-lg px-4 py-3 text-sm ${
            status.kind === "erro" ? "border border-red-200 bg-red-50 text-red-800" : status.kind === "ok" ? "border border-emerald-200 bg-emerald-50 text-emerald-800" : "border border-cream-200 bg-white text-slate-700"
          }`}
        >
          {busy && <span className="mr-2 inline-block h-3 w-3 animate-spin rounded-full border-2 border-navy-800 border-t-transparent align-[-2px]" />}
          {status.msg}
        </p>
      )}

      <textarea
        ref={areaRef}
        id="story"
        name="story"
        required
        rows={mode === "audio" ? 5 : 8}
        maxLength={6000}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={mode === "audio" ? "O texto do seu áudio aparece aqui." : "Escreva aqui a sua história."}
        className="field-input"
        aria-invalid={!!error}
        aria-label="Sua história"
      />
      {error && <p className="mt-1 text-xs text-red-700">{error}</p>}
    </div>
  );
}
