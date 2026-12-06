import { createClient } from "@/lib/supabase/server";
import PaketManager from "@/components/PaketManager";

export const dynamic = "force-dynamic";

export default async function PaketPage() {
  const supabase = await createClient();

  const [
    { data: desaList },
    { data: kategoriList },
    { data: aktivitasList },
    { data: paketList },
  ] = await Promise.all([
    supabase.from("desa").select("id_desa, nama_desa").order("id_desa"),
    supabase.from("kategori").select("id_kategori, nama_kategori").order("id_kategori"),
    supabase
      .from("aktivitas")
      .select(
        "id_aktivitas, nama_aktivitas, durasi_jam, harga, tingkat_kesulitan, min_umur, aktivitas_kategori(id_kategori, kategori(nama_kategori)), aturan_kuota(id_aturan, id_aktivitas, kapasitas_dasar, pengali_musim, tutup_mulai, tutup_selesai, alasan_konservasi)"
      )
      .order("id_aktivitas"),
    supabase
      .from("paket_wisata")
      .select(
        "id_paket, id_desa, nama_paket, durasi_hari, harga_total, desa(nama_desa), paket_aktivitas(id_aktivitas, urutan, aktivitas(nama_aktivitas, harga))"
      )
      .order("id_paket"),
  ]);

  return (
    <PaketManager
      desaList={desaList ?? []}
      kategoriList={kategoriList ?? []}
      aktivitasList={aktivitasList ?? []}
      paketList={paketList ?? []}
    />
  );
}
