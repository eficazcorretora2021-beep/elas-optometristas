"use client";
import { useRef, type ReactNode } from "react";

/**
 * Imagem que abre ampliada, inteira e sem cortes, ao ser tocada (encartes de cursos e fornecedores).
 * Fecha com o botão Fechar, tocando fora da imagem ou com a tecla Esc.
 */
export function ZoomImage({ src, alt, children, className = "" }: { src: string; alt: string; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" onClick={() => ref.current?.showModal()} className={`group relative block w-full cursor-zoom-in ${className}`} aria-label={`Ampliar imagem: ${alt}`}>
        {children}
        <span className="pointer-events-none absolute bottom-2 right-2 rounded-full bg-navy-900/80 px-3 py-1 text-xs font-medium text-cream-50">Toque para ampliar</span>
      </button>
      <dialog
        ref={ref}
        onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
        className="m-auto max-h-none max-w-none bg-transparent p-0 backdrop:bg-black/85"
      >
        <div className="flex h-[100dvh] w-[100vw] flex-col items-center justify-center gap-3 p-3" onClick={(e) => e.target === e.currentTarget && ref.current?.close()}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={alt} className="max-h-[calc(100dvh-5rem)] max-w-full rounded-lg object-contain shadow-2xl" />
          <div className="flex gap-2">
            <a href={src} target="_blank" rel="noopener noreferrer" className="btn-outline-light btn-sm">Abrir em outra aba</a>
            <button type="button" onClick={() => ref.current?.close()} className="btn-gold btn-sm">Fechar</button>
          </div>
        </div>
      </dialog>
    </>
  );
}
