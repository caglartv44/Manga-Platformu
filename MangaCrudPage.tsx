"use client";

import React, { useMemo, useState } from "react";
import AdminLayout from "./AdminLayout";

export type MangaStatus = "Devam Ediyor" | "Tamamlandı" | "Ara Verdi" | "Taslak";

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

// TODO: Gerçek verileri API'den (/api/admin/series) yükleyin
const INITIAL_MANGAS: MangaItem[] = [
  {
    id: "m-1",
    title: "Örnek Manga Serisi",
    slug: "ornek-manga-serisi",
    author: "Örnek Çizer",
    status: "Devam Ediyor",
    genres: ["Aksiyon", "Fantastik"],
    chapterCount: 12,
    description: "Örnek açıklama metni.",
    updatedAt: "2026-12-29",
  },
];

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-");
}

export default function MangaCrudPage() {
  const [mangas, setMangas] = useState<MangaItem[]>(INITIAL_MANGAS);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  // Ekle / Düzenle Modal State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<MangaFormState>(EMPTY_FORM);

  // Silme Onay Modal State
  const [deleteTarget, setDeleteTarget] = useState<MangaItem | null>(null);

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

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const genres = form.genresText
      .split(",")
      .map((g) => g.trim())
      .filter(Boolean);
    const today = new Date().toISOString().slice(0, 10);

    if (editingId) {
      // TODO: PUT /api/admin/series/:id çağrısı ekleyin
      setMangas((prev) =>
        prev.map((m) =>
          m.id === editingId
            ? {
                ...m,
                title: form.title.trim(),
                slug: form.slug.trim() || slugify(form.title),
                author: form.author.trim(),
                status: form.status,
                genres,
                coverUrl: form.coverUrl.trim() || undefined,
                description: form.description.trim() || undefined,
                updatedAt: today,
              }
            : m
        )
      );
    } else {
      // TODO: POST /api/admin/series çağrısı ekleyin
      const newItem: MangaItem = {
        id: `m-${Date.now()}`,
        title: form.title.trim(),
        slug: form.slug.trim() || slugify(form.title),
        author: form.author.trim(),
        status: form.status,
        genres,
        chapterCount: 0,
        coverUrl: form.coverUrl.trim() || undefined,
        description: form.description.trim() || undefined,
        updatedAt: today,
      };
      setMangas((prev) => [newItem, ...prev]);
    }

    closeFormModal();
  }

  function confirmDelete() {
    if (!deleteTarget) return;
    // TODO: DELETE /api/admin/series/:id çağrısı ekleyin
    setMangas((prev) => prev.filter((m) => m.id !== deleteTarget.id));
    setDeleteTarget(null);
  }

  return (
    <AdminLayout pageTitle="Seriler / Mangalar">
      <div className="space-y-6">
        {/* Araç Çubuğu: Arama, Filtre, Yeni Ekle */}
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

        {/* Manga Tablosu */}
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
              {filteredMangas.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-8 text-center text-slate-400"
                  >
                    Kayıtlı manga bulunamadı.
                  </td>
                </tr>
              ) : (
                filteredMangas.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-800/40">
                    <td className="px-4 py-3 font-medium text-white">
                      {item.title}
                      <div className="text-xs font-normal text-slate-500">
                        /{item.slug}
                      </div>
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
                    <td className="px-4 py-3 text-slate-300">
                      {item.chapterCount}
                    </td>
                    <td className="px-4 py-3 text-slate-400">
                      {item.updatedAt}
                    </td>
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

      {/* Ekle / Düzenle Modalı */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-lg rounded-xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="text-lg font-semibold text-white">
              {editingId ? "Mangayı Düzenle" : "Yeni Manga Ekle"}
            </h2>
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400">
                  Seri Adı *
                </label>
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
                  <label className="block text-xs font-medium text-slate-400">
                    Slug
                  </label>
                  <input
                    type="text"
                    value={form.slug}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, slug: e.target.value }))
                    }
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400">
                    Çizer / Yazar *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.author}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, author: e.target.value }))
                    }
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-400">
                    Durum
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        status: e.target.value as MangaStatus,
                      }))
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
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        genresText: e.target.value,
                      }))
                    }
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400">
                  Kapak Görseli URL
                </label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={form.coverUrl}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, coverUrl: e.target.value }))
                  }
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400">
                  Açıklama
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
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
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
                >
                  {editingId ? "Güncelle" : "Kaydet"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Silme Onay Modalı */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-sm rounded-xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="text-lg font-semibold text-white">Mangayı Sil</h2>
            <p className="mt-2 text-sm text-slate-300">
              <span className="font-semibold text-white">
                {deleteTarget.title}
              </span>{" "}
              serisini silmek istediğinize emin misiniz? Bu işlem geri alınamaz.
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
