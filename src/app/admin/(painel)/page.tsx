import Link from "next/link";
import { requireStaff, can } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { EDUCATION, STATES } from "@/lib/constants";

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const { erro } = await searchParams;
  const staff = await requireStaff();
  const supabase = await createClient();
  const count = async (table: string, filter?: (q: any) => any) => { // eslint-disable-line @typescript-eslint/no-explicit-any
    let q = supabase.from(table).select("*", { count: "exact", head: true });
    if (filter) q = filter(q);
    const { count: c } = await q;
    return c ?? 0;
  };
  const pendingQuotes = staff.corretora ? await count("insurance_requests", (q) => q.eq("status", "pendente")) : 0;
  const cards: { label: string; value: number; href: string; show: boolean; alert?: boolean }[] = [
    { label: "Cotações de seguro pendentes", value: pendingQuotes, href: "/admin/corretora?status=pendente", show: staff.corretora, alert: true },
    { label: "Cadastros aguardando análise", value: can(staff, "moderadora") ? await count("membership_requests", (q) => q.eq("status", "aguardando")) : 0, href: "/admin/cadastros?status=aguardando", show: can(staff, "moderadora"), alert: true },
    { label: "Integrantes aprovadas", value: can(staff, "moderadora") ? await count("membership_requests", (q) => q.eq("status", "aprovada")) : 0, href: "/admin/cadastros?status=aprovada", show: can(staff, "moderadora") },
    { label: "Vagas aguardando aprovação", value: can(staff, "oportunidades") ? await count("opportunities", (q) => q.eq("status", "aguardando")) : 0, href: "/admin/conteudo/oportunidades?status=aguardando", show: can(staff, "oportunidades"), alert: true },
    { label: "Vagas publicadas", value: can(staff, "oportunidades") ? await count("opportunities", (q) => q.eq("status", "publicada")) : 0, href: "/admin/conteudo/oportunidades?status=publicada", show: can(staff, "oportunidades") },
    { label: "Depoimentos aguardando", value: can(staff, "moderadora") ? await count("testimonials", (q) => q.eq("status", "aguardando")) : 0, href: "/admin/depoimentos", show: can(staff, "moderadora"), alert: true },
    { label: "Relatos novos", value: can(staff, "moderadora") ? await count("reports", (q) => q.eq("status", "recebido")) : 0, href: "/admin/denuncias", show: can(staff, "moderadora"), alert: true },
    { label: "Mensagens novas", value: can(staff, "moderadora") ? await count("contact_messages", (q) => q.eq("status", "novo")) : 0, href: "/admin/mensagens", show: can(staff, "moderadora"), alert: true },
    { label: "Notícias publicadas", value: can(staff, "noticias", "moderadora") ? await count("news", (q) => q.eq("status", "publicado")) : 0, href: "/admin/conteudo/noticias", show: can(staff, "noticias", "moderadora") },
    { label: "Solicitações LGPD abertas", value: can(staff) ? await count("privacy_requests", (q) => q.in("status", ["recebida", "em_atendimento"])) : 0, href: "/admin/privacidade", show: can(staff), alert: true },
    { label: "Inscritas na newsletter", value: can(staff) ? await count("newsletter_subscribers", (q) => q.eq("active", true)) : 0, href: "/admin/exportar", show: can(staff) },
  ];

  let byState: [string, number][] = [];
  let byEducation: [string, number][] = [];
  if (can(staff, "moderadora")) {
    const { data } = await supabase.from("membership_requests").select("state,education").eq("status", "aprovada").limit(10000);
    const st: Record<string, number> = {};
    const ed: Record<string, number> = {};
    for (const r of data ?? []) { st[r.state] = (st[r.state] ?? 0) + 1; ed[r.education] = (ed[r.education] ?? 0) + 1; }
    byState = Object.entries(st).sort((a, b) => b[1] - a[1]);
    byEducation = Object.entries(ed).sort((a, b) => b[1] - a[1]);
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold text-navy-900">Olá, {staff.full_name?.split(" ")[0] || "bem-vinda"}!</h1>
        <p className="text-slate-600">Resumo da plataforma ELAS OPTOMETRISTAS.</p>
      </div>
      {erro === "permissao" && <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">Sua função não tem acesso à página solicitada.</div>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {cards.filter((c) => c.show).map((c) => (
          <Link key={c.label} href={c.href} className={`card p-5 transition hover:-translate-y-0.5 ${c.alert && c.value > 0 ? "ring-2 ring-gold-400" : ""}`}>
            <p className="font-display text-4xl text-navy-900">{c.value}</p>
            <p className="text-sm text-slate-600">{c.label}</p>
          </Link>
        ))}
      </div>
      {can(staff, "moderadora") && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="card p-5">
            <h2 className="mb-3 text-xl font-semibold text-navy-900">Integrantes por estado</h2>
            {byState.length ? (
              <ul className="space-y-1.5 text-sm">
                {byState.map(([uf, n]) => (
                  <li key={uf} className="grid grid-cols-[150px_1fr_40px] items-center gap-2">
                    <span>{STATES.find((s) => s.uf === uf)?.name ?? uf}</span>
                    <span className="h-2 rounded-full bg-gold-400" style={{ width: `${(n / byState[0][1]) * 100}%` }} />
                    <span className="text-right font-semibold">{n}</span>
                  </li>
                ))}
              </ul>
            ) : <p className="text-sm text-slate-500">Nenhuma integrante aprovada ainda.</p>}
          </div>
          <div className="card p-5">
            <h2 className="mb-3 text-xl font-semibold text-navy-900">Integrantes por formação</h2>
            {byEducation.length ? (
              <ul className="space-y-1.5 text-sm">
                {byEducation.map(([k, n]) => (
                  <li key={k} className="flex justify-between border-b border-cream-200 py-1"><span>{EDUCATION[k] ?? k}</span><span className="font-semibold">{n}</span></li>
                ))}
              </ul>
            ) : <p className="text-sm text-slate-500">Sem dados ainda.</p>}
          </div>
        </div>
      )}
    </div>
  );
}
