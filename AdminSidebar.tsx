"use client";

import React from "react";

interface NavItem {
  label: string;
  href: string;
  badge?: string;
}

interface AdminSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  activePath?: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Genel Bakış", href: "/admin" },
  { label: "Seriler / Mangalar", href: "/admin/series" },
  { label: "Bölüm Yükleme", href: "/admin/chapters" },
  { label: "Çizerler & Ekipler", href: "/admin/artists" },
  { label: "Kullanıcılar", href: "/admin/users" },
  { label: "Yorum Moderasyonu", href: "/admin/comments", badge: "0" },
  { label: "Ayarlar", href: "/admin/settings" },
];

export default function AdminSidebar({
  isOpen,
  onClose,
  activePath = "/admin",
}: AdminSidebarProps) {
  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-800 bg-slate-900 transition-transform duration-200 ease-in-out lg:static lg:translate-x-0 ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      {/* Marka / Logo Alanı */}
      <div className="flex h-16 items-center justify-between border-b border-slate-800 px-5">
        <a href="/admin" className="text-lg font-bold tracking-tight text-white">
          Manga<span className="text-indigo-400">Admin</span>
        </a>
        <button
          type="button"
          onClick={onClose}
          className="rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
          aria-label="Menüyü kapat"
        >
          ✕
        </button>
      </div>

      {/* Menü Bağlantıları */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {NAV_ITEMS.map((item) => {
          const isActive = activePath === item.href;
          return (
            <a
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-indigo-600/20 text-indigo-300"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <span>{item.label}</span>
              {item.badge !== undefined && (
                <span className="rounded-full bg-slate-800 px-2 py-0.5 text-xs text-slate-300">
                  {item.badge}
                </span>
              )}
            </a>
          );
        })}
      </nav>

      {/* Alt Bilgi / Çıkış */}
      <div className="border-t border-slate-800 p-4">
        <a
          href="/"
          className="block w-full rounded-lg border border-slate-700 px-3 py-2 text-center text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
        >
          Siteye Dön
        </a>
      </div>
    </aside>
  );
}
