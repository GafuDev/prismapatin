"use client";

import React from "react";

interface ProgressItemProps {
  label: string;
  value: number;
}

const ProgressItem = ({ label, value }: ProgressItemProps) => (
  <div className="space-y-2">
    <div className="flex justify-between items-center text-sm font-medium">
      <span className="text-main-gray">{label}</span>
      <span className="text-main-black">{value}%</span>
    </div>
    <div className="h-3 w-full bg-gray-100 rounded-full overflow-hidden">
      <div 
        className="h-full bg-primary rounded-full transition-all duration-1000 ease-out" 
        style={{ width: `${value}%` }} 
      />
    </div>
  </div>
);

export default function CardProgreso() {
  const stats = [
    { label: "Técnica", value: 85 },
    { label: "Expresión", value: 70 },
    { label: "Fuerza", value: 60 },
    { label: "Confianza", value: 90 },
  ];

  return (
    <div className="bg-white p-8 rounded-4xl shadow-xl shadow-black/5 border border-gray-50 flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-bold text-main-black">Tu progreso nos mueve</h3>
        <div className="w-10 h-10 rounded-xl bg-pink-50 flex items-center justify-center text-primary">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        </div>
      </div>
      <div className="space-y-5">
        {stats.map((stat) => (
          <ProgressItem key={stat.label} label={stat.label} value={stat.value} />
        ))}
      </div>
    </div>
  );
}
