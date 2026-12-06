import { createClient } from "@/lib/supabase/server";
import KeuanganManager from "@/components/KeuanganManager";

export const dynamic = "force-dynamic";

export default async function KeuanganPage() {
  const supabase = await createClient();

  const [
    { data: bookingList },
    { data: kasList },
    { data: wargaList },
    { data: bagiHasilList },
    { data: ulasanList },
  ] = await Promise.all([
    supabase
      .from("booking")
      .select(
        "id_booking, total_bayar, tgl_kunjungan, status_bayar, wisatawan(nama), paket_wisata(nama_paket, desa(nama_desa))"
      )
      .order("id_booking", { ascending: false }),
    supabase.from("kas_desa").select("id_kas, saldo, desa(nama_desa)").order("id_kas"),
    supabase.from("warga").select("id_warga, nama, peran").order("id_warga"),
    supabase
      .from("bagi_hasil")
      .select(
        "id_bagi, id_booking, peran, persen, nominal, kas_desa(desa(nama_desa)), warga(nama), booking(paket_wisata(nama_paket), wisatawan(nama))"
      )
      .order("id_bagi", { ascending: false }),
    supabase
      .from("ulasan")
      .select(
        "id_ulasan, id_booking, rating, komentar, dibuat_pada, booking(paket_wisata(nama_paket), wisatawan(nama))"
      )
      .order("id_ulasan", { ascending: false }),
  ]);

  return (
    <KeuanganManager
      bookingList={(bookingList ?? []) as never}
      kasList={(kasList ?? []) as never}
      wargaList={wargaList ?? []}
      bagiHasilList={(bagiHasilList ?? []) as never}
      ulasanList={(ulasanList ?? []) as never}
    />
  );
}
