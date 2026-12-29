"use client";

import React from "react";
import AdminLayout from "./AdminLayout";

interface MetricCard {
  label: string;
  value: string;
  change: string;
  trend: "up" | "down" | "neutral";
}

interface RecentActivity {
  id: string;
  title: string;
  action: string;
  timestamp: string;
}

// TODO: Gerçek verileri API'den (/api/admin/metrics) çekin
const MOCK_METRICS: MetricCard[] = [
  { label: "Toplam Seri / Manga", value: "0", change: "0 bu ay", trend: "neutral" },
  { label: "Toplam Bölüm", value: "0", change: "0 bu hafta", trend: "neutral" },
  { label: "Günlük Okunma", value: "0", change: "%0", trend: "neutral" },
  { label: "Kayıtlı Kullanıcı", value: "0", change: "0 yeni", trend: "neutral" },
  { label: "Bekleyen Yorum", value: "0", change: "Moderasyon bekliyor", trend: "neutral" },
];

const MOCK_ACTIVITIES: RecentActivity[] = [
  {
    id: "1",
    title: "Örnek Manga Serisi",
    action: "Taslak olarak oluşturuldu",
    timestamp: "Az önce",
  },
];

export default function AdminDashboard() {
  return (
    <AdminLayout pageTitle="Genel Bakış">
      <div className="space-y-6">
        {/* Üst Metrik Kartları */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {MOCK_METRICS.map((metric) => (
            <div
              key={metric.label}
              className="rounded-xl border border-slate-800 bg-slate-900 p-5"
            >
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                {metric.label}
              </p>
              <p className="mt-2 text-2xl font-bold text-white">{metric.value}</p>
              <p
                className={`mt-1 text-xs ${
                  metric.trend === "up"
                    ? "text-emerald-400"
                    : metric.trend === "down"
                      ? "text-rose-400"
                      : "text-slate-400"
                }`}
              >
                {metric.change}
              </p>
            </div>
          ))}
        </section>

        {/* Orta Grid: Okunma Grafiği İskeleti & Son Aktiviteler */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Grafik Alanı */}
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-5 lg:col-span-2">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-white">
                Okunma İstatistikleri (Son 7 Gün)
              </h2>
              <select
                className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-slate-300 focus:border-indigo-500 focus:outline-none"
                defaultValue="7d"
              >
                <option value="7d">Son 7 Gün</option>
                <option value="30d">Son 30 Gün</option>
                <option value="90d">Son 90 Gün</option>
              </select>
            </div>
            <div className="mt-4 flex h-64 items-center justify-center rounded-lg border border-dashed border-slate-700 bg-slate-950/50 text-sm text-slate-500">
              {/* TODO: Recharts / Chart.js grafiğini buraya bağlayın */}
              Grafik bileşeni alanı
            </div>
          </div>

          {/* Son Aktiviteler */}
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
            <h2 className="text-base font-semibold text-white">Son Aktiviteler</h2>
            <ul className="mt-4 space-y-3">
              {MOCK_ACTIVITIES.map((item) => (
                <li
                  key={item.id}
                  className="rounded-lg border border-slate-800 bg-slate-950/60 p-3"
                >
                  <p className="text-sm font-medium text-slate-100">{item.title}</p>
                  <div className="mt-1 flex items-center justify-between text-xs text-slate-400">
                    <span>{item.action}</span>
                    <span>{item.timestamp}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Hızlı Aksiyonlar */}
        <section className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <h2 className="text-base font-semibold text-white">Hızlı Aksiyonlar</h2>
          <div className="mt-4 flex flex-wrap gap-3">
            <a
              href="/admin/series"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
            >
              + Yeni Manga Ekle
            </a>
            <a
              href="/admin/chapters"
              className="rounded-lg border border-slate-700 bg-slate-950 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800"
            >
              Bölüm Yükle
            </a>
            <a
              href="/admin/comments"
              className="rounded-lg border border-slate-700 bg-slate-950 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800"
            >
              Yorumları İncele
            </a>
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}
