"use client";

/** Mostrado quando uma tela do painel falha (ex.: instabilidade de rede ou limite do servidor). */
export default function PainelErro({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="card mx-auto max-w-lg space-y-4 p-6 text-center">
      <h1 className="text-2xl font-semibold text-navy-900">Esta tela não carregou</h1>
      <p className="text-sm text-slate-600">
        Pode ter sido uma instabilidade passageira. Tente de novo. Se o erro continuar, anote a tela e o horário e avise a
        administração técnica.
      </p>
      <div className="flex justify-center gap-2">
        <button type="button" onClick={() => reset()} className="btn-navy btn-sm">Tentar de novo</button>
        <a href="/admin" className="btn-outline btn-sm">Ir para o início do painel</a>
      </div>
    </div>
  );
}
