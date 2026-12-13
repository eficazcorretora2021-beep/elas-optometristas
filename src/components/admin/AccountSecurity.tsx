"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Factor = { id: string; status: string; friendly_name?: string };

export function AccountSecurity() {
  const supabase = createClient();
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [msg, setMsg] = useState<{ ok?: string; err?: string }>({});
  const [factors, setFactors] = useState<Factor[]>([]);
  const [enroll, setEnroll] = useState<{ id: string; qr: string; secret: string } | null>(null);
  const [code, setCode] = useState("");

  async function load() {
    const { data } = await supabase.auth.mfa.listFactors();
    setFactors((data?.totp ?? []) as Factor[]);
  }
  useEffect(() => {
    supabase.auth.mfa.listFactors().then(({ data }) => setFactors((data?.totp ?? []) as Factor[]));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    setMsg({});
    if (pw.length < 10) return setMsg({ err: "Use pelo menos 10 caracteres." });
    if (pw !== pw2) return setMsg({ err: "As senhas não conferem." });
    const { error } = await supabase.auth.updateUser({ password: pw });
    if (error) return setMsg({ err: "Não foi possível alterar: " + error.message });
    setPw(""); setPw2("");
    setMsg({ ok: "Senha alterada com sucesso." });
  }

  async function startEnroll() {
    setMsg({});
    for (const f of factors.filter((f) => f.status !== "verified")) await supabase.auth.mfa.unenroll({ factorId: f.id });
    const { data, error } = await supabase.auth.mfa.enroll({ factorType: "totp", friendlyName: `Autenticador ${Date.now()}` });
    if (error || !data) return setMsg({ err: "Não foi possível iniciar: " + error?.message });
    setEnroll({ id: data.id, qr: data.totp.qr_code, secret: data.totp.secret });
  }

  async function confirmEnroll(e: React.FormEvent) {
    e.preventDefault();
    if (!enroll) return;
    const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: enroll.id, code: code.replace(/\D/g, "") });
    if (error) return setMsg({ err: "Código inválido. Tente novamente." });
    setEnroll(null); setCode("");
    setMsg({ ok: "Verificação em duas etapas ativada." });
    load();
  }

  async function remove(id: string) {
    const { error } = await supabase.auth.mfa.unenroll({ factorId: id });
    if (error) return setMsg({ err: error.message });
    load();
  }

  const verified = factors.filter((f) => f.status === "verified");
  return (
    <div className="space-y-6">
      {msg.ok && <div className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{msg.ok}</div>}
      {msg.err && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{msg.err}</div>}
      <form onSubmit={changePassword} className="card space-y-3 p-5">
        <h2 className="text-lg font-semibold text-navy-900">Senha</h2>
        <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Nova senha (mín. 10 caracteres)" className="field-input" autoComplete="new-password" />
        <input type="password" value={pw2} onChange={(e) => setPw2(e.target.value)} placeholder="Repita a nova senha" className="field-input" autoComplete="new-password" />
        <button className="btn-navy btn-sm">Alterar senha</button>
      </form>
      <div className="card space-y-3 p-5">
        <h2 className="text-lg font-semibold text-navy-900">Verificação em duas etapas</h2>
        <p className="text-sm text-slate-600">Recomendado para todas as administradoras. Use um aplicativo como Google Authenticator, Microsoft Authenticator ou Authy.</p>
        {verified.length > 0 ? (
          <div className="space-y-2">
            <p className="text-sm font-semibold text-emerald-700">✓ Ativada</p>
            {verified.map((f) => <button key={f.id} onClick={() => remove(f.id)} className="btn-outline btn-sm">Desativar</button>)}
          </div>
        ) : enroll ? (
          <form onSubmit={confirmEnroll} className="space-y-3">
            <p className="text-sm">1. Escaneie o QR Code no aplicativo autenticador:</p>
            <img src={enroll.qr} alt="QR Code para o aplicativo autenticador" className="h-44 w-44 rounded-lg bg-white p-2" />
            <p className="text-xs text-slate-500">Ou digite a chave: <code className="break-all">{enroll.secret}</code></p>
            <p className="text-sm">2. Digite o código de 6 dígitos:</p>
            <div className="flex gap-2">
              <input value={code} onChange={(e) => setCode(e.target.value)} inputMode="numeric" maxLength={6} className="field-input w-32" />
              <button className="btn-navy btn-sm">Confirmar</button>
            </div>
          </form>
        ) : (
          <button onClick={startEnroll} className="btn-gold btn-sm">Ativar verificação em duas etapas</button>
        )}
      </div>
    </div>
  );
}
