"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";

interface PageHeroProps {
  title: string;
  subtitle?: string;
  breadcrumb: { name: string; href: string }[];
}

export default function PageHero({ title, subtitle, breadcrumb }: PageHeroProps) {
  return (
    <section className="relative pt-12 pb-16 md:pt-20 md:pb-24 overflow-hidden">
      <div className="absolute inset-0 bg-hero-pink/30 -z-10" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full">
        <div className="absolute top-10 right-10 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-10 left-10 w-96 h-96 bg-secondary/5 rounded-full blur-3xl" />
      </div>

      <motion.div
        className="max-w-7xl mx-auto px-6 md:px-12 relative z-10 text-center space-y-6"
        initial={false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1] }}
      >
        <nav className="flex justify-center items-center gap-2 text-xs font-bold uppercase tracking-widest text-main-gray/60">
          <Link href="/" className="hover:text-primary transition-colors">
            Inicio
          </Link>
          {breadcrumb.map((item, index) => (
            <React.Fragment key={item.href}>
              <span className="text-primary/30">/</span>
              <Link
                href={item.href}
                className={
                  index === breadcrumb.length - 1
                    ? "text-primary"
                    : "hover:text-primary transition-colors"
                }
              >
                {item.name}
              </Link>
            </React.Fragment>
          ))}
        </nav>

        <h1 className="text-4xl md:text-6xl font-black text-main-black tracking-tight leading-tight">
          {title}
        </h1>

        {subtitle && (
          <p className="text-main-gray text-lg md:text-xl max-w-2xl mx-auto leading-relaxed font-medium">
            {subtitle}
          </p>
        )}
      </motion.div>
    </section>
  );
}
