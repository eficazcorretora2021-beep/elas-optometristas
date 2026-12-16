import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getStaff } from "@/lib/auth";
import { INSURANCE_STATUS, MODALITIES, formatAnswer, type Answers } from "@/lib/protegidas";

function csvCell(v: unknown) {
  if (v === null || v === undefined) return "";
  let s = String(v);
  if (/^[=+\-@]/.test(s)) s = "'" + s; // evita fórmulas maliciosas no Excel
  return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

const clean = (v: string | null, n: number) => (v ?? "").replace(/[%_,()*]/g, "").trim().slice(0, n);
const isDate = (v: string | null) => !!v && /^\d{4}-\d{2}-\d{2}$/.test(v);

/** Relatório das solicitações (só para a equipe autorizada pela corretora). */
export async function GET(request: NextRequest) {
  const staff = await getStaff();
  if (!staff?.corretora) return new NextResponse("Acesso negado", { status: 403 });
  const sp = request.nextUrl.searchParams;
  const supabase = await createClient();
  let q = supabase.from("insurance_requests").select("*");
  const status = sp.get("status");
  if (status && status in INSURANCE_STATUS) q = q.eq("status", status);
  const mod = sp.get("modalidade");
  if (mod && MODALITIES.some((m) => m.slug === mod)) q = q.eq("modality", mod);
  if (sp.get("estado")) q = q.eq("state", clean(sp.get("estado"), 2));
  if (clean(sp.get("cidade"), 60)) q = q.ilike("city", `%${clean(sp.get("cidade"), 60)}%`);
  if (isDate(sp.get("de"))) q = q.gte("created_at", `${sp.get("de")}T00:00:00-03:00`);
  if (isDate(sp.get("ate"))) q = q.lte("created_at", `${sp.get("ate")}T23:59:59-03:00`);
  const { data, error } = await q.order("created_at", { ascending: false }).limit(10000);
  if (error) return new NextResponse("Erro: " + error.message, { status: 500 });

  const header = ["Protocolo", "Recebida em", "Modalidade", "Status", "Nome", "WhatsApp", "E-mail", "CEP", "Endereço", "Cidade", "UF", "Região", "Melhor horário", "Seguradora consultada", "Valor da proposta", "Data de retorno", "Observações comerciais", "Respostas"];
  const lines = [header.join(";")];
  for (const r of data ?? []) {
    const m = MODALITIES.find((x) => x.slug === r.modality);
    const answers = (r.details ?? {}) as Answers;
    const resp = m ? m.questions.map((qq) => { const v = formatAnswer(qq, answers[qq.name]); return v ? `${qq.label}: ${v}` : ""; }).filter(Boolean).join(" | ") : "";
    lines.push([
      r.protocol, new Date(r.created_at).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" }), m?.title ?? r.modality, INSURANCE_STATUS[r.status] ?? r.status,
      r.full_name, r.phone, r.email, r.cep, [r.street, r.number, r.complement, r.district].filter(Boolean).join(", "), r.city, r.state, r.region, r.contact_time,
      r.insurer_consulted, r.proposal_value != null ? Number(r.proposal_value).toLocaleString("pt-BR", { minimumFractionDigits: 2 }) : "", r.return_date, r.commercial_notes, resp,
    ].map(csvCell).join(";"));
  }
  await supabase.rpc("log_action", { p_action: "exportacao", p_entity: "insurance_requests", p_details: { formato: "csv", linhas: (data ?? []).length } });
  const stamp = new Date().toISOString().slice(0, 10);
  return new NextResponse("﻿" + lines.join("\r\n"), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="elas-protegidas-${stamp}.csv"`, "Cache-Control": "no-store" },
  });
}
