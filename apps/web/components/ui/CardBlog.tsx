"use client";

import React from "react";
import Link from "next/link";

interface CardBlogProps {
  date: string;
  description: string;
  image: string;
  imageUrl?: string | null;
  title: string;
  slug?: string;
}

export default function CardBlog({ date, description, image, imageUrl, title, slug }: CardBlogProps) {
  return (
    <div className="group bg-white rounded-4xl overflow-hidden border border-gray-100 hover:shadow-2xl hover:shadow-black/5 transition-all duration-500 hover:-translate-y-2">
      <div className="relative h-56 w-full overflow-hidden">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          />
        ) : (
          <>
            <div className="absolute inset-0 bg-gray-200 animate-pulse" />
            {/* Usamos un placeholder con gradiente si no hay imagen */}
            <div
              className={`absolute inset-0 bg-linear-to-br ${image} opacity-80 group-hover:scale-110 transition-transform duration-700`}
            />
          </>
        )}
      </div>
      <div className="p-6 space-y-3">
        <span className="text-xs font-semibold text-primary/80 tracking-wider uppercase">
          {date}
        </span>
        <h3 className="text-xl font-bold text-main-black group-hover:text-primary transition-colors duration-300">
          {title}
        </h3>
        <p className="text-main-gray text-sm leading-relaxed">{description}</p>
        <Link
          href={slug ? `/blog/${slug}` : "/blog"}
          className="inline-flex items-center gap-2 text-primary font-bold text-sm mt-4 hover:gap-3 transition-all"
        >
          Ver más
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M17 8l4 4m0 0l-4 4m4-4H3"
            />
          </svg>
        </Link>
      </div>
    </div>
  );
}
