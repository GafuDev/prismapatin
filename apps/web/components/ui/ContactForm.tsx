"use client";

import React, { useActionState } from "react";
import { submitContact, type ContactState } from "../../app/actions/contact-action";

const initialState: ContactState = {};

export default function ContactForm() {
  const [state, formAction, isPending] = useActionState(submitContact, initialState);

  if (state.success) {
    return (
      <div className="bg-pink-50 text-primary p-10 rounded-[2.5rem] border border-pink-100 text-center animate-in fade-in zoom-in duration-500 shadow-xl shadow-primary/5">
        <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
          <span className="text-3xl">✨</span>
        </div>
        <h3 className="font-black text-2xl mb-2">¡Mensaje recibido!</h3>
        <p className="font-medium opacity-80">
          Te contactaremos muy pronto para que comiences a brillar sobre ruedas.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-8 text-xs font-black uppercase tracking-widest bg-white px-6 py-3 rounded-xl shadow-sm hover:scale-105 transition-all"
        >
          Enviar otro mensaje
        </button>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-6 text-left">
      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label
            htmlFor="name"
            className="text-[10px] font-black uppercase tracking-[0.2em] text-main-gray ml-1"
          >
            Nombre Completo
          </label>
          <input
            id="name"
            name="name"
            type="text"
            className={`w-full bg-white border ${state.errors?.name ? "border-rose-500 ring-4 ring-rose-500/5" : "border-pink-50"} rounded-2xl px-6 py-4 text-sm focus:outline-none focus:border-primary/50 focus:ring-4 focus:ring-primary/5 transition-all shadow-sm`}
            placeholder="Jane Doe"
          />
          {state.errors?.name && (
            <p className="text-[10px] font-bold text-rose-500 ml-1">{state.errors.name[0]}</p>
          )}
        </div>
        <div className="space-y-2">
          <label
            htmlFor="email"
            className="text-[10px] font-black uppercase tracking-[0.2em] text-main-gray ml-1"
          >
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            className={`w-full bg-white border ${state.errors?.email ? "border-rose-500 ring-4 ring-rose-500/5" : "border-pink-50"} rounded-2xl px-6 py-4 text-sm focus:outline-none focus:border-primary/50 focus:ring-4 focus:ring-primary/5 transition-all shadow-sm`}
            placeholder="jane@prismapatin.cl"
          />
          {state.errors?.email && (
            <p className="text-[10px] font-bold text-rose-500 ml-1">{state.errors.email[0]}</p>
          )}
        </div>
      </div>
      <div className="space-y-2">
        <label
          htmlFor="message"
          className="text-[10px] font-black uppercase tracking-[0.2em] text-main-gray ml-1"
        >
          Tu Mensaje
        </label>
        <textarea
          id="message"
          name="message"
          rows={5}
          className={`w-full bg-white border ${state.errors?.message ? "border-rose-500 ring-4 ring-rose-500/5" : "border-pink-50"} rounded-2xl px-6 py-4 text-sm focus:outline-none focus:border-primary/50 focus:ring-4 focus:ring-primary/5 transition-all shadow-sm resize-none`}
          placeholder="¿En qué podemos ayudarte?"
        ></textarea>
        {state.errors?.message && (
          <p className="text-[10px] font-bold text-rose-500 ml-1">{state.errors.message[0]}</p>
        )}
      </div>

      {state.errors?.form && (
        <div className="bg-rose-50 p-4 rounded-xl border border-rose-100 text-rose-600 text-xs font-bold">
          {state.errors.form[0]}
        </div>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="w-full bg-gradient-to-r from-primary to-secondary text-white font-black py-5 rounded-2xl transition-all shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 relative overflow-hidden group"
      >
        <span className="relative z-10">{isPending ? "ENVIANDO..." : "ENVIAR MENSAJE →"}</span>
        {!isPending && (
          <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
        )}
      </button>
    </form>
  );
}
