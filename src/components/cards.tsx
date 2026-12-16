import Link from "next/link";
import { SiteImg } from "@/components/SiteImage";
import { ZoomImage } from "@/components/ZoomImage";
import { Badge } from "@/components/ui/misc";
import { COURSE_KINDS, JOB_TYPES, MODALITIES, ORIGINS, SERVICE_TYPES, SUPPLIER_CATEGORIES } from "@/lib/constants";
import { formatDate, formatPhone, instagramUrl, safeUrl, waLink } from "@/lib/format";

/* eslint-disable @next/next/no-img-element */

export type News = {
  id: string; slug: string; title: string; summary: string | null; image_url: string | null; image_alt: string | null;
  category: string | null; source_name: string | null; source_url: string | null; published_date: string | null;
  cta_label: string | null; cta_url: string | null; area: string | null; updated_at?: string;
};

export function NewsCard({ n, compact = false }: { n: News; compact?: boolean }) {
  return (
    <article className="card group flex h-full flex-col overflow-hidden">
      {!compact && (
        <Link href={`/noticias/${n.slug}`} className="block aspect-[16/9] overflow-hidden bg-navy-900">
          <SiteImg src={n.image_url || "/imagens/temas/noticias.svg"} alt={n.image_alt ?? ""} className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" loading="lazy" />
        </Link>
      )}
      <div className="flex flex-1 flex-col gap-2 p-5">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          {n.category && <Badge>{n.category}</Badge>}
          {n.published_date && <time dateTime={n.published_date}>{formatDate(n.published_date)}</time>}
        </div>
        <h3 className="text-xl font-semibold leading-snug text-navy-900">
          <Link href={`/noticias/${n.slug}`} className="hover:text-gold-700">{n.title}</Link>
        </h3>
        {n.summary && <p className="line-clamp-3 text-sm text-slate-600">{n.summary}</p>}
        {n.source_name && <p className="mt-auto pt-2 text-xs text-slate-500">Fonte: {n.source_name}</p>}
      </div>
    </article>
  );
}

export type Opportunity = {
  id: string; title: string; job_type: string; service_type: string | null; city: string; state: string; region: string | null;
  address_ref: string | null; contractor_name: string | null; phone: string | null; whatsapp: string | null;
  date_start: string | null; date_end: string | null; schedule: string | null; pay: string | null; description: string | null;
  origin: string; notes: string | null; urgent: boolean; status: string; expires_on: string; direct_source: boolean; created_at: string;
};

export function OpportunityCard({ o, full = false }: { o: Opportunity; full?: boolean }) {
  const filled = o.status === "preenchida";
  return (
    <article className={`card flex h-full flex-col gap-3 p-5 ${filled ? "opacity-70" : ""}`}>
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="navy">{JOB_TYPES[o.job_type] ?? o.job_type}</Badge>
        {o.urgent && !filled && <Badge tone="red">Urgente</Badge>}
        {filled && <Badge tone="gray">Preenchida</Badge>}
        {o.direct_source ? (
          <Badge tone="green">Direto do contratante</Badge>
        ) : (
          <Badge tone="amber">Compartilhada · {ORIGINS[o.origin] ?? "terceiros"}</Badge>
        )}
      </div>
      <h3 className="text-lg font-semibold leading-snug text-navy-900">
        {full ? o.title : <Link href={`/oportunidades/${o.id}`} className="hover:text-gold-700">{o.title}</Link>}
      </h3>
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm text-slate-600">
        <dt className="text-slate-400">Local</dt><dd>{o.city} – {o.state}{o.region ? ` · ${o.region}` : ""}</dd>
        {(o.date_start || o.date_end) && (<><dt className="text-slate-400">Data</dt><dd>{formatDate(o.date_start)}{o.date_end && o.date_end !== o.date_start ? ` a ${formatDate(o.date_end)}` : ""}</dd></>)}
        {o.schedule && (<><dt className="text-slate-400">Horário</dt><dd>{o.schedule}</dd></>)}
        {o.pay && (<><dt className="text-slate-400">Valor</dt><dd className="font-semibold text-navy-800">{o.pay}</dd></>)}
        {o.service_type && (<><dt className="text-slate-400">Atendimento</dt><dd>{SERVICE_TYPES[o.service_type]}</dd></>)}
        {full && o.contractor_name && (<><dt className="text-slate-400">Contratante</dt><dd>{o.contractor_name}</dd></>)}
        {full && o.address_ref && (<><dt className="text-slate-400">Referência</dt><dd>{o.address_ref}</dd></>)}
      </dl>
      {full && o.description && <p className="whitespace-pre-line text-sm text-slate-700">{o.description}</p>}
      {full && o.notes && <p className="whitespace-pre-line rounded-lg bg-cream-100 p-3 text-sm text-slate-700">{o.notes}</p>}
      <div className="mt-auto flex flex-wrap items-center gap-2 pt-2">
        {!filled && o.whatsapp && (
          <a className="btn-gold btn-sm" target="_blank" rel="noopener noreferrer" href={waLink(o.whatsapp, `Olá! Vi a oportunidade "${o.title}" na ELAS OPTOMETRISTAS.`)}>
            Chamar no WhatsApp
          </a>
        )}
        {!filled && o.phone && <a className="btn-outline btn-sm" href={`tel:+${o.phone}`}>{formatPhone(o.phone)}</a>}
        {!full && <Link href={`/oportunidades/${o.id}`} className="btn-ghost btn-sm">Detalhes</Link>}
        {!o.whatsapp && !o.phone && full && <p className="text-xs text-slate-500">Contato não autorizado para divulgação. Fale com a equipe pela página de contato.</p>}
      </div>
      <p className="text-[11px] text-slate-400">Válida até {formatDate(o.expires_on)}</p>
    </article>
  );
}

export type Course = {
  id: string; name: string; institution: string | null; description: string | null; kind: string; modality: string;
  city: string | null; state: string | null; start_date: string | null; end_date: string | null; price: string | null;
  phone: string | null; whatsapp: string | null; instagram: string | null; website: string | null; signup_url: string | null; image_url: string | null;
};

export function CourseCard({ c }: { c: Course }) {
  const signup = safeUrl(c.signup_url);
  const site = safeUrl(c.website);
  return (
    <article className="card flex h-full flex-col overflow-hidden">
      {c.image_url ? (
        // Encarte do curso: aparece inteiro no card e abre ampliado ao tocar.
        <ZoomImage src={c.image_url} alt={`Encarte: ${c.name}`} className="bg-cream-100">
          <img src={c.image_url} alt={`Encarte: ${c.name}`} className="mx-auto max-h-[28rem] w-full object-contain" loading="lazy" />
        </ZoomImage>
      ) : (
        <div className="aspect-[16/9] bg-navy-900">
          <SiteImg src="/imagens/temas/cursos.svg" alt="" className="h-full w-full object-cover" loading="lazy" />
        </div>
      )}
      <div className="flex flex-1 flex-col gap-2 p-5">
        <div className="flex flex-wrap gap-2">
          <Badge>{COURSE_KINDS[c.kind] ?? c.kind}</Badge>
          <Badge tone="navy">{MODALITIES[c.modality] ?? c.modality}</Badge>
        </div>
        <h3 className="text-lg font-semibold text-navy-900">{c.name}</h3>
        {c.institution && <p className="text-sm text-gold-700">{c.institution}</p>}
        {c.description && <p className="line-clamp-4 text-sm text-slate-600">{c.description}</p>}
        <p className="text-sm text-slate-500">
          {[c.start_date && formatDate(c.start_date), c.city && `${c.city}${c.state ? " – " + c.state : ""}`, c.price].filter(Boolean).join(" · ")}
        </p>
        <div className="mt-auto flex flex-wrap gap-2 pt-2">
          {signup && <a href={signup} target="_blank" rel="noopener noreferrer" className="btn-gold btn-sm">Inscrever-se</a>}
          {site && <a href={site} target="_blank" rel="noopener noreferrer" className="btn-outline btn-sm">Site</a>}
          {c.whatsapp && <a href={waLink(c.whatsapp)} target="_blank" rel="noopener noreferrer" className="btn-ghost btn-sm">WhatsApp</a>}
          {c.instagram && <a href={instagramUrl(c.instagram)!} target="_blank" rel="noopener noreferrer" className="btn-ghost btn-sm">Instagram</a>}
        </div>
      </div>
    </article>
  );
}

export type Supplier = {
  id: string; name: string; category: string; logo_url: string | null; description: string | null; products: string | null;
  city: string | null; state: string | null; phone: string | null; whatsapp: string | null; instagram: string | null;
  website: string | null; quote_url: string | null; images: string[]; sponsored: boolean;
};

export function SupplierCard({ s }: { s: Supplier }) {
  const site = safeUrl(s.website);
  const quote = safeUrl(s.quote_url);
  return (
    <article className={`card flex h-full flex-col overflow-hidden ${s.sponsored ? "ring-1 ring-gold-400" : ""}`}>
      {s.logo_url && (
        // Logomarca ou encarte em destaque; ao tocar, abre a imagem inteira.
        <ZoomImage src={s.logo_url} alt={`Imagem de ${s.name}`} className="bg-cream-100">
          <img src={s.logo_url} alt={`Imagem de ${s.name}`} className="mx-auto max-h-[28rem] w-full object-contain" loading="lazy" />
        </ZoomImage>
      )}
      <div className="flex flex-1 flex-col gap-3 p-5">
      <div className="flex items-center gap-3">
        {!s.logo_url && (
          <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-cream-100">
            <SiteImg src="/imagens/temas/fornecedores.svg" alt="" className="h-full w-full object-contain" loading="lazy" />
          </div>
        )}
        <div>
          <h3 className="text-lg font-semibold leading-tight text-navy-900">{s.name}</h3>
          <p className="text-xs text-slate-500">{SUPPLIER_CATEGORIES[s.category]}{s.city ? ` · ${s.city}${s.state ? " – " + s.state : ""}` : ""}</p>
        </div>
      </div>
      {s.sponsored && <Badge>Conteúdo patrocinado</Badge>}
      {s.description && <p className="line-clamp-4 text-sm text-slate-600">{s.description}</p>}
      {s.products && <p className="text-xs text-slate-500"><span className="font-semibold">Produtos e serviços:</span> {s.products}</p>}
      {s.images?.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {s.images.slice(0, 3).map((src) => (
            <ZoomImage key={src} src={src} alt={`Imagem de ${s.name}`} className="overflow-hidden rounded-lg [&>span]:hidden">
              <img src={src} alt="" className="aspect-square w-full object-cover" loading="lazy" />
            </ZoomImage>
          ))}
        </div>
      )}
      <div className="mt-auto flex flex-wrap gap-2 pt-2">
        {quote && <a href={quote} target="_blank" rel="noopener noreferrer" className="btn-gold btn-sm">Pedir orçamento</a>}
        {s.whatsapp && <a href={waLink(s.whatsapp)} target="_blank" rel="noopener noreferrer" className="btn-outline btn-sm">WhatsApp</a>}
        {site && <a href={site} target="_blank" rel="noopener noreferrer" className="btn-ghost btn-sm">Site</a>}
        {s.instagram && <a href={instagramUrl(s.instagram)!} target="_blank" rel="noopener noreferrer" className="btn-ghost btn-sm">Instagram</a>}
        {s.phone && <a href={`tel:+${s.phone}`} className="btn-ghost btn-sm">{formatPhone(s.phone)}</a>}
      </div>
      </div>
    </article>
  );
}

export type Testimonial = {
  id: string; name: string; photo_url: string | null; city: string | null; state: string | null; education: string | null;
  experience: string | null; instagram: string | null; phone: string | null; title: string; story: string; learnings: string | null; message: string | null;
};

export function TestimonialCard({ t, full = false }: { t: Testimonial; full?: boolean }) {
  return (
    <article className="card flex h-full flex-col overflow-hidden">
      <div className="flex items-center gap-4 bg-navy-900 p-5 text-cream-50">
        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-gold-400 bg-navy-700">
          {t.photo_url ? <img src={t.photo_url} alt={`Foto de ${t.name}`} className="h-full w-full object-cover" /> : (
            <div className="flex h-full w-full items-center justify-center font-display text-2xl text-gold-300">{t.name.charAt(0)}</div>
          )}
        </div>
        <div>
          <p className="font-display text-xl">{t.name}</p>
          <p className="text-xs text-gold-300">{[t.education, t.experience, t.city && `${t.city}${t.state ? " – " + t.state : ""}`].filter(Boolean).join(" · ")}</p>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <h3 className="text-lg font-semibold text-navy-900">{t.title}</h3>
        <p className={`whitespace-pre-line text-sm text-slate-700 ${full ? "" : "line-clamp-5"}`}>{t.story}</p>
        {full && t.learnings && (<div><p className="eyebrow mb-1">Aprendizados</p><p className="whitespace-pre-line text-sm text-slate-700">{t.learnings}</p></div>)}
        {t.message && <blockquote className="border-l-2 border-gold-500 pl-3 font-display text-lg italic text-navy-800">“{t.message}”</blockquote>}
        <div className="mt-auto flex flex-wrap gap-2 pt-1">
          {t.instagram && <a href={instagramUrl(t.instagram)!} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-gold-700">@{t.instagram.replace(/^@/, "")}</a>}
          {full && t.phone && <a href={waLink(t.phone)} className="text-xs font-semibold text-gold-700">WhatsApp</a>}
          {!full && <Link href={`/historias/${t.id}`} className="text-xs font-semibold text-navy-800 hover:underline">Ler história completa</Link>}
        </div>
      </div>
    </article>
  );
}
