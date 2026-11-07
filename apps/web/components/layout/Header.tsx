"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";

const navLinks = [
  { name: "Inicio", href: "/" },
  { name: "Nosotros", href: "/nosotros" },
  { name: "Clases", href: "/clases" },
  { name: "Blog", href: "/blog" },
  { name: "Galería", href: "/galeria" },
  { name: "Contacto", href: "/contacto" }
];

export default function Header() {
  const { status } = useSession();
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  return (
    <header className="fixed top-6 left-1/2 -translate-x-1/2 w-[90%] max-w-6xl z-50">
      <nav className="bg-white/85 backdrop-blur-xl border border-white/70 shadow-lg rounded-full px-6 py-3 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-white font-bold text-xl">
            P
          </div>
          <span className="font-bold text-main-black tracking-tight text-xl uppercase">Prisma</span>
        </Link>

        {/* Desktop Menu */}
        <ul className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => (
            <li key={link.name}>
              <Link
                href={link.href}
                className="text-main-gray hover:text-primary font-medium transition-colors duration-300 text-sm"
              >
                {link.name}
              </Link>
            </li>
          ))}
        </ul>

        {/* Action Button */}
        <div className="hidden md:block">
          {status === "authenticated" ? (
            <Link
              href="/dashboard"
              className="bg-primary text-white px-6 py-2.5 rounded-full font-semibold hover:opacity-90 transition-all transform hover:-translate-y-0.5 shadow-md shadow-primary/20"
            >
              Panel
            </Link>
          ) : (
            <Link
              href="/api/auth/signin"
              className="bg-primary text-white px-6 py-2.5 rounded-full font-semibold hover:opacity-90 transition-all transform hover:-translate-y-0.5 shadow-md shadow-primary/20"
            >
              Entrar
            </Link>
          )}
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          className="md:hidden text-main-black p-2"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Toggle menu"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            {isOpen ? (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            ) : (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16m-7 6h7"
              />
            )}
          </svg>
        </button>
      </nav>

      {/* Mobile Menu Overlay */}
      {isOpen && (
        <div className="absolute top-20 left-0 w-full bg-white/95 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl p-6 md:hidden flex flex-col gap-4 animate-in slide-in-from-top-4 duration-300">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="text-main-black font-semibold text-lg py-2 border-b border-gray-100"
              onClick={() => setIsOpen(false)}
            >
              {link.name}
            </Link>
          ))}
          {status === "authenticated" ? (
            <Link
              href="/dashboard"
              className="bg-primary text-white px-6 py-3 rounded-xl font-bold text-center mt-2"
              onClick={() => setIsOpen(false)}
            >
              Panel de Control
            </Link>
          ) : (
            <Link
              href="/auth/login"
              className="bg-primary text-white px-6 py-3 rounded-xl font-bold text-center mt-2"
              onClick={() => setIsOpen(false)}
            >
              Iniciar Sesión
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
