/* eslint-disable @next/next/no-img-element */
import { requireStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { MODERATION_STATUS } from "@/lib/constants";
import { formatDateTime, formatPhone } from "@/lib/format";
import { moderateTestimonial } from "@/app/admin/actions";

export default async function Depoimentos({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireStaff("moderadora");
  const { status = "aguardando" } = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase.from("testimonials").select("*").eq("status", status in MODERATION_STATUS ? status : "aguardando").order("created_at", { ascending: false }).limit(100);
  const rows = await Promise.all(
    (data ?? []).map(async (t) => ({
      ...t,
      preview: t.photo_url ?? (t.photo_path ? (await supabase.storage.from("submissions").createSignedUrl(t.photo_path, 600)).data?.signedUrl : null),
    })),
  );
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold text-navy-900">Depoimentos</h1>
      <nav className="flex gap-2">
        {Object.entries(MODERATION_STATUS).map(([k, v]) => <a key={k} href={`?status=${k}`} className={`btn-sm ${status === k ? "btn-navy" : "btn-outline"}`}>{v}</a>)}
      </nav>
      <div className="grid gap-5 xl:grid-cols-2">
        {rows.map((t) => (
          <article key={t.id} className="card space-y-3 p-5">
            <div className="flex items-center gap-3">
              <div className="h-14 w-14 overflow-hidden rounded-full bg-cream-200">{t.preview && <img src={t.preview} alt="" className="h-full w-full object-cover" />}</div>
              <div>
                <p className="font-semibold text-navy-900">{t.name}</p>
                <p className="text-xs text-slate-500">{[t.city, t.state, t.education, t.experience].filter(Boolean).join(" · ")} · {formatDateTime(t.created_at)}</p>
              </div>
            </div>
            <h2 className="text-lg font-semibold">{t.title}</h2>
            <p className="whitespace-pre-line text-sm text-slate-700">{t.story}</p>
            {t.learnings && <p className="text-sm"><strong>Aprendizados:</strong> {t.learnings}</p>}
            {t.message && <p className="text-sm italic">“{t.message}”</p>}
            <p className="text-xs text-slate-500">
              Publicação autorizada ✓ · Foto {t.consent_image ? "autorizada ✓" : "não autorizada"} · Telefone {t.phone ? `${formatPhone(t.phone)} (${t.phone_public ? "público" : "privado"})` : "não informado"}
            </p>
            <div className="flex flex-wrap gap-2">
              {[["aprovado", "Aprovar e publicar", "btn-gold"], ["recusado", "Recusar", "btn-outline"], ["aguardando", "Voltar para fila", "btn-ghost"], ["excluir", "Excluir", "btn-danger"]]
                .filter(([v]) => v !== t.status)
                .map(([v, l, c]) => (
                  <form key={v} action={moderateTestimonial}>
                    <input type="hidden" name="id" value={t.id} />
                    <input type="hidden" name="decision" value={v} />
                    <button className={`${c} btn-sm`}>{l}</button>
                  </form>
                ))}
            </div>
          </article>
        ))}
        {!rows.length && <p className="text-slate-500">Nenhum depoimento nesta situação.</p>}
      </div>
    </div>
  );
}
