import * as React from "react";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { prisma } from "@repo/db";
import { Building2, Users, Edit3, PlusCircle, BarChart3 } from "lucide-react";
import { requireSuperAdmin } from "../../lib/permissions";

export const dynamic = "force-dynamic";

export default async function SuperAdminTenantsPage() {
  const session = await getServerSession(authOptions);
  requireSuperAdmin(session);

  const tenants = await prisma.tenant.findMany({
    include: {
      _count: {
        select: { members: true, users: true }
      }
    },
    orderBy: { createdAt: "desc" }
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-[#1F2937] tracking-tight">
            Clubes Registrados
          </h2>
          <p className="text-sm text-[#6B7280]">
            Gestiona los tenants, su identidad de marca y miembros.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/super-admin/metrics"
            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-white border border-[#E5E0D8] text-[#4B5563] hover:text-[#1F2937] hover:bg-[#F3EFEA] transition flex items-center gap-2 shadow-xs"
          >
            <BarChart3 className="w-4 h-4 text-[#C084A0]" />
            Ver Métricas
          </Link>
          <Link
            href="/super-admin/tenants/new"
            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-[#7C3AED] hover:bg-[#6D28D9] text-white transition flex items-center gap-2 shadow-xs"
          >
            <PlusCircle className="w-4 h-4" />
            Crear Club
          </Link>
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {tenants.map((t) => (
          <div
            key={t.id}
            className="bg-white border border-[#E5E0D8] rounded-3xl p-6 flex flex-col justify-between hover:shadow-md transition space-y-4 shadow-xs"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    style={{ backgroundColor: t.primaryColor }}
                    className="w-4 h-4 rounded-full border border-black/10 shadow-xs inline-block"
                    title={`Color primario: ${t.primaryColor}`}
                  />
                  <span
                    style={{ backgroundColor: t.secondaryColor }}
                    className="w-4 h-4 rounded-full border border-black/10 shadow-xs inline-block"
                    title={`Color secundario: ${t.secondaryColor}`}
                  />
                </div>
                <span className="text-[11px] font-mono text-[#6B7280] bg-[#FAF7F2] px-2 py-0.5 rounded-md border border-[#E5E0D8]">
                  /{t.slug}
                </span>
              </div>

              <h3 className="text-lg font-black text-[#1F2937]">{t.name}</h3>

              <div className="flex items-center gap-4 text-xs text-[#6B7280] pt-1">
                <div className="flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-[#C084A0]" />
                  <span>{t._count.members} miembros</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-[#6B7280]" />
                  <span>{t._count.users} cuentas</span>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-[#FAF7F2] flex justify-end">
              <Link
                href={`/super-admin/tenants/${t.id}`}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#7C3AED] hover:underline"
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
