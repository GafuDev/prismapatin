import * as React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import NewTenantForm from "./NewTenantForm";

export default function NewTenantPage() {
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
            Registrar Nuevo Club
          </h2>
          <p className="text-sm text-[#6B7280]">
            Crea un nuevo tenant institucional con su cuenta administradora inicial.
          </p>
        </div>
      </div>

      <NewTenantForm />
    </div>
  );
}
