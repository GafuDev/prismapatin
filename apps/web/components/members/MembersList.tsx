"use client";

import * as React from "react";
import { useState } from "react";
import MotionWrapper from "../ui/MotionWrapper";
import MemberForm from "./MemberForm";
import MemberDetail from "./MemberDetail";
import { Trash2, ExternalLink, Search } from "lucide-react";
import { deleteMember } from "../../app/actions/member-actions";
import AssignPointsButton from "../gamification/AssignPointsButton";
import { confirmDanger, toastSuccess, toastError } from "../../lib/confirm";

interface Member {
  id: string;
  firstName: string;
  lastName: string;
  birthDate: Date | null;
  user?: { email: string } | null;
  createdAt: Date;
}

interface MembersListProps {
  initialMembers: Member[];
  canDelete?: boolean;
}

export default function MembersList({ initialMembers, canDelete = true }: MembersListProps) {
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
      title: "¿Eliminar patinadora?",
      text: "Esta acción no se puede deshacer.",
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
    });
    if (!ok) return;

    try {
      await deleteMember(id);
      await toastSuccess("Patinadora eliminada correctamente");
    } catch {
      await toastError("Error al eliminar la patinadora");
    }
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="space-y-1">
          <h2 className="text-3xl font-black text-main-black tracking-tight">Miembros</h2>
          <p className="text-main-gray font-medium">
            Gestiona las patinadoras y el equipo del club.
          </p>
        </div>

        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="relative grow md:w-64">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-main-gray" />
            <input
              type="text"
              placeholder="Buscar..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-white border border-pink-50 focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all outline-none text-sm font-medium"
            />
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="bg-primary text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-primary/20 hover:scale-105 transition-all whitespace-nowrap cursor-pointer"
          >
            + Nuevo Miembro
          </button>
        </div>
      </div>

      <MotionWrapper>
        <div className="bg-white rounded-[2.5rem] border border-pink-50 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-pink-50/30 text-[10px] font-black text-primary uppercase tracking-widest">
                  <th className="px-8 py-4">Nombre</th>
                  <th className="px-8 py-4">Nivel</th>
                  <th className="px-8 py-4">Edad</th>
                  <th className="px-8 py-4">Registro</th>
                  <th className="px-8 py-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-pink-50">
                {filteredMembers.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-8 py-20 text-center text-main-gray font-medium italic"
                    >
                      No se encontraron miembros.
                    </td>
                  </tr>
                ) : (
                  filteredMembers.map((member) => (
                    <tr key={member.id} className="group hover:bg-pink-50/20 transition-colors">
                      <td className="px-8 py-6 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-linear-to-br from-pink-100 to-purple-100 border-2 border-white shadow-sm flex items-center justify-center text-primary font-black text-xs">
                          {member.firstName[0]}
                          {member.lastName[0]}
                        </div>
                        <div>
                          <p className="font-bold text-main-black">
                            {member.firstName} {member.lastName}
                          </p>
                          <p className="text-xs text-main-gray">
                            {member.user?.email || "Sin usuario vinculado"}
                          </p>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <span className="px-3 py-1 rounded-full bg-purple-50 text-secondary text-[10px] font-black uppercase border border-purple-100">
                          Base
                        </span>
                      </td>
                      <td className="px-8 py-6">
                        <span className="text-sm font-bold text-main-black">
                          {member.birthDate
                            ? new Date().getFullYear() - new Date(member.birthDate).getFullYear()
                            : "-"}{" "}
                          años
                        </span>
                      </td>
                      <td className="px-8 py-6 text-xs text-main-gray font-medium">
                        {new Date(member.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-8 py-6 text-right">
                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <AssignPointsButton
                            memberId={member.id}
                            memberName={`${member.firstName} ${member.lastName}`}
                          />
                          <button
                            onClick={() => setSelectedMember(member)}
                            className="p-2 rounded-lg bg-slate-50 text-main-gray hover:text-primary transition-colors cursor-pointer"
                            title="Ver Ficha"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </button>
                          {canDelete && (
                            <button
                              onClick={() => handleDelete(member.id)}
                              className="p-2 rounded-lg bg-slate-50 text-main-gray hover:text-rose-500 transition-colors cursor-pointer"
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
        <MemberForm onClose={() => setShowForm(false)} onSuccess={() => setShowForm(false)} />
      )}

      {selectedMember && (
        <MemberDetail member={selectedMember} onClose={() => setSelectedMember(null)} />
      )}
    </div>
  );
}
