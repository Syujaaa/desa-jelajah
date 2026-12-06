"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { formatRupiah } from "@/lib/format";
import { Home, UserCheck, Plus, Trash2, Award } from "lucide-react";

type WargaOpt = {
  id_warga: number;
  nama: string;
  peran: string;
  desa: { nama_desa: string } | { nama_desa: string }[] | null;
};
type HomestayItem = {
  id_homestay: number;
  id_warga: number;
  nama_homestay: string;
  kapasitas: number;
  harga_malam: number;
  warga: {
    nama: string;
    no_hp: string | null;
    desa: { nama_desa: string } | { nama_desa: string }[] | null;
  } | null;
};
type PemanduItem = {
  id_pemandu: number;
  id_warga: number;
  deskripsi: string | null;
  bahasa: string;
  tarif_harian: number;
  warga: {
    nama: string;
    no_hp: string | null;
    desa: { nama_desa: string } | { nama_desa: string }[] | null;
  } | null;
  pemandu_aktivitas: {
    id_aktivitas: number;
    level_keahlian: string;
    aktivitas: { nama_aktivitas: string } | { nama_aktivitas: string }[] | null;
  }[];
};
type AktivitasOpt = { id_aktivitas: number; nama_aktivitas: string };

export default function LayananManager({
  wargaList,
  homestayList,
  pemanduList,
  aktivitasList,
}: {
  wargaList: WargaOpt[];
  homestayList: HomestayItem[];
  pemanduList: PemanduItem[];
  aktivitasList: AktivitasOpt[];
}) {
  const router = useRouter();
  const supabase = createClient();

  const pemanduWargaIds = new Set(pemanduList.map((p) => p.id_warga));
  const availableWargaForGuide = wargaList.filter((w) => !pemanduWargaIds.has(w.id_warga));

  // Homestay form
  const [hsWargaId, setHsWargaId] = useState(
    wargaList[0]?.id_warga ? String(wargaList[0].id_warga) : ""
  );
  const [namaHomestay, setNamaHomestay] = useState("");
  const [kapasitas, setKapasitas] = useState("4");
  const [hargaMalam, setHargaMalam] = useState("300000");

  // Pemandu form
  const [pemanduWargaId, setPemanduWargaId] = useState(
    availableWargaForGuide[0]?.id_warga ? String(availableWargaForGuide[0].id_warga) : ""
  );
  const [bahasa, setBahasa] = useState("Indonesia, Inggris");
  const [tarifHarian, setTarifHarian] = useState("250000");
  const [deskripsiPemandu, setDeskripsiPemandu] = useState("");

  // Skill assignment form
  const [skillPemanduId, setSkillPemanduId] = useState(
    pemanduList[0]?.id_pemandu ? String(pemanduList[0].id_pemandu) : ""
  );
  const [skillAktivitasId, setSkillAktivitasId] = useState(
    aktivitasList[0]?.id_aktivitas ? String(aktivitasList[0].id_aktivitas) : ""
  );
  const [levelKeahlian, setLevelKeahlian] = useState("Menengah");

  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function handleAddHomestay(e: React.FormEvent) {
    e.preventDefault();
    if (!hsWargaId) return;
    setLoading(true);
    setMsg(null);

    const { error } = await supabase.from("homestay").insert({
      id_warga: Number(hsWargaId),
      nama_homestay: namaHomestay.trim(),
      kapasitas: Number(kapasitas) || 1,
      harga_malam: Number(hargaMalam) || 0,
    });

    if (error) {
      setMsg({ type: "err", text: error.message });
    } else {
      setMsg({ type: "ok", text: "Homestay berhasil ditambahkan." });
      setNamaHomestay("");
    }
    setLoading(false);
    router.refresh();
  }

  async function handleDeleteHomestay(id: number, nama: string) {
    if (!confirm(`Hapus homestay "${nama}"?`)) return;
    setLoading(true);
    const { error } = await supabase.from("homestay").delete().eq("id_homestay", id);
    if (error) {
      setMsg({ type: "err", text: `Gagal menghapus homestay: ${error.message}` });
    } else {
      setMsg({ type: "ok", text: `Homestay "${nama}" dihapus.` });
    }
    setLoading(false);
    router.refresh();
  }

  async function handleAddPemandu(e: React.FormEvent) {
    e.preventDefault();
    if (!pemanduWargaId) return;
    setLoading(true);
    setMsg(null);

    const { error } = await supabase.from("pemandu").insert({
      id_warga: Number(pemanduWargaId),
      bahasa: bahasa.trim(),
      tarif_harian: Number(tarifHarian) || 0,
      deskripsi: deskripsiPemandu.trim() || null,
    });

    if (error) {
      setMsg({ type: "err", text: error.message });
    } else {
      setMsg({ type: "ok", text: "Pemandu baru berhasil didaftarkan." });
      setDeskripsiPemandu("");
    }
    setLoading(false);
    router.refresh();
  }

  async function handleAssignSkill(e: React.FormEvent) {
    e.preventDefault();
    if (!skillPemanduId || !skillAktivitasId) return;
    setLoading(true);
    setMsg(null);

    const { error } = await supabase.from("pemandu_aktivitas").upsert({
      id_pemandu: Number(skillPemanduId),
      id_aktivitas: Number(skillAktivitasId),
      level_keahlian: levelKeahlian,
    });

    if (error) {
      setMsg({ type: "err", text: error.message });
    } else {
      setMsg({ type: "ok", text: "Kompetensi pemandu berhasil disimpan." });
    }
    setLoading(false);
    router.refresh();
  }

  async function handleDeletePemandu(id: number) {
    if (!confirm("Hapus data pemandu ini?")) return;
    setLoading(true);
    const { error } = await supabase.from("pemandu").delete().eq("id_pemandu", id);
    if (error) {
      setMsg({ type: "err", text: error.message });
    } else {
      setMsg({ type: "ok", text: "Pemandu dihapus." });
    }
    setLoading(false);
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-stone-900">Homestay & Pemandu Wisata</h2>
        <p className="text-sm text-stone-600 mt-1">
          Kelola akomodasi <code className="font-mono text-xs bg-stone-200/70 px-1.5 py-0.5 rounded">homestay</code> milik warga,
          profil 1:1 <code className="font-mono text-xs bg-stone-200/70 px-1.5 py-0.5 rounded">pemandu</code>, serta keahlian aktivitas{" "}
          <code className="font-mono text-xs bg-stone-200/70 px-1.5 py-0.5 rounded">pemandu_aktivitas</code>.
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

      {/* Homestay Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form
          onSubmit={handleAddHomestay}
          className="rounded-2xl bg-white p-5 border border-stone-200/80 shadow-xs space-y-4 h-fit"
        >
          <h3 className="font-semibold text-stone-900 flex items-center gap-2">
            <Home className="w-4 h-4 text-emerald-700" />
            Tambah Homestay Warga
          </h3>
          <div className="space-y-3 text-sm">
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Pemilik (Warga)</label>
              <select
                required
                value={hsWargaId}
                onChange={(e) => setHsWargaId(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 bg-white"
              >
                {wargaList.map((w) => {
                  const desaObj = Array.isArray(w.desa) ? w.desa[0] : w.desa;
                  return (
                    <option key={w.id_warga} value={w.id_warga}>
                      {w.nama} ({desaObj?.nama_desa ?? "-"})
                    </option>
                  );
                })}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">
                Nama Homestay
              </label>
              <input
                required
                value={namaHomestay}
                onChange={(e) => setNamaHomestay(e.target.value)}
                placeholder="Contoh: Homestay Sawah Indah"
                className="w-full rounded-xl border border-stone-300 px-3 py-2"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Kapasitas (Org)
                </label>
                <input
                  type="number"
                  min={1}
                  value={kapasitas}
                  onChange={(e) => setKapasitas(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Harga / Malam
                </label>
                <input
                  type="number"
                  min={0}
                  value={hargaMalam}
                  onChange={(e) => setHargaMalam(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2"
                />
              </div>
            </div>
          </div>
          <button
            type="submit"
            disabled={loading || wargaList.length === 0}
            className="w-full py-2.5 px-4 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 disabled:opacity-50"
          >
            Simpan Homestay
          </button>
        </form>

        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4 content-start">
          {homestayList.map((hs) => {
            const desaObj = hs.warga
              ? Array.isArray(hs.warga.desa)
                ? hs.warga.desa[0]
                : hs.warga.desa
              : null;
            return (
              <div
                key={hs.id_homestay}
                className="rounded-2xl bg-white p-5 border border-stone-200/80 shadow-xs flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-semibold text-emerald-700">
                      {desaObj?.nama_desa ?? "-"}
                    </span>
                    <h4 className="font-bold text-stone-900 mt-0.5">{hs.nama_homestay}</h4>
                    <p className="text-xs text-stone-500 mt-1">
                      Pemilik: {hs.warga?.nama ?? "-"}
                      {hs.warga?.no_hp ? ` (${hs.warga.no_hp})` : ""}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteHomestay(hs.id_homestay, hs.nama_homestay)}
                    className="p-1.5 text-stone-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-xs">
                  <span className="px-2.5 py-1 rounded-lg bg-stone-100 text-stone-700 font-medium">
                    Kapasitas {hs.kapasitas} tamu
                  </span>
                  <span className="font-mono text-sm font-bold text-emerald-700">
                    {formatRupiah(hs.harga_malam)} / malam
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Pemandu Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-5">
          <form
            onSubmit={handleAddPemandu}
            className="rounded-2xl bg-white p-5 border border-stone-200/80 shadow-xs space-y-4"
          >
            <h3 className="font-semibold text-stone-900 flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-emerald-700" />
              Daftarkan Warga Jadi Pemandu
            </h3>
            {availableWargaForGuide.length === 0 ? (
              <p className="text-xs text-stone-500">
                Semua warga terdaftar sudah menjadi pemandu. Tambah warga baru terlebih dahulu di menu Desa & Warga.
              </p>
            ) : (
              <div className="space-y-3 text-sm">
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">
                    Pilih Warga (Relasi 1:1)
                  </label>
                  <select
                    required
                    value={pemanduWargaId}
                    onChange={(e) => setPemanduWargaId(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 bg-white"
                  >
                    {availableWargaForGuide.map((w) => (
                      <option key={w.id_warga} value={w.id_warga}>
                        {w.nama} ({w.peran})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">Bahasa</label>
                  <input
                    required
                    value={bahasa}
                    onChange={(e) => setBahasa(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">
                    Tarif Harian (IDR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={tarifHarian}
                    onChange={(e) => setTarifHarian(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">Deskripsi</label>
                  <textarea
                    rows={2}
                    value={deskripsiPemandu}
                    onChange={(e) => setDeskripsiPemandu(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 px-4 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800"
                >
                  Simpan Pemandu
                </button>
              </div>
            )}
          </form>

          <form
            onSubmit={handleAssignSkill}
            className="rounded-2xl bg-white p-5 border border-stone-200/80 shadow-xs space-y-3"
          >
            <h3 className="font-semibold text-stone-900 flex items-center gap-2 text-sm">
              <Award className="w-4 h-4 text-amber-600" />
              Tambah Keahlian Pemandu
            </h3>
            <div className="space-y-2.5 text-sm">
              <select
                value={skillPemanduId}
                onChange={(e) => setSkillPemanduId(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 bg-white"
              >
                {pemanduList.map((p) => (
                  <option key={p.id_pemandu} value={p.id_pemandu}>
                    {p.warga?.nama ?? `Pemandu #${p.id_pemandu}`}
                  </option>
                ))}
              </select>
              <select
                value={skillAktivitasId}
                onChange={(e) => setSkillAktivitasId(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 bg-white"
              >
                {aktivitasList.map((a) => (
                  <option key={a.id_aktivitas} value={a.id_aktivitas}>
                    {a.nama_aktivitas}
                  </option>
                ))}
              </select>
              <select
                value={levelKeahlian}
                onChange={(e) => setLevelKeahlian(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 bg-white"
              >
                <option value="Dasar">Dasar</option>
                <option value="Menengah">Menengah</option>
                <option value="Ahli">Ahli</option>
              </select>
              <button
                type="submit"
                disabled={loading || pemanduList.length === 0}
                className="w-full py-2 px-4 rounded-xl bg-stone-900 text-white text-sm font-medium hover:bg-stone-800 flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Simpan Keahlian
              </button>
            </div>
          </form>
        </div>

        <div className="lg:col-span-2 space-y-4">
          {pemanduList.map((p) => {
            const desaObj = p.warga
              ? Array.isArray(p.warga.desa)
                ? p.warga.desa[0]
                : p.warga.desa
              : null;

            return (
              <div
                key={p.id_pemandu}
                className="rounded-2xl bg-white p-5 border border-stone-200/80 shadow-xs space-y-3"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="text-xs font-semibold text-emerald-700">
                      {desaObj?.nama_desa ?? "-"}
                    </span>
                    <h4 className="font-bold text-stone-900 text-base">
                      {p.warga?.nama ?? "Pemandu"}
                    </h4>
                    <p className="text-xs text-stone-500 mt-0.5">
                      Bahasa: {p.bahasa} · Tarif:{" "}
                      <span className="font-mono font-semibold text-stone-800">
                        {formatRupiah(p.tarif_harian)}/hari
                      </span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeletePemandu(p.id_pemandu)}
                    className="p-1.5 text-stone-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {p.deskripsi && <p className="text-xs text-stone-600">{p.deskripsi}</p>}

                <div className="flex flex-wrap gap-2 pt-2 border-t border-stone-100">
                  {(p.pemandu_aktivitas ?? []).map((pa) => {
                    const akt = Array.isArray(pa.aktivitas) ? pa.aktivitas[0] : pa.aktivitas;
                    return (
                      <span
                        key={pa.id_aktivitas}
                        className="text-xs px-2.5 py-1 rounded-full bg-amber-50 text-amber-900 border border-amber-200"
                      >
                        {akt?.nama_aktivitas ?? "Aktivitas"} ·{" "}
                        <strong className="font-semibold">{pa.level_keahlian}</strong>
                      </span>
                    );
                  })}
                  {(!p.pemandu_aktivitas || p.pemandu_aktivitas.length === 0) && (
                    <span className="text-xs text-stone-400">Belum ada keahlian aktivitas.</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
