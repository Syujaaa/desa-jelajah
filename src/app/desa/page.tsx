import { createClient } from "@/lib/supabase/server";
import DesaManager from "@/components/DesaManager";

export const dynamic = "force-dynamic";

export default async function DesaPage() {
  const supabase = await createClient();

  const [{ data: desaList }, { data: wargaList }] = await Promise.all([
    supabase
      .from("desa")
      .select("id_desa, nama_desa, kabupaten, deskripsi, kas_desa(id_kas, id_desa, saldo)")
      .order("id_desa"),
    supabase
      .from("warga")
      .select("id_warga, id_desa, nama, no_hp, peran, desa(nama_desa)")
      .order("id_warga"),
  ]);

  return <DesaManager initialDesa={desaList ?? []} initialWarga={wargaList ?? []} />;
}
