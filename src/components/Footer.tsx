import Link from "next/link";
import { Logo } from "./Logo";
import { NewsletterForm } from "./forms/NewsletterForm";
import { SLOGAN } from "@/lib/constants";
import { getSettings } from "@/lib/data";
import { instagramUrl } from "@/lib/format";

export async function Footer() {
  const s = await getSettings();
  const ig = s.redes_sociais.instagram_url || instagramUrl(s.redes_sociais.instagram_usuario);
  const socials = [
    ["Instagram", ig],
    ["Facebook", s.redes_sociais.facebook_url],
    ["LinkedIn", s.redes_sociais.linkedin_url],
    ["YouTube", s.redes_sociais.youtube_url],
  ].filter(([, u]) => u) as [string, string][];

  return (
    <footer className="mt-20 bg-navy-950 text-cream-100">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
        <div>
          <Logo tone="light" />
          <p className="mt-4 font-display text-lg italic text-gold-300">{SLOGAN}</p>
          <p className="mt-3 text-sm text-cream-200/70">
            Rede nacional e independente de mulheres optometristas. Não representamos conselhos, sindicatos ou órgãos oficiais.
          </p>
          {socials.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-3 text-sm">
              {socials.map(([l, u]) => (
                <li key={l}><a href={u} target="_blank" rel="noopener noreferrer" className="text-gold-300 hover:text-gold-400">{l}</a></li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <p className="eyebrow mb-3 text-gold-400">A rede</p>
          <ul className="space-y-2 text-sm">
            <li><Link href="/sobre" className="hover:text-gold-300">Quem somos</Link></li>
            <li><Link href="/comunidade" className="hover:text-gold-300">Faça parte</Link></li>
            <li><Link href="/historias" className="hover:text-gold-300">Histórias</Link></li>
            <li><Link href="/mapa" className="hover:text-gold-300">Mapa nacional</Link></li>
            <li><Link href="/agenda" className="hover:text-gold-300">Agenda</Link></li>
            <li><Link href="/recursos" className="hover:text-gold-300">Novas áreas</Link></li>
            <li><Link href="/divulgar" className="hover:text-gold-300">Divulgue (QR Code)</Link></li>
          </ul>
        </div>
        <div>
          <p className="eyebrow mb-3 text-gold-400">Transparência</p>
          <ul className="space-y-2 text-sm">
            <li><Link href="/privacidade" className="hover:text-gold-300">Política de privacidade</Link></li>
            <li><Link href="/termos" className="hover:text-gold-300">Termos de uso</Link></li>
            <li><Link href="/meus-dados" className="hover:text-gold-300">Meus dados (LGPD)</Link></li>
            <li><Link href="/denunciar" className="hover:text-gold-300">Enviar relato</Link></li>
            <li><Link href="/contato" className="hover:text-gold-300">Contato</Link></li>
            <li><Link href="/admin" className="hover:text-gold-300">Área administrativa</Link></li>
          </ul>
        </div>
        <div>
          <p className="eyebrow mb-3 text-gold-400">Newsletter</p>
          {s.recursos.newsletter !== false ? (
            <NewsletterForm />
          ) : (
            <p className="text-sm text-cream-200/70">Em breve.</p>
          )}
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-cream-200/60 sm:flex-row sm:justify-between sm:px-6">
          <p>© {new Date().getFullYear()} ELAS OPTOMETRISTAS. Todos os direitos reservados.</p>
          <p>Feito com união, profissionalismo e valorização feminina.</p>
        </div>
      </div>
    </footer>
  );
}
