import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    "NEXT_PUBLIC_SUPABASE_URL ve NEXT_PUBLIC_SUPABASE_ANON_KEY ortam degiskenleri tanimli olmalidir."
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type MangaStatus = "Devam Ediyor" | "Tamamlandı" | "Ara Verdi" | "Taslak";

export interface MangaRow {
  id: string;
  title: string;
  slug: string;
  author: string;
  status: MangaStatus;
  genres: string[];
  chapter_count: number;
  cover_url: string | null;
  description: string | null;
  created_at: string;
  updated_at: string;
}
