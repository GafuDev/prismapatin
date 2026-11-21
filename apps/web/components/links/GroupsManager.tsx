"use client";

import * as React from "react";
import { useState, useEffect } from "react";
import { Plus, Users, Edit2, Trash2, ChevronDown, ChevronRight, Check } from "lucide-react";
import {
  getGroups,
  createGroup,
  updateGroup,
  deleteGroup,
  addMemberToGroup,
  removeMemberFromGroup,
  getMemberGroups,
  type GroupSummary,
} from "../../app/actions/groups-actions";
import { getMembers } from "../../app/actions/member-actions";
import { confirmDanger, toastSuccess, toastError } from "../../lib/confirm";

interface MemberItem {
  id: string;
  firstName: string;
  lastName: string;
}

export function GroupsManager() {
  const [groups, setGroups] = useState<GroupSummary[]>([]);
  const [members, setMembers] = useState<MemberItem[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [groupMemberIds, setGroupMemberIds] = useState<string[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");

  const refreshGroups = async () => {
    const list = await getGroups();
    setGroups(list);
  };

  useEffect(() => {
    void refreshGroups();
    void getMembers().then((res) => {
      if (res?.success && res.data) {
        setMembers(
          res.data.map((m: { id: string; firstName: string; lastName: string }) => ({
            id: m.id,
            firstName: m.firstName,
            lastName: m.lastName,
          }))
        );
      }
    });
  }, []);

  const handleToggleExpand = async (groupId: string) => {
    if (expandedId === groupId) {
      setExpandedId(null);
      setGroupMemberIds([]);
      return;
    }
    setExpandedId(groupId);
    const assigned: string[] = [];
    for (const m of members) {
      const gIds = await getMemberGroups(m.id);
      if (gIds.includes(groupId)) assigned.push(m.id);
    }
    setGroupMemberIds(assigned);
  };

  const handleCreate = async () => {
    if (!newGroupName.trim()) return;
    const res = await createGroup(newGroupName.trim());
    if (res.success) {
      toastSuccess("Grupo creado");
      setNewGroupName("");
      setIsCreating(false);
      void refreshGroups();
    } else {
      toastError(res.error ?? "Error al crear grupo");
    }
  };

  const handleUpdate = async (groupId: string) => {
    if (!editingName.trim()) return;
    const res = await updateGroup(groupId, editingName.trim());
    if (res.success) {
      toastSuccess("Nombre actualizado");
      setEditingId(null);
      void refreshGroups();
    } else {
      toastError(res.error ?? "Error al actualizar");
    }
  };

  const handleDelete = async (groupId: string, name: string) => {
    const ok = await confirmDanger({
      title: "¿Eliminar grupo?",
      text: `Se eliminará "${name}". Los miembros no se borrarán.`,
      confirmButtonText: "Sí, eliminar",
    });
    if (!ok) return;

    const res = await deleteGroup(groupId);
    if (res.success) {
      toastSuccess("Grupo eliminado");
      if (expandedId === groupId) setExpandedId(null);
      void refreshGroups();
    } else {
      toastError(res.error ?? "Error al eliminar");
    }
  };

  const handleToggleMember = async (groupId: string, memberId: string) => {
    const isAssigned = groupMemberIds.includes(memberId);
    if (isAssigned) {
      const res = await removeMemberFromGroup(groupId, memberId);
      if (res.success) {
        setGroupMemberIds((prev) => prev.filter((id) => id !== memberId));
        void refreshGroups();
      }
    } else {
      const res = await addMemberToGroup(groupId, memberId);
      if (res.success) {
        setGroupMemberIds((prev) => [...prev, memberId]);
        void refreshGroups();
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black text-slate-900">Grupos de Entrenamiento</h2>
          <p className="text-xs text-slate-500">Organiza patinadoras en listas para recursos y asistencia.</p>
        </div>
        <button
          type="button"
          onClick={() => setIsCreating(true)}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white shadow-xs cursor-pointer"
          style={{ background: "var(--brand-primary, #F472B6)" }}
        >
          <Plus className="w-4 h-4" /> Nuevo Grupo
        </button>
      </div>

      {isCreating && (
        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex items-center gap-2">
          <input
            type="text"
            placeholder="Nombre del grupo (ej. Nivel 1 - Avanzado)..."
            value={newGroupName}
            onChange={(e) => setNewGroupName(e.target.value)}
            className="flex-1 text-xs px-3 py-2 rounded-xl border border-slate-200 bg-white"
          />
          <button
            type="button"
            onClick={handleCreate}
            className="px-3.5 py-2 rounded-xl text-xs font-bold text-white"
            style={{ background: "var(--brand-primary, #F472B6)" }}
          >
            Guardar
          </button>
          <button
            type="button"
            onClick={() => setIsCreating(false)}
            className="px-3 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-200"
          >
            Cancelar
          </button>
        </div>
      )}

      <div className="space-y-3">
        {groups.map((group) => {
          const isExpanded = expandedId === group.id;
          const isEditing = editingId === group.id;

          return (
            <div key={group.id} className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
              <div className="p-4 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => handleToggleExpand(group.id)}
                  className="flex items-center gap-2 text-left flex-1 cursor-pointer"
                >
                  {isExpanded ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
                  <Users className="w-4 h-4 text-pink-500" />
                  {isEditing ? (
                    <input
                      type="text"
                      value={editingName}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => setEditingName(e.target.value)}
                      className="text-xs px-2 py-1 border rounded-lg"
                    />
                  ) : (
                    <span className="text-sm font-bold text-slate-900">{group.name}</span>
                  )}
                  <span className="text-xs text-slate-400 ml-2">({group.memberCount} patinadoras)</span>
                </button>
                <div className="flex items-center gap-1">
                  {isEditing ? (
                    <button
                      type="button"
                      onClick={() => handleUpdate(group.id)}
                      className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg"
                      title="Guardar nombre"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(group.id);
                        setEditingName(group.name);
                      }}
                      className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
                      title="Editar nombre"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(group.id, group.name)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg"
                    title="Eliminar grupo"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {isExpanded && (
                <div className="border-t border-slate-100 p-4 bg-slate-50/50">
                  <p className="text-[11px] font-bold text-slate-500 mb-2">Asignar deportistas a este grupo:</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                    {members.map((m) => {
                      const checked = groupMemberIds.includes(m.id);
                      return (
                        <label
                          key={m.id}
                          className="flex items-center gap-2 p-2 rounded-xl bg-white border border-slate-100 text-xs cursor-pointer hover:border-pink-200"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => handleToggleMember(group.id, m.id)}
                            className="rounded border-slate-300 text-pink-500 focus:ring-pink-500"
                          />
                          <span className="truncate font-medium text-slate-800">
                            {m.firstName} {m.lastName}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
