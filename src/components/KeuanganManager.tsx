"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { formatDate, formatRupiah } from "@/lib/format";
import { Wallet, Star, Trash2, PieChart, MessageSquarePlus } from "lucide-react";

type BookingOpt = {
  id_booking: number;
  total_bayar: number;
  tgl_kunjungan: string;
  status_bayar: string;
  wisatawan: { nama: string } | null;
  paket_wisata: { nama_paket: string; desa: { nama_desa: string } | null } | null;
};

type KasOpt = {
  id_kas: number;
  saldo: number;
  desa: { nama_desa: string } | null;
};

type WargaOpt = {
  id_warga: number;
  nama: string;
  peran: string;
};

type BagiHasilItem = {
  id_bagi: number;
  id_booking: number;
  peran: string;
  persen: number;
  nominal: number;
  kas_desa: { desa: { nama_desa: string } | null } | null;
  warga: { nama: string } | null;
  booking: {
    paket_wisata: { nama_paket: string } | null;
    wisatawan: { nama: string } | null;
  } | null;
};

type UlasanItem = {
  id_ulasan: number;
  id_booking: number;
  rating: number;
  komentar: string | null;
  dibuat_pada: string;
  booking: {
    paket_wisata: { nama_paket: string } | null;
    wisatawan: { nama: string } | null;
  } | null;
};

export default function KeuanganManager({
  bookingList,
  kasList,
  wargaList,
  bagiHasilList,
  ulasanList,
}: {
  bookingList: BookingOpt[];
  kasList: KasOpt[];
  wargaList: WargaOpt[];
  bagiHasilList: BagiHasilItem[];
  ulasanList: UlasanItem[];
}) {
  const router = useRouter();
  const supabase = createClient();

  // Bagi Hasil form
  const [bhBookingId, setBhBookingId] = useState(
    bookingList[0]?.id_booking ? String(bookingList[0].id_booking) : ""
  );
  const [penerimaTipe, setPenerimaTipe] = useState<"kas" | "warga">("kas");
  const [idKas, setIdKas] = useState(kasList[0]?.id_kas ? String(kasList[0].id_kas) : "");
  const [idWarga, setIdWarga] = useState(
    wargaList[0]?.id_warga ? String(wargaList[0].id_warga) : ""
  );
  const [peran, setPeran] = useState("Kas Desa");
  const [persen, setPersen] = useState("25");
  const [autoTambahKas, setAutoTambahKas] = useState(true);

  // Ulasan form
  const [ulasanBookingId, setUlasanBookingId] = useState(
    bookingList[0]?.id_booking ? String(bookingList[0].id_booking) : ""
  );
  const [rating, setRating] = useState("5");
  const [komentar, setKomentar] = useState("");

  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const selectedBooking = useMemo(
    () => bookingList.find((b) => String(b.id_booking) === bhBookingId),
    [bookingList, bhBookingId]
  );

  const calculatedNominal = useMemo(() => {
    const base = Number(selectedBooking?.total_bayar ?? 0);
    const pct = Number(persen) || 0;
    return Math.round((base * pct) / 100);
  }, [selectedBooking, persen]);

  async function handleAddBagiHasil(e: React.FormEvent) {
    e.preventDefault();
    if (!bhBookingId) return;
    setLoading(true);
    setMsg(null);

    const payload = {
      id_booking: Number(bhBookingId),
      id_kas: penerimaTipe === "kas" && idKas ? Number(idKas) : null,
      id_warga: penerimaTipe === "warga" && idWarga ? Number(idWarga) : null,
      peran: peran.trim(),
      persen: Number(persen) || 0,
      nominal: calculatedNominal,
    };

    const { error } = await supabase.from("bagi_hasil").insert(payload);
    if (error) {
      setMsg({ type: "err", text: error.message });
      setLoading(false);
      return;
    }

    if (penerimaTipe === "kas" && autoTambahKas && idKas) {
      const targetKas = kasList.find((k) => String(k.id_kas) === idKas);
      if (targetKas) {
        await supabase
          .from("kas_desa")
          .update({ saldo: Number(targetKas.saldo) + calculatedNominal })
          .eq("id_kas", targetKas.id_kas);
      }
    }

    setMsg({ type: "ok", text: "Distribusi bagi hasil berhasil dicatat." });
    setLoading(false);
    router.refresh();
  }

  async function handleDeleteBagiHasil(idBagi: number) {
    if (!confirm("Hapus catatan bagi hasil ini?")) return;
    setLoading(true);
    const { error } = await supabase.from("bagi_hasil").delete().eq("id_bagi", idBagi);
    if (error) {
      setMsg({ type: "err", text: error.message });
    } else {
      setMsg({ type: "ok", text: "Catatan bagi hasil dihapus." });
    }
    setLoading(false);
    router.refresh();
  }

  async function handleAddUlasan(e: React.FormEvent) {
    e.preventDefault();
    if (!ulasanBookingId) return;
    setLoading(true);
    setMsg(null);

    const { error } = await supabase.from("ulasan").insert({
      id_booking: Number(ulasanBookingId),
      rating: Number(rating) || 5,
      komentar: komentar.trim() || null,
    });

    if (error) {
      setMsg({ type: "err", text: error.message });
    } else {
      setMsg({ type: "ok", text: "Ulasan wisatawan berhasil ditambahkan." });
      setKomentar("");
    }
    setLoading(false);
    router.refresh();
  }

  async function handleDeleteUlasan(idUlasan: number) {
    if (!confirm("Hapus ulasan ini?")) return;
    setLoading(true);
    const { error } = await supabase.from("ulasan").delete().eq("id_ulasan", idUlasan);
    if (error) {
      setMsg({ type: "err", text: error.message });
    } else {
      setMsg({ type: "ok", text: "Ulasan dihapus." });
    }
    setLoading(false);
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-stone-900">Bagi Hasil & Ulasan Wisatawan</h2>
        <p className="text-sm text-stone-600 mt-1">
          Transparansi pembagian pendapatan pada{" "}
          <code className="font-mono text-xs bg-stone-200/70 px-1.5 py-0.5 rounded">bagi_hasil</code> ke{" "}
          <code className="font-mono text-xs bg-stone-200/70 px-1.5 py-0.5 rounded">kas_desa</code> &{" "}
          <code className="font-mono text-xs bg-stone-200/70 px-1.5 py-0.5 rounded">warga</code>, serta{" "}
          <code className="font-mono text-xs bg-stone-200/70 px-1.5 py-0.5 rounded">ulasan</code> pengunjung.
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

      {/* Bagi Hasil */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form
          onSubmit={handleAddBagiHasil}
          className="rounded-2xl bg-white p-5 border border-stone-200/80 shadow-xs space-y-4 h-fit"
        >
          <h3 className="font-semibold text-stone-900 flex items-center gap-2">
            <PieChart className="w-4 h-4 text-emerald-700" />
            Catat Bagi Hasil Booking
          </h3>
          <div className="space-y-3 text-sm">
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">
                Pilih Booking
              </label>
              <select
                required
                value={bhBookingId}
                onChange={(e) => setBhBookingId(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 bg-white"
              >
                {bookingList.map((b) => (
                  <option key={b.id_booking} value={b.id_booking}>
                    #{b.id_booking} - {b.wisatawan?.nama ?? "-"} ({formatRupiah(b.total_bayar)})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">
                Penerima Dana
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPenerimaTipe("kas");
                    setPeran("Kas Desa");
                  }}
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold ${
                    penerimaTipe === "kas"
                      ? "bg-emerald-700 text-white border-emerald-700"
                      : "bg-stone-50 text-stone-700 border-stone-200"
                  }`}
                >
                  Kas Desa
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPenerimaTipe("warga");
                    setPeran("Pemandu");
                  }}
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold ${
                    penerimaTipe === "warga"
                      ? "bg-emerald-700 text-white border-emerald-700"
                      : "bg-stone-50 text-stone-700 border-stone-200"
                  }`}
                >
                  Warga / Pelaku
                </button>
              </div>
            </div>

            {penerimaTipe === "kas" ? (
              <div className="space-y-2">
                <label className="block text-xs font-medium text-stone-600">Pilih Kas Desa</label>
                <select
                  value={idKas}
                  onChange={(e) => setIdKas(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 bg-white"
                >
                  {kasList.map((k) => (
                    <option key={k.id_kas} value={k.id_kas}>
                      {k.desa?.nama_desa ?? `Kas #${k.id_kas}`} (Saldo: {formatRupiah(k.saldo)})
                    </option>
                  ))}
                </select>
                <label className="flex items-center gap-2 text-xs text-stone-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoTambahKas}
                    onChange={(e) => setAutoTambahKas(e.target.checked)}
                    className="rounded border-stone-300"
                  />
                  Otomatis tambah saldo Kas Desa
                </label>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Pilih Warga
                </label>
                <select
                  value={idWarga}
                  onChange={(e) => setIdWarga(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 bg-white"
                >
                  {wargaList.map((w) => (
                    <option key={w.id_warga} value={w.id_warga}>
                      {w.nama} ({w.peran})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">Peran</label>
                <input
                  required
                  value={peran}
                  onChange={(e) => setPeran(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">Persen (%)</label>
                <input
                  type="number"
                  step="0.5"
                  min={0}
                  max={100}
                  required
                  value={persen}
                  onChange={(e) => setPersen(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2"
                />
              </div>
            </div>

            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
              <span className="text-xs font-medium text-emerald-900">Nominal Bagi Hasil</span>
              <span className="font-mono text-base font-bold text-emerald-800">
                {formatRupiah(calculatedNominal)}
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || bookingList.length === 0}
            className="w-full py-2.5 px-4 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 disabled:opacity-50"
          >
            Simpan Bagi Hasil
          </button>
        </form>

        <div className="lg:col-span-2 rounded-2xl bg-white border border-stone-200/80 shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-stone-100 flex items-center justify-between">
            <h3 className="font-semibold text-stone-900 flex items-center gap-2">
              <Wallet className="w-4 h-4 text-emerald-700" />
              Buku Besar Bagi Hasil
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-stone-50 text-xs uppercase text-stone-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Booking</th>
                  <th className="px-5 py-3 font-medium">Penerima</th>
                  <th className="px-5 py-3 font-medium">Peran</th>
                  <th className="px-5 py-3 font-medium">Porsi</th>
                  <th className="px-5 py-3 font-medium">Nominal</th>
                  <th className="px-5 py-3 font-medium text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {bagiHasilList.map((bh) => {
                  const penerima = bh.kas_desa
                    ? `Kas ${bh.kas_desa.desa?.nama_desa ?? "Desa"}`
                    : bh.warga?.nama ?? "-";

                  return (
                    <tr key={bh.id_bagi} className="hover:bg-stone-50/60">
                      <td className="px-5 py-3">
                        <p className="font-medium text-stone-900">
                          #{bh.id_booking} · {bh.booking?.wisatawan?.nama ?? "-"}
                        </p>
                        <p className="text-xs text-stone-500">
                          {bh.booking?.paket_wisata?.nama_paket ?? "-"}
                        </p>
                      </td>
                      <td className="px-5 py-3 text-stone-700 font-medium">{penerima}</td>
                      <td className="px-5 py-3">
                        <span className="text-xs px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-700 border border-stone-200">
                          {bh.peran}
                        </span>
                      </td>
                      <td className="px-5 py-3 font-mono text-xs text-stone-600">{bh.persen}%</td>
                      <td className="px-5 py-3 font-mono text-xs font-bold text-emerald-700">
                        {formatRupiah(bh.nominal)}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteBagiHasil(bh.id_bagi)}
                          className="p-1.5 text-stone-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Ulasan Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form
          onSubmit={handleAddUlasan}
          className="rounded-2xl bg-white p-5 border border-stone-200/80 shadow-xs space-y-4 h-fit"
        >
          <h3 className="font-semibold text-stone-900 flex items-center gap-2">
            <MessageSquarePlus className="w-4 h-4 text-amber-600" />
            Tulis Ulasan Booking
          </h3>
          <div className="space-y-3 text-sm">
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Booking</label>
              <select
                required
                value={ulasanBookingId}
                onChange={(e) => setUlasanBookingId(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 bg-white"
              >
                {bookingList.map((b) => (
                  <option key={b.id_booking} value={b.id_booking}>
                    #{b.id_booking} - {b.wisatawan?.nama ?? "-"} ({b.paket_wisata?.nama_paket ?? "-"})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">
                Rating (1 – 5)
              </label>
              <select
                value={rating}
                onChange={(e) => setRating(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 bg-white"
              >
                <option value="5">5 - Sangat Memuaskan</option>
                <option value="4">4 - Bagus</option>
                <option value="3">3 - Cukup</option>
                <option value="2">2 - Kurang</option>
                <option value="1">1 - Buruk</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Komentar</label>
              <textarea
                rows={3}
                required
                value={komentar}
                onChange={(e) => setKomentar(e.target.value)}
                placeholder="Ceritakan pengalaman wisata di desa..."
                className="w-full rounded-xl border border-stone-300 px-3 py-2"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading || bookingList.length === 0}
            className="w-full py-2.5 px-4 rounded-xl bg-stone-900 text-white text-sm font-semibold hover:bg-stone-800"
          >
            Kirim Ulasan
          </button>
        </form>

        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4 content-start">
          {ulasanList.map((u) => (
            <div
              key={u.id_ulasan}
              className="rounded-2xl bg-white p-5 border border-stone-200/80 shadow-xs flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-emerald-700">
                      {u.booking?.paket_wisata?.nama_paket ?? "Paket Wisata"}
                    </p>
                    <p className="text-sm font-bold text-stone-900">
                      {u.booking?.wisatawan?.nama ?? "Wisatawan"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                      {u.rating}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeleteUlasan(u.id_ulasan)}
                      className="p-1 text-stone-400 hover:text-rose-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <p className="text-sm text-stone-700 leading-relaxed">
                  &ldquo;{u.komentar ?? "-"}&rdquo;
                </p>
              </div>
              <p className="text-xs text-stone-400">
                Booking #{u.id_booking} · {formatDate(u.dibuat_pada)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
