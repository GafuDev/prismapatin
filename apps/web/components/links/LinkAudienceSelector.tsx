"use client";

import * as React from "react";
import { useState, useEffect } from "react";
import { Users, User, Globe2 } from "lucide-react";
import { getGroups, type GroupSummary } from "../../app/actions/groups-actions";
import { getMembers } from "../../app/actions/member-actions";
import type { AudienceInput } from "../../app/actions/link-actions";

interface MemberItem {
  id: string;
  firstName: string;
  lastName: string;
}

interface LinkAudienceSelectorProps {
  value?: AudienceInput;
  onChange: (audience: AudienceInput) => void;
}

export function LinkAudienceSelector({
  value,
  onChange,
}: LinkAudienceSelectorProps) {
  const [mode, setMode] = useState<"all" | "groups" | "individuals">(
    value?.mode ?? "all"
  );
  const [groups, setGroups] = useState<GroupSummary[]>([]);
  const [members, setMembers] = useState<MemberItem[]>([]);
  const [selectedGroupIds, setSelectedGroupIds] = useState<string[]>(
    value && value.mode === "groups" ? value.groupIds : []
  );
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>(
    value && value.mode === "individuals" ? value.memberIds : []
  );
  const [searchMember, setSearchMember] = useState("");

  useEffect(() => {
    void getGroups().then(setGroups);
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

  const handleModeChange = (newMode: "all" | "groups" | "individuals") => {
    setMode(newMode);
    if (newMode === "all") onChange({ mode: "all" });
    else if (newMode === "groups") onChange({ mode: "groups", groupIds: selectedGroupIds });
    else onChange({ mode: "individuals", memberIds: selectedMemberIds });
  };

  const toggleGroup = (id: string) => {
    const next = selectedGroupIds.includes(id)
      ? selectedGroupIds.filter((g) => g !== id)
      : [...selectedGroupIds, id];
    setSelectedGroupIds(next);
    onChange({ mode: "groups", groupIds: next });
  };

  const toggleMember = (id: string) => {
    const next = selectedMemberIds.includes(id)
      ? selectedMemberIds.filter((m) => m !== id)
      : [...selectedMemberIds, id];
    setSelectedMemberIds(next);
    onChange({ mode: "individuals", memberIds: next });
  };

  const filteredMembers = members.filter((m) =>
    `${m.firstName} ${m.lastName}`.toLowerCase().includes(searchMember.toLowerCase())
  );

  return (
    <div className="space-y-3">
      <label className="block text-xs font-bold text-slate-700">
        Audiencia (¿Quién puede ver este recurso?)
      </label>
      <div className="flex gap-2 p-1 bg-slate-100 rounded-xl">
        <button
          type="button"
          onClick={() => handleModeChange("all")}
          className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-bold rounded-lg transition ${
            mode === "all" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500 hover:text-slate-900"
          }`}
        >
          <Globe2 className="w-3.5 h-3.5" /> Todos
        </button>
        <button
          type="button"
          onClick={() => handleModeChange("groups")}
          className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-bold rounded-lg transition ${
            mode === "groups" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500 hover:text-slate-900"
          }`}
        >
          <Users className="w-3.5 h-3.5" /> Por grupo
        </button>
        <button
          type="button"
          onClick={() => handleModeChange("individuals")}
          className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-bold rounded-lg transition ${
            mode === "individuals" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500 hover:text-slate-900"
          }`}
        >
          <User className="w-3.5 h-3.5" /> Individual
        </button>
      </div>

      {mode === "all" && (
        <p className="text-xs text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-100">
          Visible para todas las patinadoras activas del club.
        </p>
      )}

      {mode === "groups" && (
        <div className="max-h-44 overflow-y-auto space-y-1.5 p-2 bg-slate-50 rounded-xl border border-slate-100">
          {groups.length === 0 ? (
            <p className="text-xs text-slate-400 p-2 text-center">No hay grupos creados aún.</p>
          ) : (
            groups.map((g) => (
              <label
                key={g.id}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-white text-xs font-medium text-slate-700 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={selectedGroupIds.includes(g.id)}
                  onChange={() => toggleGroup(g.id)}
                  className="rounded border-slate-300 text-pink-500 focus:ring-pink-500"
                />
                <span className="font-semibold">{g.name}</span>
                <span className="text-[10px] text-slate-400 ml-auto">({g.memberCount} patinadoras)</span>
              </label>
            ))
          )}
        </div>
      )}

      {mode === "individuals" && (
        <div className="space-y-2">
          <input
            type="text"
            placeholder="Buscar patinadora..."
            value={searchMember}
            onChange={(e) => setSearchMember(e.target.value)}
            className="w-full text-xs px-3 py-1.5 rounded-lg border border-slate-200 bg-white"
          />
          <div className="max-h-44 overflow-y-auto space-y-1 p-2 bg-slate-50 rounded-xl border border-slate-100">
            {filteredMembers.map((m) => (
              <label
                key={m.id}
                className="flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-white text-xs font-medium text-slate-700 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={selectedMemberIds.includes(m.id)}
                  onChange={() => toggleMember(m.id)}
                  className="rounded border-slate-300 text-pink-500 focus:ring-pink-500"
                />
                <span>
                  {m.firstName} {m.lastName}
                </span>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
