import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getStaff } from "@/lib/auth";

const TABLES: Record<string, { table: string; select: string; filter?: [string, string] }> = {
  integrantes: { table: "membership_requests", select: "protocol,full_name,city,state,region,education,education_other,institution,phone,instagram,consent_image,consent_map,decided_at,invite_status", filter: ["status", "aprovada"] },
  cadastros: { table: "membership_requests", select: "protocol,full_name,city,state,region,phone,education,education_other,institution,instagram,bio,consent_image,consent_map,status,message_to_applicant,internal_note,decided_at,invite_status,invite_sent_at,created_at" },
  oportunidades: { table: "opportunities", select: "*" },
  noticias: { table: "news", select: "*" },
  cursos: { table: "courses", select: "*" },
  fornecedores: { table: "suppliers", select: "*" },
  depoimentos: { table: "testimonials", select: "*" },
  newsletter: { table: "newsletter_subscribers", select: "email,name,active,created_at" },
  mensagens: { table: "contact_messages", select: "*" },
};

const BACKUP_TABLES = ["site_settings", "news", "news_revisions", "opportunities", "courses", "suppliers", "events", "testimonials", "whatsapp_admins", "membership_requests", "reports", "contact_messages", "privacy_requests", "newsletter_subscribers", "profiles", "audit_log"];

function csv(rows: Record<string, unknown>[]) {
  if (!rows.length) return "﻿";
  const cols = Object.keys(rows[0]);
  const esc = (v: unknown) => {
    if (v === null || v === undefined) return "";
    let s = typeof v === "object" ? JSON.stringify(v) : String(v);
    if (/^[=+\-@]/.test(s)) s = "'" + s; // evita fórmulas maliciosas no Excel
    return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return "﻿" + [cols.join(";"), ...rows.map((r) => cols.map((c) => esc(r[c])).join(";"))].join("\r\n");
}

export async function GET(_: Request, { params }: { params: Promise<{ tipo: string }> }) {
  const staff = await getStaff();
  if (!staff || staff.role !== "admin_geral") return new NextResponse("Acesso negado", { status: 403 });
  const { tipo } = await params;
  const supabase = await createClient();
  const stamp = new Date().toISOString().slice(0, 10);

  if (tipo === "backup") {
    const out: Record<string, unknown> = { gerado_em: new Date().toISOString(), versao: 1 };
    for (const t of BACKUP_TABLES) {
      const { data } = await supabase.from(t).select("*").limit(50000);
      out[t] = (data ?? []).map((r: Record<string, unknown>) => { const { token_hash: _t, ...rest } = r; void _t; return rest; });
    }
    await supabase.rpc("log_action", { p_action: "backup", p_entity: "todas", p_details: { formato: "json" } });
    return new NextResponse(JSON.stringify(out, null, 2), {
      headers: { "Content-Type": "application/json; charset=utf-8", "Content-Disposition": `attachment; filename="backup-elas-optometristas-${stamp}.json"`, "Cache-Control": "no-store" },
    });
  }

  const def = TABLES[tipo];
  if (!def) return new NextResponse("Tipo inválido", { status: 404 });
  let q = supabase.from(def.table).select(def.select);
  if (def.filter) q = q.eq(def.filter[0], def.filter[1]);
  const { data, error } = await q.limit(50000);
  if (error) return new NextResponse("Erro: " + error.message, { status: 500 });
  await supabase.rpc("log_action", { p_action: "exportacao", p_entity: def.table, p_details: { formato: "csv", tipo } });
  return new NextResponse(csv((data ?? []) as unknown as Record<string, unknown>[]), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${tipo}-${stamp}.csv"`, "Cache-Control": "no-store" },
  });
}
