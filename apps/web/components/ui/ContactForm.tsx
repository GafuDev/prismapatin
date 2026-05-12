"use client";

import React, { useState } from "react";

export default function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    
    // Simulación de envío
    setTimeout(() => {
      setStatus("sent");
    }, 1500);
  };

  if (status === "sent") {
    return (
      <div className="bg-green-50 text-green-700 p-8 rounded-3xl border border-green-100 text-center animate-in fade-in zoom-in duration-500">
        <h3 className="font-bold text-xl mb-2">¡Mensaje enviado!</h3>
        <p>Te contactaremos muy pronto para resolver tus dudas.</p>
        <button 
          onClick={() => setStatus("idle")}
          className="mt-4 text-sm font-bold underline"
        >
          Enviar otro mensaje
        </button>
      </div>
    );
  }

  return (
    <form className="space-y-4 text-left" onSubmit={handleSubmit}>
      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label htmlFor="name" className="text-xs font-bold uppercase tracking-widest text-main-gray">Nombre</label>
          <input
            id="name"
            type="text"
            className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary/50 transition-colors"
            placeholder="Tu nombre completo"
            required
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="email" className="text-xs font-bold uppercase tracking-widest text-main-gray">Email</label>
          <input
            id="email"
            type="email"
            className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary/50 transition-colors"
            placeholder="tu@email.com"
            required
          />
        </div>
      </div>
      <div className="space-y-2">
        <label htmlFor="message" className="text-xs font-bold uppercase tracking-widest text-main-gray">Mensaje</label>
        <textarea
          id="message"
          rows={4}
          className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary/50 transition-colors resize-none"
          placeholder="¿En qué podemos ayudarte?"
          required
        ></textarea>
      </div>
      <button
        type="submit"
        disabled={status === "sending"}
        className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-primary/20 disabled:opacity-50"
      >
        {status === "sending" ? "Enviando..." : "Enviar Mensaje"}
      </button>
    </form>
  );
}
