"use client";

import React from "react";

export default function NewsletterForm() {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Lógica futura de newsletter
  };

  return (
    <form className="flex gap-2" onSubmit={handleSubmit}>
      <input
        type="email"
        placeholder="Tu email"
        className="bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm w-full focus:outline-none focus:border-primary/50 transition-colors text-white"
        aria-label="Email para newsletter"
        required
      />
      <button
        type="submit"
        className="bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors shrink-0"
      >
        Ok
      </button>
    </form>
  );
}
