"use client";

import React, { useEffect, useState } from "react";
import AdminLayout from "./AdminLayout";
import { supabase } from "./supabase";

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

export default function AdminDashboard() {
  const [metrics, setMetrics] = useState<MetricCard[]>([]);
  const [activities, setActivities] = useState<RecentActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadDashboard() {
      setLoading(true);
      setError(null);
      try {
        const [mangasRes, chaptersRes, profilesRes, pendingCommentsRes, recentMangasRes] =
          await Promise.all([
            supabase.from("mangas").select("id", { count: "exact", head: true }),
            supabase.from("chapters").select("id", { count: "exact", head: true }),
            supabase.from("profiles").select("id", { count: "exact", head: true }),
            supabase
              .from("comments")
              .select("id", { count: "exact", head: true })
              .eq("status", "pending"),
            supabase
              .from("mangas")
              .select("id, title, status, updated_at")
              .order("updated_at", { ascending: false })
              .limit(5),
          ]);

        if (mangasRes.error) throw mangasRes.error;
        if (chaptersRes.error) throw chaptersRes.error;
        if (profilesRes.error) throw profilesRes.error;
        if (pendingCommentsRes.error) throw pendingCommentsRes.error;
        if (recentMangasRes.error) throw recentMangasRes.error;

        setMetrics([
          {
            label: "Toplam Seri / Manga",
            value: String(mangasRes.count ?? 0),
            change: "Canlı Supabase verisi",
            trend: "neutral",
          },
          {
            label: "Toplam Bölüm",
            value: String(chaptersRes.count ?? 0),
            change: "Canlı Supabase verisi",
            trend: "neutral",
          },
          {
            label: "Kayıtlı Kullanıcı",
            value: String(profilesRes.count ?? 0),
            change: "Canlı Supabase verisi",
            trend: "neutral",
          },
          {
            label: "Bekleyen Yorum",
            value: String(pendingCommentsRes.count ?? 0),
            change: "Moderasyon bekliyor",
            trend: (pendingCommentsRes.count ?? 0) > 0 ? "up" : "neutral",
          },
        ]);

        setActivities(
          (recentMangasRes.data ?? []).map((row) => ({
            id: row.id,
            title: row.title,
            action: `Durum: ${row.status}`,
            timestamp: row.updated_at.slice(0, 10),
          }))
        );
      } catch (err) {
        setError(err instanceof Error ? err.message : "Veriler yüklenemedi.");
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  return (
    <AdminLayout pageTitle="Genel Bakış">
      <div className="space-y-6">
        {error && (
          <div className="rounded-lg border border-rose-800 bg-rose-950/60 p-4 text-sm text-rose-200">
            {error}
          </div>
        )}

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {loading
            ? Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-28 animate-pulse rounded-xl border border-slate-800 bg-slate-900"
                />
              ))
            : metrics.map((metric) => (
                <div
                  key={metric.label}
                  className="rounded-xl border border-slate-800 bg-slate-900 p-5"
                >
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                    {metric.label}
                  </p>
                  <p className="mt-2 text-2xl font-bold text-white">{metric.value}</p>
                  <p className="mt-1 text-xs text-slate-400">{metric.change}</p>
                </div>
              ))}
        </section>

        <section className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <h2 className="text-base font-semibold text-white">Son Aktiviteler</h2>
          {loading ? (
            <p className="mt-4 text-sm text-slate-400">Yükleniyor...</p>
          ) : activities.length === 0 ? (
            <p className="mt-4 text-sm text-slate-400">Henüz kayıtlı aktivite yok.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {activities.map((item) => (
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
          )}
        </section>
      </div>
    </AdminLayout>
  );
}
