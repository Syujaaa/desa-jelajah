import { createClient } from "@/lib/supabase/server";
import BookingManager from "@/components/BookingManager";

export const dynamic = "force-dynamic";

export default async function BookingPage() {
  const supabase = await createClient();

  const [
    { data: paketList },
    { data: wisatawanList },
    { data: pemanduList },
    { data: homestayList },
    { data: bookingList },
  ] = await Promise.all([
    supabase
      .from("paket_wisata")
      .select(
        "id_paket, nama_paket, durasi_hari, harga_total, desa(nama_desa), paket_aktivitas(id_aktivitas, aktivitas(nama_aktivitas, aturan_kuota(kapasitas_dasar, pengali_musim, tutup_mulai, tutup_selesai, alasan_konservasi)))"
      )
      .order("id_paket"),
    supabase.from("wisatawan").select("id_wisatawan, nama, email, no_hp").order("id_wisatawan"),
    supabase
      .from("pemandu")
      .select("id_pemandu, tarif_harian, warga(nama)")
      .order("id_pemandu"),
    supabase
      .from("homestay")
      .select("id_homestay, nama_homestay, kapasitas, harga_malam")
      .order("id_homestay"),
    supabase
      .from("booking")
      .select(
        "id_booking, tgl_kunjungan, jml_peserta, total_bayar, status_bayar, dibuat_pada, paket_wisata(nama_paket, desa(nama_desa)), wisatawan(nama, email), pemandu(warga(nama)), booking_homestay(id_homestay, check_in, check_out, homestay(nama_homestay))"
      )
      .order("id_booking", { ascending: false }),
  ]);

  return (
    <BookingManager
      paketList={(paketList ?? []) as never}
      wisatawanList={wisatawanList ?? []}
      pemanduList={(pemanduList ?? []) as never}
      homestayList={homestayList ?? []}
      bookingList={(bookingList ?? []) as never}
    />
  );
}
