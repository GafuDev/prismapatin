"use client";

import * as React from "react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import MotionWrapper from "../ui/MotionWrapper";
import MemberForm from "./MemberForm";
import MemberDetail from "./MemberDetail";
import { Trash2, ExternalLink, Search, UserPlus } from "lucide-react";
import { deleteMember } from "../../app/actions/member-actions";
import AssignPointsButton from "../gamification/AssignPointsButton";
import { confirmDanger, toastSuccess, toastError } from "../../lib/confirm";
import Avatar from "../ui/Avatar";

interface Member {
  id: string;
  firstName: string;
  lastName: string;
  avatarUrl?: string | null;
  birthDate: Date | null;
  user?: { email: string } | null;
  createdAt: Date;
  equippedFrame?: { styleKey: string } | null;
}

interface MembersListProps {
  initialMembers: Member[];
  canDelete?: boolean;
}

export default function MembersList({ initialMembers, canDelete = true }: MembersListProps) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [search, setSearch] = useState("");

  const filteredMembers = initialMembers.filter(
    (m) =>
      `${m.firstName} ${m.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
      m.user?.email.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = async (id: string) => {
    const ok = await confirmDanger({
      title: "¿Eliminar deportista?",
      text: "Esta acción no se puede deshacer.",
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
    });
    if (!ok) return;

    try {
      const res = await deleteMember(id);
      if (res.success) {
        await toastSuccess("Deportista eliminada correctamente");
        router.refresh();
      } else {
        await toastError("No se pudo eliminar la deportista");
      }
    } catch {
      await toastError("Error al eliminar la deportista");
    }
  };

  return (
    <div className="space-y-6 md:space-y-8">
      {/* Cabecera */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">Deportistas</h2>
          <p className="text-xs md:text-sm text-slate-500 font-medium">
            Gestiona a los y las deportistas y el equipo del club.
          </p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar por nombre o email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white border border-slate-200 outline-none text-xs md:text-sm font-medium min-h-[44px]"
            />
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="text-white px-4 md:px-6 py-2.5 rounded-2xl font-bold shadow-md hover:opacity-90 transition-all whitespace-nowrap cursor-pointer flex items-center gap-2 min-h-[44px]"
            style={{ backgroundColor: "var(--brand-primary)" }}
          >
            <UserPlus className="w-4 h-4" />
            <span className="hidden sm:inline">Nuevo Miembro</span>
            <span className="sm:hidden">Nuevo</span>
          </button>
        </div>
      </div>

      <MotionWrapper>
        {/* Vista Mobile: Cards apiladas (< md) */}
        <div className="md:hidden space-y-3">
          {filteredMembers.length === 0 ? (
            <div className="p-8 text-center text-slate-400 bg-white rounded-3xl border border-slate-100 italic text-xs">
              No se encontraron deportistas.
            </div>
          ) : (
            filteredMembers.map((member) => (
              <div
                key={member.id}
                className="bg-white rounded-3xl p-4 border border-slate-100 shadow-xs space-y-3"
              >
                <div className="flex items-center gap-3">
                  <Avatar
                    src={member.avatarUrl}
                    name={`${member.firstName} ${member.lastName}`}
                    size="md"
                    frameKey={member.equippedFrame?.styleKey}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-slate-900 text-sm truncate">
                      {member.firstName} {member.lastName}
                    </p>
                    <p className="text-xs text-slate-400 truncate">
                      {member.user?.email || "Sin usuario vinculado"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-50 text-xs">
                  <span className="text-slate-500 font-medium">
                    {member.birthDate
                      ? `${new Date().getFullYear() - new Date(member.birthDate).getFullYear()} años`
                      : "Sin edad"}
                  </span>

                  <div className="flex items-center gap-2">
                    <AssignPointsButton
                      memberId={member.id}
                      memberName={`${member.firstName} ${member.lastName}`}
                    />
                    <Link
                      href={`/dashboard/members/${member.id}`}
                      className="p-2.5 rounded-xl bg-slate-50 text-slate-600 hover:text-slate-900 min-h-[44px] min-w-[44px] flex items-center justify-center"
                      title="Ver Ficha"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </Link>
                    {canDelete && (
                      <button
                        onClick={() => handleDelete(member.id)}
                        className="p-2.5 rounded-xl bg-slate-50 text-slate-400 hover:text-rose-500 min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
                        title="Eliminar"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Vista Desktop: Tabla (md+) */}
        <div className="hidden md:block bg-white rounded-3xl border border-slate-100 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50/70 text-[10px] font-black uppercase tracking-widest text-slate-500">
                  <th className="px-6 py-4">Nombre</th>
                  <th className="px-6 py-4">Nivel</th>
                  <th className="px-6 py-4">Edad</th>
                  <th className="px-6 py-4">Registro</th>
                  <th className="px-6 py-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredMembers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-8 py-16 text-center text-slate-400 font-medium italic">
                      No se encontraron deportistas.
                    </td>
                  </tr>
                ) : (
                  filteredMembers.map((member) => (
                    <tr key={member.id} className="group hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 flex items-center gap-3">
                        <Avatar
                          src={member.avatarUrl}
                          name={`${member.firstName} ${member.lastName}`}
                          size="sm"
                          frameKey={member.equippedFrame?.styleKey}
                        />
                        <div>
                          <p className="font-bold text-slate-900 text-sm">
                            {member.firstName} {member.lastName}
                          </p>
                          <p className="text-xs text-slate-400">
                            {member.user?.email || "Sin usuario vinculado"}
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold uppercase">
                          Base
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm font-bold text-slate-800">
                          {member.birthDate
                            ? `${new Date().getFullYear() - new Date(member.birthDate).getFullYear()} años`
                            : "-"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-400 font-medium" suppressHydrationWarning>
                        {new Date(member.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                          <AssignPointsButton
                            memberId={member.id}
                            memberName={`${member.firstName} ${member.lastName}`}
                          />
                          <Link
                            href={`/dashboard/members/${member.id}`}
                            className="p-2 rounded-xl bg-slate-50 text-slate-600 hover:text-slate-900 min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
                            title="Ver Ficha"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </Link>
                          {canDelete && (
                            <button
                              onClick={() => handleDelete(member.id)}
                              className="p-2 rounded-xl bg-slate-50 text-slate-400 hover:text-rose-500 min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
                              title="Eliminar"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </MotionWrapper>

      {showForm && (
        <MemberForm
          onClose={() => setShowForm(false)}
          onSuccess={() => {
            setShowForm(false);
            router.refresh();
          }}
        />
      )}

      {selectedMember && (
        <MemberDetail member={selectedMember} onClose={() => setSelectedMember(null)} />
      )}
    </div>
  );
}
