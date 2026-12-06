"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { formatDate, formatRupiah } from "@/lib/format";
import { Compass, Plus, Trash2, ShieldAlert, Tag, Clock } from "lucide-react";

type DesaOpt = { id_desa: number; nama_desa: string };
type KategoriItem = { id_kategori: number; nama_kategori: string };
type AturanItem = {
  id_aturan: number;
  id_aktivitas: number;
  kapasitas_dasar: number;
  pengali_musim: number;
  tutup_mulai: string | null;
  tutup_selesai: string | null;
  alasan_konservasi: string | null;
};
type AktivitasItem = {
  id_aktivitas: number;
  nama_aktivitas: string;
  durasi_jam: number;
  harga: number;
  tingkat_kesulitan: string;
  min_umur: number;
  aktivitas_kategori: {
    id_kategori: number;
    kategori: { nama_kategori: string } | { nama_kategori: string }[] | null;
  }[];
  aturan_kuota: AturanItem[];
};
type PaketItem = {
  id_paket: number;
  id_desa: number;
  nama_paket: string;
  durasi_hari: number;
  harga_total: number;
  desa: { nama_desa: string } | { nama_desa: string }[] | null;
  paket_aktivitas: {
    id_aktivitas: number;
    urutan: number;
    aktivitas: { nama_aktivitas: string; harga: number } | { nama_aktivitas: string; harga: number }[] | null;
  }[];
};

export default function PaketManager({
  desaList,
  kategoriList,
  aktivitasList,
  paketList,
}: {
  desaList: DesaOpt[];
  kategoriList: KategoriItem[];
  aktivitasList: AktivitasItem[];
  paketList: PaketItem[];
}) {
  const router = useRouter();
  const supabase = createClient();

  // Paket form
  const [paketDesaId, setPaketDesaId] = useState(
    desaList[0]?.id_desa ? String(desaList[0].id_desa) : ""
  );
  const [namaPaket, setNamaPaket] = useState("");
  const [durasiHari, setDurasiHari] = useState("2");
  const [hargaTotal, setHargaTotal] = useState("450000");
  const [selectedAktivitasIds, setSelectedAktivitasIds] = useState<number[]>([]);

  // Aktivitas form
  const [namaAktivitas, setNamaAktivitas] = useState("");
  const [durasiJam, setDurasiJam] = useState("2");
  const [hargaAktivitas, setHargaAktivitas] = useState("85000");
  const [tingkatKesulitan, setTingkatKesulitan] = useState("Mudah");
  const [minUmur, setMinUmur] = useState("6");
  const [selectedKategoriIds, setSelectedKategoriIds] = useState<number[]>([]);
  const [kapasitasDasar, setKapasitasDasar] = useState("25");
  const [pengaliMusim, setPengaliMusim] = useState("1.0");
  const [tutupMulai, setTutupMulai] = useState("");
  const [tutupSelesai, setTutupSelesai] = useState("");
  const [alasanKonservasi, setAlasanKonservasi] = useState("");

  // Kategori form
  const [namaKategori, setNamaKategori] = useState("");

  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  function toggleAktivitas(id: number) {
    setSelectedAktivitasIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function toggleKategori(id: number) {
    setSelectedKategoriIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  async function handleAddPaket(e: React.FormEvent) {
    e.preventDefault();
    if (!paketDesaId) return;
    setLoading(true);
    setMsg(null);

    const { data: newPaket, error } = await supabase
      .from("paket_wisata")
      .insert({
        id_desa: Number(paketDesaId),
        nama_paket: namaPaket.trim(),
        durasi_hari: Number(durasiHari) || 1,
        harga_total: Number(hargaTotal) || 0,
      })
      .select("id_paket")
      .single();

    if (error || !newPaket) {
      setMsg({ type: "err", text: error?.message ?? "Gagal menambah paket." });
      setLoading(false);
      return;
    }

    if (selectedAktivitasIds.length > 0) {
      const rows = selectedAktivitasIds.map((idAkt, idx) => ({
        id_paket: newPaket.id_paket,
        id_aktivitas: idAkt,
        urutan: idx + 1,
      }));
      const { error: relErr } = await supabase.from("paket_aktivitas").insert(rows);
      if (relErr) {
        setMsg({ type: "err", text: relErr.message });
        setLoading(false);
        router.refresh();
        return;
      }
    }

    setMsg({ type: "ok", text: "Paket wisata dan urutan aktivitas berhasil disimpan." });
    setNamaPaket("");
    setSelectedAktivitasIds([]);
    setLoading(false);
    router.refresh();
  }

  async function handleDeletePaket(idPaket: number, nama: string) {
    if (!confirm(`Hapus paket "${nama}"?`)) return;
    setLoading(true);
    setMsg(null);
    const { error } = await supabase.from("paket_wisata").delete().eq("id_paket", idPaket);
    if (error) {
      setMsg({
        type: "err",
        text: `Tidak dapat menghapus paket (kemungkinan sudah memiliki booking): ${error.message}`,
      });
    } else {
      setMsg({ type: "ok", text: `Paket "${nama}" dihapus.` });
    }
    setLoading(false);
    router.refresh();
  }

  async function handleAddKategori(e: React.FormEvent) {
    e.preventDefault();
    if (!namaKategori.trim()) return;
    setLoading(true);
    setMsg(null);
    const { error } = await supabase
      .from("kategori")
      .insert({ nama_kategori: namaKategori.trim() });
    if (error) {
      setMsg({ type: "err", text: error.message });
    } else {
      setMsg({ type: "ok", text: "Kategori baru ditambahkan." });
      setNamaKategori("");
    }
    setLoading(false);
    router.refresh();
  }

  async function handleAddAktivitas(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMsg(null);

    const { data: newAkt, error } = await supabase
      .from("aktivitas")
      .insert({
        nama_aktivitas: namaAktivitas.trim(),
        durasi_jam: Number(durasiJam) || 1,
        harga: Number(hargaAktivitas) || 0,
        tingkat_kesulitan: tingkatKesulitan,
        min_umur: Number(minUmur) || 0,
      })
      .select("id_aktivitas")
      .single();

    if (error || !newAkt) {
      setMsg({ type: "err", text: error?.message ?? "Gagal membuat aktivitas." });
      setLoading(false);
      return;
    }

    if (selectedKategoriIds.length > 0) {
      await supabase.from("aktivitas_kategori").insert(
        selectedKategoriIds.map((idKat) => ({
          id_aktivitas: newAkt.id_aktivitas,
          id_kategori: idKat,
        }))
      );
    }

    await supabase.from("aturan_kuota").insert({
      id_aktivitas: newAkt.id_aktivitas,
      kapasitas_dasar: Number(kapasitasDasar) || 20,
      pengali_musim: Number(pengaliMusim) || 1,
      tutup_mulai: tutupMulai || null,
      tutup_selesai: tutupSelesai || null,
      alasan_konservasi: alasanKonservasi.trim() || null,
    });

    setMsg({ type: "ok", text: "Aktivitas, kategori, dan aturan kuota berhasil disimpan." });
    setNamaAktivitas("");
    setSelectedKategoriIds([]);
    setTutupMulai("");
    setTutupSelesai("");
    setAlasanKonservasi("");
    setLoading(false);
    router.refresh();
  }

  async function handleDeleteAktivitas(idAkt: number, nama: string) {
    if (!confirm(`Hapus aktivitas "${nama}"?`)) return;
    setLoading(true);
    const { error } = await supabase.from("aktivitas").delete().eq("id_aktivitas", idAkt);
    if (error) {
      setMsg({ type: "err", text: error.message });
    } else {
      setMsg({ type: "ok", text: `Aktivitas "${nama}" dihapus.` });
    }
    setLoading(false);
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-stone-900">
          Paket Wisata, Aktivitas, Kategori & Aturan Kuota
        </h2>
        <p className="text-sm text-stone-600 mt-1">
          Relasi N:N <code className="font-mono text-xs bg-stone-200/70 px-1.5 py-0.5 rounded">paket_aktivitas</code> (berurutan),{" "}
          <code className="font-mono text-xs bg-stone-200/70 px-1.5 py-0.5 rounded">aktivitas_kategori</code>, dan kontrol konservasi{" "}
          <code className="font-mono text-xs bg-stone-200/70 px-1.5 py-0.5 rounded">aturan_kuota</code>.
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

      {/* Paket Wisata */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form
          onSubmit={handleAddPaket}
          className="rounded-2xl bg-white p-5 border border-stone-200/80 shadow-xs space-y-4 h-fit"
        >
          <h3 className="font-semibold text-stone-900 flex items-center gap-2">
            <Compass className="w-4 h-4 text-emerald-700" />
            Buat Paket Wisata
          </h3>
          <div className="space-y-3 text-sm">
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Desa Penawar</label>
              <select
                required
                value={paketDesaId}
                onChange={(e) => setPaketDesaId(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 bg-white"
              >
                {desaList.map((d) => (
                  <option key={d.id_desa} value={d.id_desa}>
                    {d.nama_desa}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Nama Paket</label>
              <input
                required
                value={namaPaket}
                onChange={(e) => setNamaPaket(e.target.value)}
                placeholder="Contoh: Paket Eksplorasi Merapi 2H1M"
                className="w-full rounded-xl border border-stone-300 px-3 py-2"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Durasi (Hari)
                </label>
                <input
                  type="number"
                  min={1}
                  value={durasiHari}
                  onChange={(e) => setDurasiHari(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Harga Total / Org
                </label>
                <input
                  type="number"
                  min={0}
                  value={hargaTotal}
                  onChange={(e) => setHargaTotal(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1.5">
                Pilih Aktivitas (Klik sesuai urutan itinerary)
              </label>
              <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                {aktivitasList.map((akt) => {
                  const orderIdx = selectedAktivitasIds.indexOf(akt.id_aktivitas);
                  const checked = orderIdx !== -1;
                  return (
                    <button
                      type="button"
                      key={akt.id_aktivitas}
                      onClick={() => toggleAktivitas(akt.id_aktivitas)}
                      className={`w-full text-left px-3 py-2 rounded-xl border text-xs flex items-center justify-between transition-colors ${
                        checked
                          ? "bg-emerald-50 border-emerald-400 text-emerald-900 font-medium"
                          : "bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100"
                      }`}
                    >
                      <span>{akt.nama_aktivitas}</span>
                      {checked && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-700 text-white font-mono text-[11px]">
                          #{orderIdx + 1}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
          <button
            type="submit"
            disabled={loading || desaList.length === 0}
            className="w-full py-2.5 px-4 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 disabled:opacity-50"
          >
            Simpan Paket Wisata
          </button>
        </form>

        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4 content-start">
          {paketList.map((p) => {
            const desaObj = Array.isArray(p.desa) ? p.desa[0] : p.desa;
            const sortedAkt = [...(p.paket_aktivitas ?? [])].sort(
              (a, b) => a.urutan - b.urutan
            );

            return (
              <div
                key={p.id_paket}
                className="rounded-2xl bg-white p-5 border border-stone-200/80 shadow-xs flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-semibold text-emerald-700">
                        {desaObj?.nama_desa ?? "-"}
                      </span>
                      <h4 className="font-bold text-stone-900 mt-0.5">{p.nama_paket}</h4>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeletePaket(p.id_paket, p.nama_paket)}
                      className="p-1.5 text-stone-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                      title="Hapus paket"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-stone-600">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-stone-100">
                      <Clock className="w-3.5 h-3.5" /> {p.durasi_hari} Hari
                    </span>
                    <span className="font-mono font-bold text-sm text-stone-900">
                      {formatRupiah(p.harga_total)} / org
                    </span>
                  </div>

                  <div className="space-y-1.5 pt-2 border-t border-stone-100">
                    <p className="text-xs font-semibold text-stone-500 uppercase tracking-wide">
                      Urutan Aktivitas
                    </p>
                    {sortedAkt.length > 0 ? (
                      <ol className="space-y-1 text-xs text-stone-700">
                        {sortedAkt.map((pa) => {
                          const aktObj = Array.isArray(pa.aktivitas)
                            ? pa.aktivitas[0]
                            : pa.aktivitas;
                          return (
                            <li key={pa.id_aktivitas} className="flex items-center gap-2">
                              <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 font-mono text-[11px] font-bold flex items-center justify-center shrink-0">
                                {pa.urutan}
                              </span>
                              <span>{aktObj?.nama_aktivitas ?? "-"}</span>
                            </li>
                          );
                        })}
                      </ol>
                    ) : (
                      <p className="text-xs text-stone-400">Belum ada aktivitas terhubung.</p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Aktivitas + Kategori + Aturan Kuota */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-5">
          <form
            onSubmit={handleAddKategori}
            className="rounded-2xl bg-white p-5 border border-stone-200/80 shadow-xs space-y-3"
          >
            <h3 className="font-semibold text-stone-900 flex items-center gap-2 text-sm">
              <Tag className="w-4 h-4 text-amber-600" />
              Tambah Kategori Aktivitas
            </h3>
            <div className="flex gap-2">
              <input
                required
                value={namaKategori}
                onChange={(e) => setNamaKategori(e.target.value)}
                placeholder="Misal: Fotografi Alam"
                className="flex-1 rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 rounded-xl bg-stone-900 text-white text-sm font-medium hover:bg-stone-800"
              >
                Tambah
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {kategoriList.map((k) => (
                <span
                  key={k.id_kategori}
                  className="text-xs px-2.5 py-1 rounded-full bg-stone-100 text-stone-700 border border-stone-200"
                >
                  {k.nama_kategori}
                </span>
              ))}
            </div>
          </form>

          <form
            onSubmit={handleAddAktivitas}
            className="rounded-2xl bg-white p-5 border border-stone-200/80 shadow-xs space-y-4"
          >
            <h3 className="font-semibold text-stone-900 flex items-center gap-2">
              <Plus className="w-4 h-4 text-emerald-700" />
              Tambah Aktivitas & Aturan Kuota
            </h3>
            <div className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Nama Aktivitas
                </label>
                <input
                  required
                  value={namaAktivitas}
                  onChange={(e) => setNamaAktivitas(e.target.value)}
                  placeholder="Contoh: Tracking Curug & Kebun Teh"
                  className="w-full rounded-xl border border-stone-300 px-3 py-2"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">
                    Durasi (Jam)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min={0.5}
                    value={durasiJam}
                    onChange={(e) => setDurasiJam(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">Harga</label>
                  <input
                    type="number"
                    min={0}
                    value={hargaAktivitas}
                    onChange={(e) => setHargaAktivitas(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">
                    Kesulitan
                  </label>
                  <select
                    value={tingkatKesulitan}
                    onChange={(e) => setTingkatKesulitan(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 bg-white"
                  >
                    <option value="Mudah">Mudah</option>
                    <option value="Sedang">Sedang</option>
                    <option value="Menantang">Menantang</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">
                    Min. Umur
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={minUmur}
                    onChange={(e) => setMinUmur(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1.5">Kategori</label>
                <div className="flex flex-wrap gap-1.5">
                  {kategoriList.map((k) => {
                    const active = selectedKategoriIds.includes(k.id_kategori);
                    return (
                      <button
                        type="button"
                        key={k.id_kategori}
                        onClick={() => toggleKategori(k.id_kategori)}
                        className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${
                          active
                            ? "bg-emerald-700 text-white border-emerald-700"
                            : "bg-stone-50 text-stone-700 border-stone-200"
                        }`}
                      >
                        {k.nama_kategori}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2 border-t border-stone-100 space-y-2.5">
                <p className="text-xs font-semibold text-amber-800 flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5" /> Pengaturan Aturan Kuota
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-1">
                      Kapasitas Dasar
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={kapasitasDasar}
                      onChange={(e) => setKapasitasDasar(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-1">
                      Pengali Musim
                    </label>
                    <input
                      type="number"
                      step="0.05"
                      min={0.1}
                      value={pengaliMusim}
                      onChange={(e) => setPengaliMusim(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 px-3 py-2"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-1">
                      Tutup Mulai
                    </label>
                    <input
                      type="date"
                      value={tutupMulai}
                      onChange={(e) => setTutupMulai(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 px-2.5 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-1">
                      Tutup Selesai
                    </label>
                    <input
                      type="date"
                      value={tutupSelesai}
                      onChange={(e) => setTutupSelesai(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 px-2.5 py-2 text-xs"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">
                    Alasan Konservasi
                  </label>
                  <input
                    value={alasanKonservasi}
                    onChange={(e) => setAlasanKonservasi(e.target.value)}
                    placeholder="Opsional, misal pemulihan ekosistem"
                    className="w-full rounded-xl border border-stone-300 px-3 py-2"
                  />
                </div>
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 disabled:opacity-50"
            >
              Simpan Aktivitas & Kuota
            </button>
          </form>
        </div>

        <div className="lg:col-span-2 space-y-4">
          {aktivitasList.map((akt) => {
            const aturan = akt.aturan_kuota?.[0];
            const kuotaEfektif = aturan
              ? Math.round(aturan.kapasitas_dasar * Number(aturan.pengali_musim))
              : null;

            return (
              <div
                key={akt.id_aktivitas}
                className="rounded-2xl bg-white p-5 border border-stone-200/80 shadow-xs space-y-3"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-bold text-stone-900">{akt.nama_aktivitas}</h4>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-stone-100 text-stone-700">
                        {akt.tingkat_kesulitan}
                      </span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-sky-50 text-sky-800 border border-sky-200">
                        Min. {akt.min_umur} th
                      </span>
                    </div>
                    <p className="text-xs text-stone-500 mt-1">
                      Durasi {akt.durasi_jam} jam · Harga{" "}
                      <span className="font-mono font-semibold text-stone-800">
                        {formatRupiah(akt.harga)}
                      </span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteAktivitas(akt.id_aktivitas, akt.nama_aktivitas)}
                    className="p-1.5 text-stone-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {(akt.aktivitas_kategori ?? []).map((ak) => {
                    const kat = Array.isArray(ak.kategori) ? ak.kategori[0] : ak.kategori;
                    return (
                      <span
                        key={ak.id_kategori}
                        className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200"
                      >
                        {kat?.nama_kategori ?? "Kategori"}
                      </span>
                    );
                  })}
                </div>

                {aturan && (
                  <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/70 text-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div className="space-y-0.5">
                      <p className="font-semibold text-amber-950">
                        Kuota Efektif: {kuotaEfektif} peserta (Dasar {aturan.kapasitas_dasar} ×{" "}
                        {aturan.pengali_musim})
                      </p>
                      {aturan.alasan_konservasi && (
                        <p className="text-stone-600">{aturan.alasan_konservasi}</p>
                      )}
                    </div>
                    {aturan.tutup_mulai && aturan.tutup_selesai && (
                      <span className="px-2.5 py-1 rounded-lg bg-rose-100 text-rose-800 font-medium whitespace-nowrap">
                        Tutup: {formatDate(aturan.tutup_mulai)} – {formatDate(aturan.tutup_selesai)}
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
