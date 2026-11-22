import * as React from "react";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { can } from "../../../../lib/permissions";
import { getTenantLinksAction } from "../../../actions/link-actions";
import LinksManager from "../../links/LinksManager";

export const dynamic = "force-dynamic";

export default async function TrainingLinksPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.tenantId) {
    redirect("/auth/login?callbackUrl=/dashboard/training/links");
  }

  const role = session.user.role;
  const canManage = can(role, "manageLinks");
  const res = await getTenantLinksAction();
  const links = res.success && res.data ? res.data : [];

  if (canManage) {
    return <LinksManager initialLinks={links} canManage={canManage} />;
  }

  return (
    <div className="mx-auto max-w-4xl p-4">
      <h1 className="mb-4 text-2xl font-bold">Entrenamientos</h1>
      {links.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white/50 p-8 text-center text-sm text-slate-500">
          Aún no tienes links asignados. Consulta con tu coach.
        </div>
      ) : (
        <ul className="space-y-3">
          {links.map((link) => (
            <li
              key={link.id}
              className="rounded-2xl border border-slate-200 bg-white p-4"
            >
              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[var(--brand-primary,#F472B6)] hover:underline"
              >
                {link.name}
              </a>
              {link.description && (
                <p className="mt-1 text-sm text-slate-600">{link.description}</p>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
