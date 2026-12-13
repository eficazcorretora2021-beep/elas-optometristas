import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createPublicClient } from "@/lib/supabase/public";
import { isSupabaseConfigured } from "@/lib/env";
import { Container } from "@/components/ui/misc";
import { TestimonialCard, type Testimonial } from "@/components/cards";

export const revalidate = 300;
export async function generateStaticParams() {
  return [];
}

async function get(id: string) {
  if (!isSupabaseConfigured || !/^[0-9a-f-]{36}$/.test(id)) return null;
  const supabase = createPublicClient()!;
  const { data } = await supabase.from("public_testimonials").select("*").eq("id", id).maybeSingle();
  return data as Testimonial | null;
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const t = await get((await params).id);
  return t ? { title: `${t.title} – ${t.name}` } : { title: "História não encontrada" };
}

export default async function HistoriaPage({ params }: { params: Promise<{ id: string }> }) {
  const t = await get((await params).id);
  if (!t) notFound();
  return (
    <Container className="max-w-2xl py-12">
      <Link href="/historias" className="btn-ghost btn-sm mb-4">← Todas as histórias</Link>
      <TestimonialCard t={t} full />
    </Container>
  );
}
