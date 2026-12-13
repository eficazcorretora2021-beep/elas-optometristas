import { isBuildPhase } from "@/lib/env";
import type { Metadata } from "next";
import { createPublicClient } from "@/lib/supabase/public";
import { isSupabaseConfigured } from "@/lib/env";
import { Container, NotConfigured, PageHero } from "@/components/ui/misc";
import { BrazilTileMap, type MapRow } from "@/components/BrazilTileMap";

export const revalidate = 300;
export const metadata: Metadata = { title: "Mapa nacional", description: "Distribuição das integrantes da rede pelo Brasil.", alternates: { canonical: "/mapa" } };

export default async function MapaPage() {
  let rows: MapRow[] = [];
  if (isSupabaseConfigured) {
    const supabase = createPublicClient()!;
    const { data, error } = await supabase.rpc("public_member_map");
    if (error && !isBuildPhase()) throw new Error(error.message); // mantém a última versão boa no cache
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
