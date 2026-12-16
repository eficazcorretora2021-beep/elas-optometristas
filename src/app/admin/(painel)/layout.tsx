import Link from "next/link";
import { requireStaff, can, type Staff } from "@/lib/auth";
import { LogoMark } from "@/components/Logo";
import { ROLES } from "@/lib/constants";
import { signOut } from "../auth-actions";

export const dynamic = "force-dynamic";

function nav(staff: Staff) {
  const items: { href: string; label: string; show: boolean }[] = [
    { href: "/admin", label: "Visão geral", show: true },
    { href: "/admin/cadastros", label: "Cadastros (WhatsApp)", show: can(staff, "moderadora") },
    { href: "/admin/conteudo/oportunidades", label: "Oportunidades", show: can(staff, "oportunidades") },
    { href: "/admin/conteudo/noticias", label: "Notícias e destaques", show: can(staff, "noticias", "moderadora") },
    { href: "/admin/conteudo/cursos", label: "Cursos", show: can(staff, "noticias") },
    { href: "/admin/conteudo/fornecedores", label: "Fornecedores", show: can(staff, "noticias") },
    { href: "/admin/conteudo/eventos", label: "Agenda", show: can(staff, "noticias") },
    { href: "/admin/depoimentos", label: "Depoimentos", show: can(staff, "moderadora") },
    { href: "/admin/denuncias", label: "Relatos (denúncias)", show: can(staff, "moderadora") },
    { href: "/admin/mensagens", label: "Mensagens e sugestões", show: can(staff, "moderadora") },
    { href: "/admin/corretora", label: "ELAS PROTEGIDAS (corretora)", show: staff.corretora },
    { href: "/admin/imagens", label: "Imagens", show: staff.role !== "corretora" },
    { href: "/admin/administradoras", label: "Administradoras WhatsApp", show: can(staff) },
    { href: "/admin/equipe", label: "Equipe do painel", show: can(staff) },
    { href: "/admin/configuracoes", label: "Configurações e redes", show: can(staff) },
    { href: "/admin/privacidade", label: "Solicitações LGPD", show: can(staff) },
    { href: "/admin/exportar", label: "Exportar e backup", show: can(staff) },
    { href: "/admin/historico", label: "Histórico de ações", show: can(staff) },
    { href: "/admin/conta", label: "Minha conta e segurança", show: true },
  ];
  return items.filter((i) => i.show);
}

export default async function PainelLayout({ children }: { children: React.ReactNode }) {
  const staff = await requireStaff();
  const items = nav(staff);
  return (
    <div className="lg:grid lg:min-h-screen lg:grid-cols-[260px_1fr]">
      <aside className="bg-navy-950 text-cream-100 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto">
        <div className="flex items-center justify-between gap-2 p-4 lg:block">
          <Link href="/admin" className="flex items-center gap-2">
            <LogoMark className="h-7" tone="light" />
            <span className="font-display text-lg tracking-widest">PAINEL</span>
          </Link>
          <div className="text-right text-xs lg:mt-4 lg:text-left">
            <p className="truncate text-cream-200">{staff.full_name || staff.email}</p>
            <p className="text-gold-400">{ROLES[staff.role].label}</p>
          </div>
        </div>
        <details className="group lg:open" open>
          <summary className="cursor-pointer list-none px-4 pb-3 text-sm text-gold-300 lg:hidden">Menu ▾</summary>
          <nav className="px-2 pb-4">
            <ul className="space-y-0.5 text-sm">
              {items.map((i) => (
                <li key={i.href}><Link href={i.href} className="block rounded-lg px-3 py-2 hover:bg-white/10">{i.label}</Link></li>
              ))}
            </ul>
            <div className="mt-4 flex gap-2 px-3">
              <Link href="/" className="btn-outline-light btn-sm" target="_blank">Ver site</Link>
              <form action={signOut}><button className="btn-ghost btn-sm text-cream-100 hover:bg-white/10">Sair</button></form>
            </div>
          </nav>
        </details>
      </aside>
      <div className="min-w-0 p-4 sm:p-8">{children}</div>
    </div>
  );
}
