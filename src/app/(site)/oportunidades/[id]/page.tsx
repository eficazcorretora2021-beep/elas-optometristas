import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createPublicClient } from "@/lib/supabase/public";
import { isSupabaseConfigured } from "@/lib/env";
import { Container } from "@/components/ui/misc";
import { OpportunityCard, type Opportunity } from "@/components/cards";

export const revalidate = 300;
export async function generateStaticParams() {
  return [];
}

async function get(id: string) {
  if (!isSupabaseConfigured || !/^[0-9a-f-]{36}$/.test(id)) return null;
  const supabase = createPublicClient()!;
  const { data } = await supabase.from("public_opportunities").select("*").eq("id", id).maybeSingle();
  return data as Opportunity | null;
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const o = await get((await params).id);
  return o ? { title: `${o.title} – ${o.city}/${o.state}`, description: o.description?.slice(0, 160) } : { title: "Oportunidade não encontrada" };
}

export default async function OppPage({ params }: { params: Promise<{ id: string }> }) {
  const o = await get((await params).id);
  if (!o) notFound();
  return (
    <Container className="max-w-2xl py-12">
      <Link href="/oportunidades" className="btn-ghost btn-sm mb-4">← Voltar ao mural</Link>
      <OpportunityCard o={o} full />
    </Container>
  );
}
