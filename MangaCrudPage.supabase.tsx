"use client";

import React, { useEffect, useMemo, useState } from "react";
import AdminLayout from "./AdminLayout";
import { supabase, MangaRow, MangaStatus } from "./supabase";

export interface MangaItem {
  id: string;
  title: string;
  slug: string;
  author: string;
  status: MangaStatus;
  genres: string[];
  chapterCount: number;
  coverUrl?: string;
  description?: string;
  updatedAt: string;
}

interface MangaFormState {
  title: string;
  slug: string;
  author: string;
  status: MangaStatus;
  genresText: string;
  coverUrl: string;
  description: string;
}

const EMPTY_FORM: MangaFormState = {
  title: "",
  slug: "",
  author: "",
  status: "Taslak",
  genresText: "",
  coverUrl: "",
  description: "",
};

const STATUS_OPTIONS: MangaStatus[] = [
  "Devam Ediyor",
  "Tamamlandı",
  "Ara Verdi",
  "Taslak",
];

function mapRowToItem(row: MangaRow): MangaItem {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    author: row.author,
    status: row.status,
    genres: row.genres ?? [],
    chapterCount: row.chapter_count ?? 0,
    coverUrl: row.cover_url ?? undefined,
    description: row.description ?? undefined,
    updatedAt: row.updated_at.slice(0, 10),
  };
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-");
}

export default function MangaCrudPage() {
  const [mangas, setMangas] = useState<MangaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<MangaFormState>(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<MangaItem | null>(null);

  useEffect(() => {
    async function loadMangas() {
      setLoading(true);
      setError(null);
      const { data, error: fetchError } = await supabase
        .from("mangas")
        .select("*")
        .order("updated_at", { ascending: false });

      if (fetchError) {
        setError(fetchError.message);
      } else {
        setMangas((data as MangaRow[]).map(mapRowToItem));
      }
      setLoading(false);
    }
    loadMangas();
  }, []);

  const filteredMangas = useMemo(() => {
    return mangas.filter((item) => {
      const matchesSearch =
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.author.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === "ALL" || item.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [mangas, searchQuery, statusFilter]);

  function openCreateModal() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setIsFormOpen(true);
  }

  function openEditModal(item: MangaItem) {
    setEditingId(item.id);
    setForm({
      title: item.title,
      slug: item.slug,
      author: item.author,
      status: item.status,
      genresText: item.genres.join(", "),
      coverUrl: item.coverUrl ?? "",
      description: item.description ?? "",
    });
    setIsFormOpen(true);
  }

  function closeFormModal() {
    setIsFormOpen(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const payload = {
      title: form.title.trim(),
      slug: form.slug.trim() || slugify(form.title),
      author: form.author.trim(),
      status: form.status,
      genres: form.genresText
        .split(",")
        .map((g) => g.trim())
        .filter(Boolean),
      cover_url: form.coverUrl.trim() || null,
      description: form.description.trim() || null,
    };

    if (editingId) {
      const { data, error: updateError } = await supabase
        .from("mangas")
        .update(payload)
        .eq("id", editingId)
        .select("*")
        .single();

      if (updateError) {
        setError(updateError.message);
      } else if (data) {
        const updated = mapRowToItem(data as MangaRow);
        setMangas((prev) => prev.map((m) => (m.id === editingId ? updated : m)));
        closeFormModal();
      }
    } else {
      const { data, error: insertError } = await supabase
        .from("mangas")
        .insert(payload)
        .select("*")
        .single();

      if (insertError) {
        setError(insertError.message);
      } else if (data) {
        const created = mapRowToItem(data as MangaRow);
        setMangas((prev) => [created, ...prev]);
        closeFormModal();
      }
    }

    setSaving(false);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setError(null);

    const { error: deleteError } = await supabase
      .from("mangas")
      .delete()
      .eq("id", deleteTarget.id);

    if (deleteError) {
      setError(deleteError.message);
    } else {
      setMangas((prev) => prev.filter((m) => m.id !== deleteTarget.id));
    }
    setDeleteTarget(null);
  }

  return (
    <AdminLayout pageTitle="Seriler / Mangalar">
      <div className="space-y-6">
        {error && (
          <div className="rounded-lg border border-rose-800 bg-rose-950/60 p-4 text-sm text-rose-200">
            {error}
          </div>
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 flex-wrap gap-3">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Manga adı veya çizer ara..."
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none sm:w-72"
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-200 focus:border-indigo-500 focus:outline-none"
            >
              <option value="ALL">Tüm Durumlar</option>
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={openCreateModal}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
          >
            + Yeni Manga Ekle
          </button>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-800 bg-slate-950/60 text-xs uppercase text-slate-400">
              <tr>
                <th className="px-4 py-3">Seri Adı</th>
                <th className="px-4 py-3">Çizer / Yazar</th>
                <th className="px-4 py-3">Türler</th>
                <th className="px-4 py-3">Durum</th>
                <th className="px-4 py-3">Bölüm</th>
                <th className="px-4 py-3">Güncelleme</th>
                <th className="px-4 py-3 text-right">İşlemler</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                    Yükleniyor...
                  </td>
                </tr>
              ) : filteredMangas.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                    Kayıtlı manga bulunamadı.
                  </td>
                </tr>
              ) : (
                filteredMangas.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-800/40">
                    <td className="px-4 py-3 font-medium text-white">
                      {item.title}
                      <div className="text-xs font-normal text-slate-500">/{item.slug}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-300">{item.author}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {item.genres.map((genre) => (
                          <span
                            key={genre}
                            className="rounded bg-slate-800 px-2 py-0.5 text-xs text-slate-300"
                          >
                            {genre}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-indigo-600/20 px-2.5 py-0.5 text-xs font-medium text-indigo-300">
                        {item.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-300">{item.chapterCount}</td>
                    <td className="px-4 py-3 text-slate-400">{item.updatedAt}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          className="rounded-md border border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-slate-800"
                        >
                          Düzenle
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          className="rounded-md border border-rose-800/70 px-2.5 py-1 text-xs font-medium text-rose-400 hover:bg-rose-950/60"
                        >
                          Sil
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-lg rounded-xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="text-lg font-semibold text-white">
              {editingId ? "Mangayı Düzenle" : "Yeni Manga Ekle"}
            </h2>
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400">Seri Adı *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      title: e.target.value,
                      slug: editingId ? prev.slug : slugify(e.target.value),
                    }))
                  }
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-400">Slug</label>
                  <input
                    type="text"
                    value={form.slug}
                    onChange={(e) => setForm((prev) => ({ ...prev, slug: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400">Çizer / Yazar *</label>
                  <input
                    type="text"
                    required
                    value={form.author}
                    onChange={(e) => setForm((prev) => ({ ...prev, author: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-400">Durum</label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, status: e.target.value as MangaStatus }))
                    }
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  >
                    {STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400">
                    Türler (virgülle ayırın)
                  </label>
                  <input
                    type="text"
                    placeholder="Aksiyon, Fantastik"
                    value={form.genresText}
                    onChange={(e) => setForm((prev) => ({ ...prev, genresText: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400">Kapak Görseli URL</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={form.coverUrl}
                  onChange={(e) => setForm((prev) => ({ ...prev, coverUrl: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400">Açıklama</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeFormModal}
                  className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
                >
                  {saving ? "Kaydediliyor..." : editingId ? "Güncelle" : "Kaydet"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-sm rounded-xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="text-lg font-semibold text-white">Mangayı Sil</h2>
            <p className="mt-2 text-sm text-slate-300">
              <span className="font-semibold text-white">{deleteTarget.title}</span> serisini
              silmek istediğinize emin misiniz? Bu işlem geri alınamaz.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800"
              >
                Vazgeç
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-500"
              >
                Evet, Sil
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
