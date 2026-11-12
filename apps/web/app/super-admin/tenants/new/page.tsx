import * as React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import NewTenantForm from "./NewTenantForm";

export default function NewTenantPage() {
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
            Registrar Nuevo Club
          </h2>
          <p className="text-sm text-slate-400">
            Crea un nuevo tenant institucional con su cuenta administradora inicial.
          </p>
        </div>
      </div>

      <NewTenantForm />
    </div>
  );
}

