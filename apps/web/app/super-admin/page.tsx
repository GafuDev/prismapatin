import * as React from "react";
import Link from "next/link";
import { prisma } from "@repo/db";
import { Building2, Users, Edit3, PlusCircle, BarChart3 } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function SuperAdminTenantsPage() {
  const tenants = await prisma.tenant.findMany({
    include: {
      _count: {
        select: { members: true, users: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-white tracking-tight">
            Clubes y Tenants Registrados
          </h2>
          <p className="text-sm text-slate-400">
            Gestiona las instituciones, su personalización de marca y accesos.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/super-admin/metrics"
            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 transition flex items-center gap-2"
          >
            <BarChart3 className="w-4 h-4" />
            Ver Métricas
          </Link>
          <Link
            href="/super-admin/tenants/new"
            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-pink-600 hover:bg-pink-500 text-white transition flex items-center gap-2"
          >
            <PlusCircle className="w-4 h-4" />
            Crear Tenant
          </Link>
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {tenants.map((t) => (
          <div
            key={t.id}
            className="bg-slate-900/70 border border-slate-800/80 rounded-2xl p-6 flex flex-col justify-between hover:border-slate-700 transition space-y-4"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    style={{ backgroundColor: t.primaryColor }}
                    className="w-4 h-4 rounded-full border border-white/20 shadow-xs inline-block"
                    title={`Color primario: ${t.primaryColor}`}
                  />
                  <span
                    style={{ backgroundColor: t.secondaryColor }}
                    className="w-4 h-4 rounded-full border border-white/20 shadow-xs inline-block"
                    title={`Color secundario: ${t.secondaryColor}`}
                  />
                </div>
                <span className="text-[11px] font-mono text-slate-500 bg-slate-800/50 px-2 py-0.5 rounded-md">
                  /{t.slug}
                </span>
              </div>

              <h3 className="text-lg font-black text-white">{t.name}</h3>

              <div className="flex items-center gap-4 text-xs text-slate-400 pt-1">
                <div className="flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-pink-400" />
                  <span>{t._count.members} miembros</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-slate-400" />
                  <span>{t._count.users} cuentas</span>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-800/80 flex justify-end">
              <Link
                href={`/super-admin/tenants/${t.id}`}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-pink-400 hover:text-pink-300 hover:underline"
              >
                <Edit3 className="w-3.5 h-3.5" />
                Editar Marca
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

