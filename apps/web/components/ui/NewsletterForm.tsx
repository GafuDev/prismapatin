"use client";

import React, { useActionState } from "react";
import { subscribeNewsletter, type NewsletterState } from "../../app/actions/newsletter-action";

const initialState: NewsletterState = {};

export default function NewsletterForm() {
  const [state, formAction, isPending] = useActionState(subscribeNewsletter, initialState);

  if (state.success) {
    return (
      <div className="text-primary text-xs font-bold animate-in fade-in slide-in-from-left-2">
        ¡Gracias por suscribirte! ✨
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <form action={formAction} className="flex gap-2">
        <input
          name="email"
          type="email"
          placeholder="Tu email"
          className={`bg-white/5 border ${state.error ? 'border-rose-500' : 'border-white/10'} rounded-xl px-4 py-3 text-sm w-full focus:outline-none focus:border-primary/50 transition-all text-white`}
          aria-label="Email para newsletter"
          disabled={isPending}
        />
        <button
          type="submit"
          disabled={isPending}
          className="bg-primary hover:bg-primary/90 text-white px-5 py-3 rounded-xl text-sm font-black transition-all shrink-0 shadow-lg shadow-primary/20 active:scale-95 disabled:opacity-50"
        >
          {isPending ? "..." : "OK"}
        </button>
      </form>
      {state.error && (
        <p className="text-[10px] font-bold text-rose-500 ml-1">{state.error}</p>
      )}
    </div>
  );
}
