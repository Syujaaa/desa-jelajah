"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { formatDate, formatRupiah, getStatusBadgeClass } from "@/lib/format";
import { CalendarCheck, UserPlus, Trash2, Home, AlertTriangle } from "lucide-react";

type PaketOpt = {
  id_paket: number;
  nama_paket: string;
  durasi_hari: number;
  harga_total: number;
  desa: { nama_desa: string } | null;
  paket_aktivitas: {
    id_aktivitas: number;
    aktivitas: {
      nama_aktivitas: string;
      aturan_kuota: {
        kapasitas_dasar: number;
        pengali_musim: number;
        tutup_mulai: string | null;
        tutup_selesai: string | null;
        alasan_konservasi: string | null;
      }[];
    } | null;
  }[];
};

type WisatawanItem = {
  id_wisatawan: number;
  nama: string;
  email: string;
  no_hp: string | null;
};

type PemanduOpt = {
  id_pemandu: number;
  tarif_harian: number;
  warga: { nama: string } | null;
};

type HomestayOpt = {
  id_homestay: number;
  nama_homestay: string;
  kapasitas: number;
  harga_malam: number;
};

type BookingItem = {
  id_booking: number;
  tgl_kunjungan: string;
  jml_peserta: number;
  total_bayar: number;
  status_bayar: string;
  dibuat_pada: string;
  paket_wisata: { nama_paket: string; desa: { nama_desa: string } | null } | null;
  wisatawan: { nama: string; email: string } | null;
  pemandu: { warga: { nama: string } | null } | null;
  booking_homestay: {
    id_homestay: number;
    check_in: string;
    check_out: string;
    homestay: { nama_homestay: string } | null;
  }[];
};

export default function BookingManager({
  paketList,
  wisatawanList,
  pemanduList,
  homestayList,
  bookingList,
}: {
  paketList: PaketOpt[];
  wisatawanList: WisatawanItem[];
  pemanduList: PemanduOpt[];
  homestayList: HomestayOpt[];
  bookingList: BookingItem[];
}) {
  const router = useRouter();
  const supabase = createClient();

  // Booking form
  const [idPaket, setIdPaket] = useState(
    paketList[0]?.id_paket ? String(paketList[0].id_paket) : ""
  );
  const [idWisatawan, setIdWisatawan] = useState(
    wisatawanList[0]?.id_wisatawan ? String(wisatawanList[0].id_wisatawan) : ""
  );
  const [idPemandu, setIdPemandu] = useState(
    pemanduList[0]?.id_pemandu ? String(pemanduList[0].id_pemandu) : ""
  );
  const [tglKunjungan, setTglKunjungan] = useState("2026-12-28");
  const [jmlPeserta, setJmlPeserta] = useState("2");
  const [statusBayar, setStatusBayar] = useState("Pending");

  // Optional Homestay booking
  const [pakaiHomestay, setPakaiHomestay] = useState(false);
  const [idHomestay, setIdHomestay] = useState(
    homestayList[0]?.id_homestay ? String(homestayList[0].id_homestay) : ""
  );
  const [checkIn, setCheckIn] = useState("2026-12-28");
  const [checkOut, setCheckOut] = useState("2026-12-29");

  // Wisatawan form
  const [wsNama, setWsNama] = useState("");
  const [wsEmail, setWsEmail] = useState("");
  const [wsHp, setWsHp] = useState("");

  const [filterStatus, setFilterStatus] = useState("Semua");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const selectedPaket = useMemo(
    () => paketList.find((p) => String(p.id_paket) === idPaket),
    [paketList, idPaket]
  );

  const selectedPemandu = useMemo(
    () => pemanduList.find((p) => String(p.id_pemandu) === idPemandu),
    [pemanduList, idPemandu]
  );

  const selectedHomestay = useMemo(
    () => homestayList.find((h) => String(h.id_homestay) === idHomestay),
    [homestayList, idHomestay]
  );

  const estimasiTotal = useMemo(() => {
    const peserta = Math.max(1, Number(jmlPeserta) || 1);
    const paketHarga = Number(selectedPaket?.harga_total ?? 0) * peserta;
    const durasi = Math.max(1, selectedPaket?.durasi_hari ?? 1);
    const pemanduFee = selectedPemandu ? Number(selectedPemandu.tarif_harian) * durasi : 0;

    let homestayFee = 0;
    if (pakaiHomestay && selectedHomestay && checkIn && checkOut) {
      const nights = Math.max(
        1,
        Math.round(
          (new Date(checkOut).getTime() - new Date(checkIn).getTime()) / (1000 * 60 * 60 * 24)
        )
      );
      homestayFee = Number(selectedHomestay.harga_malam) * nights;
    }

    return paketHarga + pemanduFee + homestayFee;
  }, [selectedPaket, selectedPemandu, selectedHomestay, jmlPeserta, pakaiHomestay, checkIn, checkOut]);

  const kuotaWarnings = useMemo(() => {
    if (!selectedPaket) return [];
    const warnings: string[] = [];
    const peserta = Number(jmlPeserta) || 0;

    for (const pa of selectedPaket.paket_aktivitas ?? []) {
      const akt = pa.aktivitas;
      if (!akt) continue;
      for (const aturan of akt.aturan_kuota ?? []) {
        const effective = Math.round(aturan.kapasitas_dasar * Number(aturan.pengali_musim));
        if (peserta > effective) {
          warnings.push(
            `${akt.nama_aktivitas}: jumlah peserta (${peserta}) melebihi kuota efektif (${effective} org).`
          );
        }
        if (
          aturan.tutup_mulai &&
          aturan.tutup_selesai &&
          tglKunjungan >= aturan.tutup_mulai &&
          tglKunjungan <= aturan.tutup_selesai
        ) {
          warnings.push(
            `${akt.nama_aktivitas}: sedang tutup konservasi (${formatDate(
              aturan.tutup_mulai
            )} – ${formatDate(aturan.tutup_selesai)}).`
          );
        }
      }
    }
    return warnings;
  }, [selectedPaket, jmlPeserta, tglKunjungan]);

  async function handleAddWisatawan(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    const { data, error } = await supabase
      .from("wisatawan")
      .insert({
        nama: wsNama.trim(),
        email: wsEmail.trim(),
        no_hp: wsHp.trim() || null,
      })
      .select("id_wisatawan")
      .single();

    if (error) {
      setMsg({ type: "err", text: error.message });
    } else {
      setMsg({ type: "ok", text: "Wisatawan baru berhasil didaftarkan." });
      setWsNama("");
      setWsEmail("");
      setWsHp("");
      if (data) setIdWisatawan(String(data.id_wisatawan));
    }
    setLoading(false);
    router.refresh();
  }

  async function handleCreateBooking(e: React.FormEvent) {
    e.preventDefault();
    if (!idPaket || !idWisatawan) return;
    setLoading(true);
    setMsg(null);

    const { data: newBooking, error } = await supabase
      .from("booking")
      .insert({
        id_paket: Number(idPaket),
        id_wisatawan: Number(idWisatawan),
        id_pemandu: idPemandu ? Number(idPemandu) : null,
        tgl_kunjungan: tglKunjungan,
        jml_peserta: Number(jmlPeserta) || 1,
        total_bayar: estimasiTotal,
        status_bayar: statusBayar,
      })
      .select("id_booking")
      .single();

    if (error || !newBooking) {
      setMsg({ type: "err", text: error?.message ?? "Gagal membuat booking." });
      setLoading(false);
      return;
    }

    if (pakaiHomestay && idHomestay) {
      const { error: hsErr } = await supabase.from("booking_homestay").insert({
        id_booking: newBooking.id_booking,
        id_homestay: Number(idHomestay),
        check_in: checkIn,
        check_out: checkOut,
      });
      if (hsErr) {
        setMsg({ type: "err", text: `Booking tersimpan, tapi homestay gagal: ${hsErr.message}` });
        setLoading(false);
        router.refresh();
        return;
      }
    }

    setMsg({ type: "ok", text: `Booking #${newBooking.id_booking} berhasil dibuat.` });
    setLoading(false);
    router.refresh();
  }

  async function handleStatusChange(idBooking: number, newStatus: string) {
    setLoading(true);
    const { error } = await supabase
      .from("booking")
      .update({ status_bayar: newStatus })
      .eq("id_booking", idBooking);
    if (error) {
      setMsg({ type: "err", text: error.message });
    } else {
      setMsg({ type: "ok", text: `Status booking #${idBooking} diubah menjadi ${newStatus}.` });
    }
    setLoading(false);
    router.refresh();
  }

  async function handleDeleteBooking(idBooking: number) {
    if (!confirm(`Hapus booking #${idBooking}?`)) return;
    setLoading(true);
    const { error } = await supabase.from("booking").delete().eq("id_booking", idBooking);
    if (error) {
      setMsg({ type: "err", text: error.message });
    } else {
      setMsg({ type: "ok", text: `Booking #${idBooking} dihapus.` });
    }
    setLoading(false);
    router.refresh();
  }

  const filteredBookings =
    filterStatus === "Semua"
      ? bookingList
      : bookingList.filter((b) => b.status_bayar === filterStatus);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-stone-900">Booking, Homestay & Wisatawan</h2>
        <p className="text-sm text-stone-600 mt-1">
          Transaksi utama pada tabel{" "}
          <code className="font-mono text-xs bg-stone-200/70 px-1.5 py-0.5 rounded">booking</code>,{" "}
          <code className="font-mono text-xs bg-stone-200/70 px-1.5 py-0.5 rounded">booking_homestay</code>, dan{" "}
          <code className="font-mono text-xs bg-stone-200/70 px-1.5 py-0.5 rounded">wisatawan</code> dengan validasi kuota konservasi.
        </p>
      </div>

      {msg && (
        <div
          className={`px-4 py-3 rounded-xl text-sm border ${
            msg.type === "ok"
              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
              : "bg-rose-50 text-rose-800 border-rose-200"
          }`}
        >
          {msg.text}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Forms */}
        <div className="space-y-6">
          <form
            onSubmit={handleCreateBooking}
            className="rounded-2xl bg-white p-5 border border-stone-200/80 shadow-xs space-y-4"
          >
            <h3 className="font-semibold text-stone-900 flex items-center gap-2">
              <CalendarCheck className="w-4 h-4 text-emerald-700" />
              Buat Booking Baru
            </h3>

            <div className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">Wisatawan</label>
                <select
                  required
                  value={idWisatawan}
                  onChange={(e) => setIdWisatawan(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 bg-white"
                >
                  {wisatawanList.map((w) => (
                    <option key={w.id_wisatawan} value={w.id_wisatawan}>
                      {w.nama} ({w.email})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Paket Wisata
                </label>
                <select
                  required
                  value={idPaket}
                  onChange={(e) => setIdPaket(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 bg-white"
                >
                  {paketList.map((p) => (
                    <option key={p.id_paket} value={p.id_paket}>
                      {p.nama_paket} ({formatRupiah(p.harga_total)}/org)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Pemandu (Opsional)
                </label>
                <select
                  value={idPemandu}
                  onChange={(e) => setIdPemandu(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 bg-white"
                >
                  <option value="">Tanpa pemandu khusus</option>
                  {pemanduList.map((p) => (
                    <option key={p.id_pemandu} value={p.id_pemandu}>
                      {p.warga?.nama ?? `Pemandu #${p.id_pemandu}`} (
                      {formatRupiah(p.tarif_harian)}/hr)
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">
                    Tgl Kunjungan
                  </label>
                  <input
                    type="date"
                    required
                    value={tglKunjungan}
                    onChange={(e) => setTglKunjungan(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">
                    Jml Peserta
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={jmlPeserta}
                    onChange={(e) => setJmlPeserta(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2"
                  />
                </div>
              </div>

              {kuotaWarnings.length > 0 && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-900 space-y-1">
                  <p className="font-semibold flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                    Peringatan Aturan Kuota
                  </p>
                  {kuotaWarnings.map((w, i) => (
                    <p key={i}>• {w}</p>
                  ))}
                </div>
              )}

              {/* Homestay Toggle */}
              <div className="pt-2 border-t border-stone-100 space-y-2.5">
                <label className="flex items-center gap-2 text-xs font-semibold text-stone-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pakaiHomestay}
                    onChange={(e) => setPakaiHomestay(e.target.checked)}
                    className="rounded border-stone-300 text-emerald-700"
                  />
                  <Home className="w-3.5 h-3.5 text-emerald-700" />
                  Sertakan Menginap di Homestay
                </label>

                {pakaiHomestay && (
                  <div className="space-y-2.5 p-3 rounded-xl bg-stone-50 border border-stone-200">
                    <select
                      value={idHomestay}
                      onChange={(e) => setIdHomestay(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 bg-white text-xs"
                    >
                      {homestayList.map((h) => (
                        <option key={h.id_homestay} value={h.id_homestay}>
                          {h.nama_homestay} ({formatRupiah(h.harga_malam)}/mlm)
                        </option>
                      ))}
                    </select>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] text-stone-500 mb-0.5">Check-in</label>
                        <input
                          type="date"
                          value={checkIn}
                          onChange={(e) => setCheckIn(e.target.value)}
                          className="w-full rounded-lg border border-stone-300 px-2 py-1.5 text-xs bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-stone-500 mb-0.5">Check-out</label>
                        <input
                          type="date"
                          value={checkOut}
                          onChange={(e) => setCheckOut(e.target.value)}
                          className="w-full rounded-lg border border-stone-300 px-2 py-1.5 text-xs bg-white"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Status Bayar Awal
                </label>
                <select
                  value={statusBayar}
                  onChange={(e) => setStatusBayar(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 bg-white"
                >
                  <option value="Pending">Pending</option>
                  <option value="DP">DP</option>
                  <option value="Lunas">Lunas</option>
                </select>
              </div>

              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
                <span className="text-xs font-medium text-emerald-900">Estimasi Total Bayar</span>
                <span className="font-mono text-base font-bold text-emerald-800">
                  {formatRupiah(estimasiTotal)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || paketList.length === 0 || wisatawanList.length === 0}
              className="w-full py-2.5 px-4 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 disabled:opacity-50"
            >
              Simpan Booking
            </button>
          </form>

          {/* Add Wisatawan */}
          <form
            onSubmit={handleAddWisatawan}
            className="rounded-2xl bg-white p-5 border border-stone-200/80 shadow-xs space-y-3"
          >
            <h3 className="font-semibold text-stone-900 flex items-center gap-2 text-sm">
              <UserPlus className="w-4 h-4 text-emerald-700" />
              Registrasi Wisatawan Baru
            </h3>
            <div className="space-y-2.5 text-sm">
              <input
                required
                value={wsNama}
                onChange={(e) => setWsNama(e.target.value)}
                placeholder="Nama lengkap wisatawan"
                className="w-full rounded-xl border border-stone-300 px-3 py-2"
              />
              <input
                required
                type="email"
                value={wsEmail}
                onChange={(e) => setWsEmail(e.target.value)}
                placeholder="Email aktif (unik)"
                className="w-full rounded-xl border border-stone-300 px-3 py-2"
              />
              <input
                value={wsHp}
                onChange={(e) => setWsHp(e.target.value)}
                placeholder="No. HP / WhatsApp"
                className="w-full rounded-xl border border-stone-300 px-3 py-2"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 px-4 rounded-xl bg-stone-900 text-white text-sm font-medium hover:bg-stone-800"
            >
              Tambah Wisatawan
            </button>
          </form>
        </div>

        {/* Booking Table */}
        <div className="lg:col-span-2 space-y-4">
          <div className="rounded-2xl bg-white border border-stone-200/80 shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-stone-100 flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-semibold text-stone-900">
                Daftar Booking ({filteredBookings.length})
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {["Semua", "Pending", "DP", "Lunas", "Batal"].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setFilterStatus(st)}
                    className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                      filterStatus === st
                        ? "bg-emerald-700 text-white border-emerald-700"
                        : "bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="divide-y divide-stone-100">
              {filteredBookings.map((b) => (
                <div key={b.id_booking} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-stone-50/50">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs text-stone-400">#{b.id_booking}</span>
                      <h4 className="font-bold text-stone-900">
                        {b.wisatawan?.nama ?? "Wisatawan"}
                      </h4>
                      <span
                        className={`text-xs px-2.5 py-0.5 rounded-full font-semibold border ${getStatusBadgeClass(
                          b.status_bayar
                        )}`}
                      >
                        {b.status_bayar}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-emerald-800">
                      {b.paket_wisata?.nama_paket ?? "-"}{" "}
                      <span className="text-stone-400 font-normal">
                        ({b.paket_wisata?.desa?.nama_desa ?? "-"})
                      </span>
                    </p>
                    <p className="text-xs text-stone-500">
                      Kunjungan: {formatDate(b.tgl_kunjungan)} · {b.jml_peserta} peserta
                      {b.pemandu?.warga?.nama ? ` · Pemandu: ${b.pemandu.warga.nama}` : ""}
                    </p>
                    {b.booking_homestay && b.booking_homestay.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {b.booking_homestay.map((bh) => (
                          <span
                            key={bh.id_homestay}
                            className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-stone-100 text-stone-700"
                          >
                            <Home className="w-3 h-3 text-emerald-700" />
                            {bh.homestay?.nama_homestay ?? "Homestay"} ({formatDate(bh.check_in)} –{" "}
                            {formatDate(bh.check_out)})
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                    <p className="font-mono text-base font-bold text-stone-900">
                      {formatRupiah(b.total_bayar)}
                    </p>
                    <div className="flex items-center gap-2">
                      <select
                        value={b.status_bayar}
                        onChange={(e) => handleStatusChange(b.id_booking, e.target.value)}
                        className="rounded-lg border border-stone-300 px-2.5 py-1 text-xs bg-white"
                      >
                        <option value="Pending">Pending</option>
                        <option value="DP">DP</option>
                        <option value="Lunas">Lunas</option>
                        <option value="Batal">Batal</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => handleDeleteBooking(b.id_booking)}
                        className="p-1.5 text-stone-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {filteredBookings.length === 0 && (
                <p className="p-8 text-center text-sm text-stone-500">
                  Tidak ada booking dengan status ini.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
