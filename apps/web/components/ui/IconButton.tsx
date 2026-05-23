"use client";

import React from "react";

interface IconButtonProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export default function IconButton({ children, className = "", onClick }: IconButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 shadow-sm border border-gray-100 ${className}`}
    >
      {children}
    </button>
  );
}
