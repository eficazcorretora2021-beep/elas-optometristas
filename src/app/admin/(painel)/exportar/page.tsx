import { requireStaff } from "@/lib/auth";

const KINDS: [string, string, string][] = [
  ["integrantes", "Integrantes aprovadas", "Nome, cidade, estado, formação, WhatsApp e Instagram de quem foi aprovada."],
  ["cadastros", "Todas as solicitações", "Inclui status, responsável e convite. Sem códigos de acesso."],
  ["oportunidades", "Oportunidades", "Todo o histórico, inclusive expiradas."],
  ["noticias", "Notícias", "Com fonte e status."],
  ["cursos", "Cursos", ""],
  ["fornecedores", "Fornecedores", ""],
  ["depoimentos", "Depoimentos", ""],
  ["newsletter", "Newsletter", "E-mails com consentimento."],
  ["mensagens", "Mensagens e sugestões", ""],
];

export default async function Exportar() {
  await requireStaff("admin_geral");
  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-navy-900">Exportar e backup</h1>
        <p className="text-sm text-slate-600">Arquivos CSV abrem no Excel e no Google Planilhas. Cada exportação fica registrada no histórico. Trate os arquivos com cuidado: contêm dados pessoais.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {KINDS.map(([k, l, d]) => (
          <a key={k} download href={`/admin/exportar/${k}`} className="card block p-4 hover:ring-1 hover:ring-gold-400">
            <p className="font-semibold text-navy-900">⬇ {l} (CSV)</p>
            {d && <p className="text-xs text-slate-500">{d}</p>}
          </a>
        ))}
      </div>
      <a href="/admin/exportar/backup" download className="card block bg-navy-900 p-5 text-cream-50">
        <p className="font-display text-xl">⬇ Backup completo (JSON)</p>
        <p className="text-sm text-cream-200/80">Todas as tabelas em um único arquivo. Recomendado semanalmente. Guarde em local seguro.</p>
      </a>
    </div>
  );
}
