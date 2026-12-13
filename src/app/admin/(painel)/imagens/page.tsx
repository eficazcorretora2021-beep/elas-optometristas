/* eslint-disable @next/next/no-img-element */
import { requireStaff, can } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { UploadImageForm } from "@/components/admin/forms";
import { deleteImageAction } from "@/app/admin/actions";

const FOLDERS = ["geral", "noticias", "cursos", "fornecedores", "eventos", "depoimentos"];

export default async function Imagens() {
  const staff = await requireStaff();
  const supabase = await createClient();
  const lists = await Promise.all(FOLDERS.map(async (f) => ({ f, items: (await supabase.storage.from("public-images").list(f, { limit: 100, sortBy: { column: "created_at", order: "desc" } })).data ?? [] })));
  const all = lists.flatMap(({ f, items }) => items.filter((i) => i.id).map((i) => ({ path: `${f}/${i.name}`, url: supabase.storage.from("public-images").getPublicUrl(`${f}/${i.name}`).data.publicUrl })));
  const builtIn = ["hero.svg", "temas/legislacao.svg", "temas/participacao.svg", "temas/denuncia.svg", "temas/audiencia.svg", "temas/oportunidades.svg", "temas/cursos.svg", "temas/fornecedores.svg", "temas/historias.svg", "temas/comunidade.svg", "temas/mapa.svg", "temas/noticias.svg", "temas/agenda.svg", "temas/privacidade.svg", "temas/contato.svg", "temas/instagram.svg"];
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold text-navy-900">Imagens</h1>
      <UploadImageForm />
      <section>
        <h2 className="mb-3 text-xl font-semibold text-navy-900">Imagens enviadas</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {all.map((i) => (
            <figure key={i.path} className="card overflow-hidden">
              <img src={i.url} alt="" className="aspect-video w-full object-cover" />
              <figcaption className="space-y-1 p-2">
                <input readOnly value={i.url} className="w-full truncate rounded border border-cream-200 px-1 font-mono text-[10px]" />
                {can(staff, "noticias") && (
                  <form action={deleteImageAction}><input type="hidden" name="path" value={i.path} /><button className="text-xs text-red-700">Excluir</button></form>
                )}
              </figcaption>
            </figure>
          ))}
          {!all.length && <p className="text-sm text-slate-500">Nenhuma imagem enviada ainda.</p>}
        </div>
      </section>
      <section>
        <h2 className="mb-1 text-xl font-semibold text-navy-900">Ilustrações originais da rede</h2>
        <p className="mb-3 text-sm text-slate-600">Livres para uso em qualquer conteúdo do site. Copie o caminho para o campo de imagem.</p>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
          {builtIn.map((p) => (
            <figure key={p} className="card overflow-hidden">
              <img src={`/imagens/${p}`} alt="" className="aspect-square w-full bg-navy-900 object-contain" />
              <figcaption className="p-1"><input readOnly value={`/imagens/${p}`} className="w-full rounded border border-cream-200 px-1 font-mono text-[10px]" /></figcaption>
            </figure>
          ))}
        </div>
      </section>
    </div>
  );
}
