import { requireStaff } from "@/lib/auth";
import { AccountSecurity } from "@/components/admin/AccountSecurity";

export default async function Conta({ searchParams }: { searchParams: Promise<{ definir_senha?: string }> }) {
  const staff = await requireStaff();
  const { definir_senha } = await searchParams;
  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-3xl font-semibold text-navy-900">Minha conta e segurança</h1>
      <p className="text-sm text-slate-600">{staff.email}</p>
      {definir_senha && <div className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Defina agora a sua nova senha.</div>}
      <AccountSecurity />
    </div>
  );
}
