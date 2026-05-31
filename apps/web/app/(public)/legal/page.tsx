import React from "react";
import Link from "next/link";
import MotionWrapper from "../../../components/ui/MotionWrapper";

export default function LegalPage() {
  return (
    <div className="shell py-20">
      <MotionWrapper>
        <div className="max-w-3xl mx-auto space-y-12">
          <div className="space-y-4">
            <h1 className="text-5xl font-black text-white tracking-tight">Centro Legal</h1>
            <p className="text-slate-400 text-xl font-medium">
              Información importante sobre el uso de nuestra plataforma y protección de tus datos.
            </p>
          </div>

          <div className="grid gap-6">
            <Link
              href="/legal/terminos"
              className="group p-8 bg-slate-900/50 border border-white/5 rounded-[2rem] hover:bg-slate-800/50 transition-all"
            >
              <div className="flex justify-between items-center">
                <div className="space-y-2">
                  <h3 className="text-xl font-bold text-white group-hover:text-pink-400 transition-colors">
                    Términos y Condiciones
                  </h3>
                  <p className="text-slate-400 text-sm">
                    Reglas y acuerdos para el uso de Prisma Patín.
                  </p>
                </div>
                <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-white group-hover:bg-pink-500 transition-colors">
                  →
                </div>
              </div>
            </Link>

            <Link
              href="/legal/privacidad"
              className="group p-8 bg-slate-900/50 border border-white/5 rounded-[2rem] hover:bg-slate-800/50 transition-all"
            >
              <div className="flex justify-between items-center">
                <div className="space-y-2">
                  <h3 className="text-xl font-bold text-white group-hover:text-pink-400 transition-colors">
                    Política de Privacidad
                  </h3>
                  <p className="text-slate-400 text-sm">
                    Cómo protegemos y gestionamos tu información personal.
                  </p>
                </div>
                <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-white group-hover:bg-pink-500 transition-colors">
                  →
                </div>
              </div>
            </Link>

            <Link
              href="/legal/cookies"
              className="group p-8 bg-slate-900/50 border border-white/5 rounded-[2rem] hover:bg-slate-800/50 transition-all"
            >
              <div className="flex justify-between items-center">
                <div className="space-y-2">
                  <h3 className="text-xl font-bold text-white group-hover:text-pink-400 transition-colors">
                    Política de Cookies
                  </h3>
                  <p className="text-slate-400 text-sm">
                    Detalles sobre las tecnologías de seguimiento que utilizamos.
                  </p>
                </div>
                <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-white group-hover:bg-pink-500 transition-colors">
                  →
                </div>
              </div>
            </Link>
          </div>
        </div>
      </MotionWrapper>
    </div>
  );
}
