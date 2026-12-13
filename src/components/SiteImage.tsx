"use client";
/* eslint-disable @next/next/no-img-element */
import { createContext, useContext, type ComponentProps, type ReactNode } from "react";
import { resolveImage, type ImageOverrides } from "@/lib/site-images";

const Ctx = createContext<ImageOverrides>({});

export function ImageOverridesProvider({ value, children }: { value: ImageOverrides; children: ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** <img> que respeita as imagens trocadas pela administradora no painel. */
export function SiteImg({ src, alt = "", ...rest }: Omit<ComponentProps<"img">, "src"> & { src?: string | null }) {
  const overrides = useContext(Ctx);
  const url = resolveImage(src, overrides);
  if (!url) return null;
  return <img src={url} alt={alt} {...rest} />;
}
