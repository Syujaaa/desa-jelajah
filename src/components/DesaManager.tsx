"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { formatRupiah } from "@/lib/format";
import { MapPin, Plus, Trash2, Users, Wallet, Edit3, Check, X } from "lucide-react";

type KasItem = { id_kas: number; id_desa: number; saldo: number };
type DesaItem = {
  id_desa: number;
  nama_desa: string;
  kabupaten: string;
  deskripsi: string | null;
  kas_desa: KasItem | KasItem[] | null;
};
type WargaItem = {
  id_warga: number;
  id_desa: number;
  nama: string;
  no_hp: string | null;
  peran: string;
  desa: { nama_desa: string } | { nama_desa: string }[] | null;
};

export default function DesaManager({
  initialDesa,
  initialWarga,
}: {
  initialDesa: DesaItem[];
  initialWarga: WargaItem[];
}) {
  const router = useRouter();
  const supabase = createClient();

  const [namaDesa, setNamaDesa] = useState("");
  const [kabupaten, setKabupaten] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [saldoAwal, setSaldoAwal] = useState("0");

  const [wargaDesaId, setWargaDesaId] = useState(
    initialDesa[0]?.id_desa ? String(initialDesa[0].id_desa) : ""
  );
  const [wargaNama, setWargaNama] = useState("");
  const [wargaHp, setWargaHp] = useState("");
  const [wargaPeran, setWargaPeran] = useState("Pemilik Homestay");

  const [editingKasId, setEditingKasId] = useState<number | null>(null);
  const [editingSaldo, setEditingSaldo] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function handleAddDesa(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const { data: newDesa, error: desaErr } = await supabase
      .from("desa")
      .insert({
        nama_desa: namaDesa.trim(),
        kabupaten: kabupaten.trim(),
        deskripsi: deskripsi.trim() || null,
      })
      .select("id_desa")
      .single();

    if (desaErr || !newDesa) {
      setMessage({ type: "err", text: desaErr?.message ?? "Gagal menambahkan desa." });
      setLoading(false);
      return;
    }

    const { error: kasErr } = await supabase.from("kas_desa").insert({
      id_desa: newDesa.id_desa,
      saldo: Number(saldoAwal) || 0,
    });

    if (kasErr) {
      setMessage({ type: "err", text: `Desa dibuat, tapi kas gagal: ${kasErr.message}` });
    } else {
      setMessage({ type: "ok", text: "Desa wisata dan akun Kas Desa berhasil ditambahkan." });
      setNamaDesa("");
      setKabupaten("");
      setDeskripsi("");
      setSaldoAwal("0");
      if (!wargaDesaId) setWargaDesaId(String(newDesa.id_desa));
    }
    setLoading(false);
    router.refresh();
  }

  async function handleUpdateKas(idKas: number) {
    setLoading(true);
    setMessage(null);
    const { error } = await supabase
      .from("kas_desa")
      .update({ saldo: Number(editingSaldo) || 0 })
      .eq("id_kas", idKas);

    if (error) {
      setMessage({ type: "err", text: error.message });
    } else {
      setMessage({ type: "ok", text: "Saldo Kas Desa diperbarui." });
      setEditingKasId(null);
    }
    setLoading(false);
    router.refresh();
  }

  async function handleDeleteDesa(idDesa: number, nama: string) {
    if (!confirm(`Hapus ${nama}? Semua warga & paket terkait akan ikut terhapus.`)) return;
    setLoading(true);
    setMessage(null);
    const { error } = await supabase.from("desa").delete().eq("id_desa", idDesa);
    if (error) {
      setMessage({ type: "err", text: `Gagal menghapus desa: ${error.message}` });
    } else {
      setMessage({ type: "ok", text: `${nama} berhasil dihapus.` });
    }
    setLoading(false);
    router.refresh();
  }

  async function handleAddWarga(e: React.FormEvent) {
    e.preventDefault();
    if (!wargaDesaId) return;
    setLoading(true);
    setMessage(null);

    const { error } = await supabase.from("warga").insert({
      id_desa: Number(wargaDesaId),
      nama: wargaNama.trim(),
      no_hp: wargaHp.trim() || null,
      peran: wargaPeran,
    });

    if (error) {
      setMessage({ type: "err", text: error.message });
    } else {
      setMessage({ type: "ok", text: "Data warga berhasil ditambahkan." });
      setWargaNama("");
      setWargaHp("");
    }
    setLoading(false);
    router.refresh();
  }

  async function handleDeleteWarga(idWarga: number, nama: string) {
    if (!confirm(`Hapus warga ${nama}?`)) return;
    setLoading(true);
    const { error } = await supabase.from("warga").delete().eq("id_warga", idWarga);
    if (error) {
      setMessage({ type: "err", text: error.message });
    } else {
      setMessage({ type: "ok", text: `${nama} dihapus.` });
    }
    setLoading(false);
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-stone-900">Desa Wisata, Kas Desa & Warga</h2>
        <p className="text-sm text-stone-600 mt-1">
          Kelola entitas <code className="font-mono text-xs bg-stone-200/70 px-1.5 py-0.5 rounded">desa</code>,
          relasi 1:1 <code className="font-mono text-xs bg-stone-200/70 px-1.5 py-0.5 rounded">kas_desa</code>,
          dan penduduk lokal pada tabel <code className="font-mono text-xs bg-stone-200/70 px-1.5 py-0.5 rounded">warga</code>.
        </p>
      </div>

      {message && (
        <div
          className={`px-4 py-3 rounded-xl text-sm border ${
            message.type === "ok"
              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
              : "bg-rose-50 text-rose-800 border-rose-200"
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Desa + Kas Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form
          onSubmit={handleAddDesa}
          className="rounded-2xl bg-white p-5 border border-stone-200/80 shadow-xs space-y-4 h-fit"
        >
          <h3 className="font-semibold text-stone-900 flex items-center gap-2">
            <Plus className="w-4 h-4 text-emerald-700" />
            Tambah Desa & Kas Desa
          </h3>
          <div className="space-y-3 text-sm">
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Nama Desa</label>
              <input
                required
                value={namaDesa}
                onChange={(e) => setNamaDesa(e.target.value)}
                placeholder="Contoh: Desa Wisata Pujon Kidul"
                className="w-full rounded-xl border border-stone-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Kabupaten</label>
              <input
                required
                value={kabupaten}
                onChange={(e) => setKabupaten(e.target.value)}
                placeholder="Contoh: Kabupaten Malang"
                className="w-full rounded-xl border border-stone-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">
                Saldo Awal Kas Desa (IDR)
              </label>
              <input
                type="number"
                min={0}
                value={saldoAwal}
                onChange={(e) => setSaldoAwal(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Deskripsi</label>
              <textarea
                rows={3}
                value={deskripsi}
                onChange={(e) => setDeskripsi(e.target.value)}
                placeholder="Potensi alam, budaya, atau ekowisata desa..."
                className="w-full rounded-xl border border-stone-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 disabled:opacity-50 transition-colors"
          >
            Simpan Desa & Kas
          </button>
        </form>

        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4 content-start">
          {initialDesa.map((d) => {
            const kas = Array.isArray(d.kas_desa) ? d.kas_desa[0] : d.kas_desa;
            const isEditing = kas && editingKasId === kas.id_kas;

            return (
              <div
                key={d.id_desa}
                className="rounded-2xl bg-white p-5 border border-stone-200/80 shadow-xs flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-bold text-stone-900 flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-emerald-700 shrink-0" />
                        {d.nama_desa}
                      </h4>
                      <p className="text-xs text-stone-500 mt-0.5">{d.kabupaten}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteDesa(d.id_desa, d.nama_desa)}
                      className="p-1.5 text-stone-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                      title="Hapus desa"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    {d.deskripsi ?? "Belum ada deskripsi desa."}
                  </p>
                </div>

                <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs text-stone-600">
                    <Wallet className="w-4 h-4 text-emerald-700" />
                    <span>Kas Desa:</span>
                  </div>
                  {isEditing ? (
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        value={editingSaldo}
                        onChange={(e) => setEditingSaldo(e.target.value)}
                        className="w-28 rounded-lg border border-stone-300 px-2 py-1 text-xs font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => handleUpdateKas(kas.id_kas)}
                        className="p-1 rounded-lg bg-emerald-600 text-white"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingKasId(null)}
                        className="p-1 rounded-lg bg-stone-200 text-stone-700"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-bold text-emerald-700">
                        {formatRupiah(kas?.saldo ?? 0)}
                      </span>
                      {kas && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingKasId(kas.id_kas);
                            setEditingSaldo(String(kas.saldo));
                          }}
                          className="p-1 text-stone-400 hover:text-emerald-700"
                          title="Edit saldo kas"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Warga Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form
          onSubmit={handleAddWarga}
          className="rounded-2xl bg-white p-5 border border-stone-200/80 shadow-xs space-y-4 h-fit"
        >
          <h3 className="font-semibold text-stone-900 flex items-center gap-2">
            <Users className="w-4 h-4 text-emerald-700" />
            Tambah Warga Desa
          </h3>
          <div className="space-y-3 text-sm">
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Desa</label>
              <select
                required
                value={wargaDesaId}
                onChange={(e) => setWargaDesaId(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
              >
                {initialDesa.map((d) => (
                  <option key={d.id_desa} value={d.id_desa}>
                    {d.nama_desa}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Nama Lengkap</label>
              <input
                required
                value={wargaNama}
                onChange={(e) => setWargaNama(e.target.value)}
                placeholder="Contoh: Pak Slamet Riyadi"
                className="w-full rounded-xl border border-stone-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">No. HP / WA</label>
              <input
                value={wargaHp}
                onChange={(e) => setWargaHp(e.target.value)}
                placeholder="0812xxxxxxxx"
                className="w-full rounded-xl border border-stone-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Peran</label>
              <select
                value={wargaPeran}
                onChange={(e) => setWargaPeran(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
              >
                <option value="Pemilik Homestay">Pemilik Homestay</option>
                <option value="Pemandu">Pemandu</option>
                <option value="Pengelola Aktivitas">Pengelola Aktivitas</option>
                <option value="Pengelola Desa">Pengelola Desa</option>
                <option value="Pengrajin">Pengrajin</option>
              </select>
            </div>
          </div>
          <button
            type="submit"
            disabled={loading || initialDesa.length === 0}
            className="w-full py-2.5 px-4 rounded-xl bg-stone-900 text-white text-sm font-semibold hover:bg-stone-800 disabled:opacity-50 transition-colors"
          >
            Simpan Warga
          </button>
        </form>

        <div className="lg:col-span-2 rounded-2xl bg-white border border-stone-200/80 shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-stone-100">
            <h3 className="font-semibold text-stone-900">Daftar Warga Penggerak Wisata</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-stone-50 text-xs uppercase text-stone-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Nama</th>
                  <th className="px-5 py-3 font-medium">Desa</th>
                  <th className="px-5 py-3 font-medium">Peran</th>
                  <th className="px-5 py-3 font-medium">No. HP</th>
                  <th className="px-5 py-3 font-medium text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {initialWarga.map((w) => {
                  const desaObj = Array.isArray(w.desa) ? w.desa[0] : w.desa;
                  return (
                    <tr key={w.id_warga} className="hover:bg-stone-50/60">
                      <td className="px-5 py-3 font-medium text-stone-900">{w.nama}</td>
                      <td className="px-5 py-3 text-stone-600">{desaObj?.nama_desa ?? "-"}</td>
                      <td className="px-5 py-3">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-800 border border-emerald-200">
                          {w.peran}
                        </span>
                      </td>
                      <td className="px-5 py-3 font-mono text-xs text-stone-600">
                        {w.no_hp ?? "-"}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteWarga(w.id_warga, w.nama)}
                          className="p-1.5 text-stone-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                          title="Hapus warga"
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
    </div>
  );
}
