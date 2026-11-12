import * as React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@repo/db";
import { ArrowLeft } from "lucide-react";
import TenantBrandingForm from "./TenantBrandingForm";

export const dynamic = "force-dynamic";

type RouteProps = { params: Promise<{ id: string }> };

export default async function EditTenantPage({ params }: RouteProps) {
  const { id } = await params;
  const tenant = await prisma.tenant.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      slug: true,
      primaryColor: true,
      secondaryColor: true,
      accentColor: true,
      logoUrl: true,
    },
  });

  if (!tenant) notFound();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/super-admin"
          className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-900 border border-slate-800 transition"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h2 className="text-2xl font-black text-white tracking-tight">
            Personalizar Marca · {tenant.name}
          </h2>
          <p className="text-sm text-slate-400">
            Define la paleta cromática institucional que se aplicará en toda la aplicación.
          </p>
        </div>
      </div>

      <TenantBrandingForm tenant={tenant} />
    </div>
  );
}

