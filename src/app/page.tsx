import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatDate, formatRupiah, getStatusBadgeClass } from "@/lib/format";
import {
  MapPin,
  Wallet,
  Compass,
  CalendarCheck,
  Star,
  AlertTriangle,
  ArrowRight,
  Users,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const supabase = await createClient();

  const [
    { data: desaList },
    { data: wargaList },
    { data: paketList },
    { data: aktivitasList },
    { data: bookingList },
    { data: aturanList },
    { data: bagiHasilList },
    { data: ulasanList },
  ] = await Promise.all([
    supabase.from("desa").select("id_desa, nama_desa, kabupaten, kas_desa(id_kas, saldo)").order("id_desa"),
    supabase.from("warga").select("id_warga"),
    supabase.from("paket_wisata").select("id_paket"),
    supabase.from("aktivitas").select("id_aktivitas"),
    supabase
      .from("booking")
      .select(
        "id_booking, tgl_kunjungan, jml_peserta, total_bayar, status_bayar, dibuat_pada, paket_wisata(nama_paket, desa(nama_desa)), wisatawan(nama), pemandu(warga(nama))"
      )
      .order("dibuat_pada", { ascending: false })
      .limit(6),
    supabase
      .from("aturan_kuota")
      .select("id_aturan, kapasitas_dasar, pengali_musim, tutup_mulai, tutup_selesai, alasan_konservasi, aktivitas(nama_aktivitas)")
      .order("id_aturan"),
    supabase.from("bagi_hasil").select("nominal, peran"),
    supabase
      .from("ulasan")
      .select("id_ulasan, rating, komentar, dibuat_pada, booking(paket_wisata(nama_paket), wisatawan(nama))")
      .order("dibuat_pada", { ascending: false })
      .limit(4),
  ]);

  const totalKas = (desaList ?? []).reduce((acc, d) => {
    const kas = Array.isArray(d.kas_desa) ? d.kas_desa[0] : d.kas_desa;
    return acc + Number(kas?.saldo ?? 0);
  }, 0);

  const totalTransaksiLunas = (bookingList ?? [])
    .filter((b) => b.status_bayar === "Lunas")
    .reduce((acc, b) => acc + Number(b.total_bayar ?? 0), 0);

  const totalBagiHasil = (bagiHasilList ?? []).reduce(
    (acc, item) => acc + Number(item.nominal ?? 0),
    0
  );

  const avgRating =
    ulasanList && ulasanList.length > 0
      ? (
          ulasanList.reduce((acc, u) => acc + u.rating, 0) / ulasanList.length
        ).toFixed(1)
      : "-";

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="rounded-2xl bg-gradient-to-br from-[#0f3d2c] via-[#14533b] to-[#1d6b4d] text-white p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-amber-400/20 text-amber-200 border border-amber-300/30">
              Sistem Basis Data Desa Wisata
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Ringkasan Operasional & Ekonomi Desa
            </h2>
            <p className="text-sm sm:text-base text-emerald-100/85">
              Pantau paket wisata, aturan kuota konservasi, ketersediaan homestay & pemandu,
              hingga transparansi bagi hasil ke kas desa dan warga secara real-time.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/booking"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 text-stone-950 font-semibold text-sm hover:bg-amber-300 transition-colors shadow-sm"
            >
              <CalendarCheck className="w-4 h-4" />
              Buat Booking Baru
            </Link>
            <Link
              href="/desa"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 text-white border border-white/20 font-medium text-sm hover:bg-white/20 transition-colors"
            >
              Kelola Desa & Kas
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white p-5 border border-stone-200/80 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-stone-500">
              Total Kas Desa
            </span>
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-stone-900">{formatRupiah(totalKas)}</p>
          <p className="mt-1 text-xs text-stone-500">
            Dari {desaList?.length ?? 0} desa wisata & {wargaList?.length ?? 0} warga terdaftar
          </p>
        </div>

        <div className="rounded-2xl bg-white p-5 border border-stone-200/80 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-stone-500">
              Paket & Aktivitas
            </span>
            <div className="p-2 rounded-lg bg-amber-50 text-amber-700">
              <Compass className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-stone-900">
            {paketList?.length ?? 0} Paket
          </p>
          <p className="mt-1 text-xs text-stone-500">
            Mencakup {aktivitasList?.length ?? 0} aktivitas terkurasi
          </p>
        </div>

        <div className="rounded-2xl bg-white p-5 border border-stone-200/80 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-stone-500">
              Transaksi Lunas
            </span>
            <div className="p-2 rounded-lg bg-sky-50 text-sky-700">
              <CalendarCheck className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-stone-900">
            {formatRupiah(totalTransaksiLunas)}
          </p>
          <p className="mt-1 text-xs text-stone-500">
            Total bagi hasil tersalur: {formatRupiah(totalBagiHasil)}
          </p>
        </div>

        <div className="rounded-2xl bg-white p-5 border border-stone-200/80 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-stone-500">
              Kepuasan Wisatawan
            </span>
            <div className="p-2 rounded-lg bg-yellow-50 text-yellow-600">
              <Star className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-stone-900">{avgRating} / 5.0</p>
          <p className="mt-1 text-xs text-stone-500">
            Berdasarkan {ulasanList?.length ?? 0} ulasan terbaru
          </p>
        </div>
      </section>

      {/* Main Grid: Recent Bookings & Conservation/Kas */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Recent Bookings */}
        <section className="xl:col-span-2 rounded-2xl bg-white border border-stone-200/80 shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-stone-100 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-stone-900">Booking Terbaru</h3>
              <p className="text-xs text-stone-500">
                Pemesanan paket wisata, pemandu, dan status pembayaran
              </p>
            </div>
            <Link
              href="/booking"
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1"
            >
              Lihat semua <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-stone-50/80 text-xs uppercase text-stone-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Wisatawan</th>
                  <th className="px-5 py-3 font-medium">Paket & Desa</th>
                  <th className="px-5 py-3 font-medium">Kunjungan</th>
                  <th className="px-5 py-3 font-medium">Total</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {(bookingList ?? []).map((b) => {
                  const paket = Array.isArray(b.paket_wisata)
                    ? b.paket_wisata[0]
                    : b.paket_wisata;
                  const desa = paket
                    ? Array.isArray(paket.desa)
                      ? paket.desa[0]
                      : paket.desa
                    : null;
                  const wisatawan = Array.isArray(b.wisatawan)
                    ? b.wisatawan[0]
                    : b.wisatawan;
                  const pemandu = Array.isArray(b.pemandu) ? b.pemandu[0] : b.pemandu;
                  const pemanduWarga = pemandu
                    ? Array.isArray(pemandu.warga)
                      ? pemandu.warga[0]
                      : pemandu.warga
                    : null;

                  return (
                    <tr key={b.id_booking} className="hover:bg-stone-50/60">
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-stone-900">{wisatawan?.nama ?? "-"}</p>
                        <p className="text-xs text-stone-500 flex items-center gap-1 mt-0.5">
                          <Users className="w-3 h-3" /> {b.jml_peserta} peserta
                          {pemanduWarga ? ` · Pemandu: ${pemanduWarga.nama}` : ""}
                        </p>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-stone-800">{paket?.nama_paket ?? "-"}</p>
                        <p className="text-xs text-stone-500">{desa?.nama_desa ?? "-"}</p>
                      </td>
                      <td className="px-5 py-3.5 text-stone-600 whitespace-nowrap">
                        {formatDate(b.tgl_kunjungan)}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs font-semibold text-stone-900 whitespace-nowrap">
                        {formatRupiah(b.total_bayar)}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getStatusBadgeClass(
                            b.status_bayar
                          )}`}
                        >
                          {b.status_bayar}
                        </span>
                      </td>
                    </tr>
                  );
                })}
                {(!bookingList || bookingList.length === 0) && (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-stone-500">
                      Belum ada data booking.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Kas Desa & Conservation Alerts */}
        <div className="space-y-6">
          <section className="rounded-2xl bg-white border border-stone-200/80 shadow-xs p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-stone-900 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-700" />
                Saldo Kas per Desa
              </h3>
              <Link
                href="/desa"
                className="text-xs font-semibold text-emerald-700 hover:underline"
              >
                Detail
              </Link>
            </div>
            <div className="space-y-3">
              {(desaList ?? []).map((d) => {
                const kas = Array.isArray(d.kas_desa) ? d.kas_desa[0] : d.kas_desa;
                return (
                  <div
                    key={d.id_desa}
                    className="flex items-center justify-between p-3 rounded-xl bg-stone-50 border border-stone-100"
                  >
                    <div>
                      <p className="text-sm font-semibold text-stone-900">{d.nama_desa}</p>
                      <p className="text-xs text-stone-500">{d.kabupaten}</p>
                    </div>
                    <p className="font-mono text-sm font-bold text-emerald-700">
                      {formatRupiah(kas?.saldo ?? 0)}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="rounded-2xl bg-white border border-stone-200/80 shadow-xs p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-stone-900 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                Aturan Kuota & Konservasi
              </h3>
              <Link
                href="/paket"
                className="text-xs font-semibold text-emerald-700 hover:underline"
              >
                Atur
              </Link>
            </div>
            <div className="space-y-3">
              {(aturanList ?? []).slice(0, 4).map((a) => {
                const akt = Array.isArray(a.aktivitas) ? a.aktivitas[0] : a.aktivitas;
                const kuotaEfektif = Math.round(a.kapasitas_dasar * Number(a.pengali_musim));
                return (
                  <div
                    key={a.id_aturan}
                    className="p-3 rounded-xl bg-amber-50/50 border border-amber-200/60 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-stone-900">
                        {akt?.nama_aktivitas ?? "Aktivitas"}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-white border border-amber-200 font-mono text-amber-800">
                        Kuota: {kuotaEfektif} org
                      </span>
                    </div>
                    {a.tutup_mulai && a.tutup_selesai && (
                      <p className="text-rose-700 font-medium">
                        Tutup konservasi: {formatDate(a.tutup_mulai)} –{" "}
                        {formatDate(a.tutup_selesai)}
                      </p>
                    )}
                    {a.alasan_konservasi && (
                      <p className="text-stone-600">{a.alasan_konservasi}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>

      {/* Latest Reviews */}
      <section className="rounded-2xl bg-white border border-stone-200/80 shadow-xs p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-semibold text-stone-900">Ulasan Wisatawan Terbaru</h3>
            <p className="text-xs text-stone-500">Testimoni langsung dari tabel ulasan</p>
          </div>
          <Link
            href="/keuangan"
            className="text-xs font-semibold text-emerald-700 hover:underline inline-flex items-center gap-1"
          >
            Kelola ulasan <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(ulasanList ?? []).map((u) => {
            const booking = Array.isArray(u.booking) ? u.booking[0] : u.booking;
            const paket = booking
              ? Array.isArray(booking.paket_wisata)
                ? booking.paket_wisata[0]
                : booking.paket_wisata
              : null;
            const wisatawan = booking
              ? Array.isArray(booking.wisatawan)
                ? booking.wisatawan[0]
                : booking.wisatawan
              : null;

            return (
              <div
                key={u.id_ulasan}
                className="p-4 rounded-xl bg-stone-50 border border-stone-100 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-emerald-800">
                      {paket?.nama_paket ?? "Paket Wisata"}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                      {u.rating}/5
                    </span>
                  </div>
                  <p className="text-sm text-stone-700 leading-relaxed">
                    &ldquo;{u.komentar ?? "Sangat memuaskan."}&rdquo;
                  </p>
                </div>
                <p className="text-xs text-stone-500">
                  — {wisatawan?.nama ?? "Wisatawan"} · {formatDate(u.dibuat_pada)}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
