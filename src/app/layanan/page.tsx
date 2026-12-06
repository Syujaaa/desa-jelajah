import { createClient } from "@/lib/supabase/server";
import LayananManager from "@/components/LayananManager";

export const dynamic = "force-dynamic";

export default async function LayananPage() {
  const supabase = await createClient();

  const [
    { data: wargaList },
    { data: homestayList },
    { data: pemanduList },
    { data: aktivitasList },
  ] = await Promise.all([
    supabase
      .from("warga")
      .select("id_warga, nama, peran, desa(nama_desa)")
      .order("id_warga"),
    supabase
      .from("homestay")
      .select("id_homestay, id_warga, nama_homestay, kapasitas, harga_malam, warga(nama, no_hp, desa(nama_desa))")
      .order("id_homestay"),
    supabase
      .from("pemandu")
      .select(
        "id_pemandu, id_warga, deskripsi, bahasa, tarif_harian, warga(nama, no_hp, desa(nama_desa)), pemandu_aktivitas(id_aktivitas, level_keahlian, aktivitas(nama_aktivitas))"
      )
      .order("id_pemandu"),
    supabase.from("aktivitas").select("id_aktivitas, nama_aktivitas").order("id_aktivitas"),
  ]);

  return (
    <LayananManager
      wargaList={wargaList ?? []}
      homestayList={(homestayList ?? []) as never}
      pemanduList={(pemanduList ?? []) as never}
      aktivitasList={aktivitasList ?? []}
    />
  );
}
