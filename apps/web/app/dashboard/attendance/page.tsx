import * as React from "react";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { prisma } from "@repo/db";
import {
  getClubAttendancePercentageAction,
  getMemberAttendancePercentageAction,
} from "../../actions/link-actions";
import { CheckCircle2, Link2, Users } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AttendancePage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.tenantId) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
        Super Admin no tiene tenant asignado. Esta sección requiere un club.
      </div>
    );
  }

  const role = session.user.role ?? "";
  if (!["OWNER", "ADMIN", "COACH"].includes(role)) {
    redirect("/dashboard/profile");
  }

  const clubStats = await getClubAttendancePercentageAction();

  const members = await prisma.member.findMany({
    where: { tenantId: session.user.tenantId },
    include: {
      groups: { include: { group: true } },
    },
    orderBy: { lastName: "asc" },
  });

  const memberRows = await Promise.all(
    members.map(async (m) => {
      const stats = await getMemberAttendancePercentageAction(m.id);
      const safePct = Number.isFinite(stats.percentage) ? stats.percentage : 0;
      return {
        id: m.id,
        name: `${m.firstName} ${m.lastName}`.trim(),
        groups: m.groups.map((mg) => mg.group.name),
        ...stats,
        percentage: safePct,
      };
    })
  );

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
          Asistencia a Entrenamientos
        </h1>
        <p className="text-xs md:text-sm text-slate-500">
          Métricas de asistencia y cumplimiento de recursos por deportista y nivel de club.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Asistencia Club
            </p>
            <p className="text-3xl font-black text-slate-900 mt-1">{clubStats.percentage}%</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Marcas Presentes
            </p>
            <p className="text-3xl font-black text-slate-900 mt-1">{clubStats.totalPresent}</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-pink-50 text-pink-600 flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Patinadoras Totales
            </p>
            <p className="text-3xl font-black text-slate-900 mt-1">{members.length}</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Link2 className="w-6 h-6" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100">
          <h2 className="text-base font-bold text-slate-900">Detalle por Deportista</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-b border-slate-100">
              <tr>
                <th className="py-3 px-4">Deportista</th>
                <th className="py-3 px-4">Grupo(s)</th>
                <th className="py-3 px-4 text-center">Links Asignados</th>
                <th className="py-3 px-4 text-center">Presentes</th>
                <th className="py-3 px-4 text-right">% Asistencia</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {memberRows.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50/60 transition">
                  <td className="py-3 px-4 font-bold text-slate-900">{row.name}</td>
                  <td className="py-3 px-4">
                    {row.groups.length === 0 ? (
                      <span className="text-slate-400 italic">Sin grupo</span>
                    ) : (
                      <div className="flex flex-wrap gap-1">
                        {row.groups.map((g) => (
                          <span
                            key={g}
                            className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-semibold"
                          >
                            {g}
                          </span>
                        ))}
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-4 text-center text-slate-600 font-medium">
                    {row.total}
                  </td>
                  <td className="py-3 px-4 text-center text-emerald-600 font-bold">
                    {row.present}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <div className="w-16 bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 rounded-full"
                          style={{ width: `${Math.min(100, Math.max(0, row.percentage))}%` }}
                        />
                      </div>
                      <span className="font-bold text-slate-800 w-8">{row.percentage}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
