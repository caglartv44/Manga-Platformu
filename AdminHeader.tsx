"use client";

import React from "react";

interface AdminHeaderProps {
  title: string;
  onMenuClick: () => void;
  userName?: string;
}

export default function AdminHeader({
  title,
  onMenuClick,
  userName = "Yönetici",
}: AdminHeaderProps) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-800 bg-slate-900/90 px-4 backdrop-blur sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-md p-2 text-slate-300 hover:bg-slate-800 hover:text-white lg:hidden"
          aria-label="Menüyü aç"
        >
          ☰
        </button>
        <h1 className="text-lg font-semibold text-white truncate">{title}</h1>
      </div>

      {/* Sağ Üst Aksiyonlar */}
      <div className="flex items-center gap-3">
        <input
          type="search"
          placeholder="Seri veya bölüm ara..."
          className="hidden w-56 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-sm text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none sm:block"
        />

        <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
            {userName.charAt(0).toUpperCase()}
          </div>
          <span className="hidden text-sm font-medium text-slate-200 sm:inline">
            {userName}
          </span>
        </div>
      </div>
    </header>
  );
}
