import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { Container, NotConfigured, PageHero } from "@/components/ui/misc";
import { BrazilTileMap, type MapRow } from "@/components/BrazilTileMap";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Mapa nacional", description: "Distribuição das integrantes da rede pelo Brasil.", alternates: { canonical: "/mapa" } };

export default async function MapaPage() {
  let rows: MapRow[] = [];
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const { data } = await supabase.rpc("public_member_map");
    rows = (data ?? []) as MapRow[];
  }
  return (
    <>
      <PageHero eyebrow="Presença nacional" title="Mapa da rede" description="Onde estão as mulheres da ELAS OPTOMETRISTAS." image="/imagens/temas/mapa.svg" />
      <Container className="py-10">
        {!isSupabaseConfigured && <NotConfigured />}
        <BrazilTileMap rows={rows} />
      </Container>
    </>
  );
}
