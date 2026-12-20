import * as React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { prisma } from "@repo/db";
import { ArrowLeft } from "lucide-react";
import { requireSuperAdmin } from "../../../../lib/permissions";
import TenantBrandingForm from "./TenantBrandingForm";

export const dynamic = "force-dynamic";

type RouteProps = { params: Promise<{ id: string }> };

export default async function EditTenantPage({ params }: RouteProps) {
  const session = await getServerSession(authOptions);
  requireSuperAdmin(session);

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
      description: true,
      city: true,
      country: true,
      website: true,
      instagramUrl: true,
      phone: true,
      contactEmail: true,
      foundedYear: true,
      plan: true,
      planExpiresAt: true,
    },
  });

  if (!tenant) notFound();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/super-admin"
          className="p-2 rounded-xl text-[#4B5563] hover:text-[#1F2937] hover:bg-white border border-[#E5E0D8] transition"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h2 className="text-2xl font-black text-[#1F2937] tracking-tight">
            Personalizar Marca · {tenant.name}
          </h2>
          <p className="text-sm text-[#6B7280]">
            Define la paleta cromática institucional que se aplicará en toda la aplicación.
          </p>
        </div>
      </div>

      <TenantBrandingForm tenant={tenant} />
    </div>
  );
}
