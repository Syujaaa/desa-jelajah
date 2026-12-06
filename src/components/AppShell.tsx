"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  MapPin,
  Compass,
  Home,
  CalendarCheck,
  Wallet,
  Menu,
  X,
  Database,
  TreePine,
} from "lucide-react";

const navItems = [
  { href: "/", label: "Ringkasan", icon: LayoutDashboard },
  { href: "/desa", label: "Desa, Kas & Warga", icon: MapPin },
  { href: "/paket", label: "Paket & Aktivitas", icon: Compass },
  { href: "/layanan", label: "Homestay & Pemandu", icon: Home },
  { href: "/booking", label: "Booking & Wisatawan", icon: CalendarCheck },
  { href: "/keuangan", label: "Bagi Hasil & Ulasan", icon: Wallet },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-[#f7f5f0] text-[#1c241e]">
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-68 bg-[#0f3d2c] text-emerald-50 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-5 py-5 border-b border-emerald-800/70">
          <Link href="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300">
              <TreePine className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-base tracking-tight text-white">Desa Wisata</p>
              <p className="text-xs text-emerald-200/80">Sistem Ekowisata & SBD</p>
            </div>
          </Link>
          <button
            type="button"
            className="lg:hidden p-1.5 rounded-lg hover:bg-emerald-800/60"
            onClick={() => setOpen(false)}
            aria-label="Tutup menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  active
                    ? "bg-emerald-700/80 text-white shadow-sm ring-1 ring-emerald-500/40"
                    : "text-emerald-100/80 hover:bg-emerald-800/50 hover:text-white"
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? "text-amber-300" : "text-emerald-300/80"}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 m-3 rounded-xl bg-emerald-950/60 border border-emerald-800/70 text-xs space-y-1.5">
          <div className="flex items-center gap-2 text-emerald-200 font-medium">
            <Database className="w-3.5 h-3.5 text-emerald-400" />
            <span>Supabase PostgreSQL</span>
          </div>
          <p className="text-emerald-300/70 leading-relaxed">
            17 tabel aktif sesuai ERD: desa, kas, warga, paket, aktivitas, kuota, homestay, pemandu, booking, bagi hasil & ulasan.
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 bg-[#f7f5f0]/90 backdrop-blur border-b border-stone-200/80 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="lg:hidden p-2 rounded-lg border border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
              onClick={() => setOpen(true)}
              aria-label="Buka menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-sm sm:text-base font-semibold text-stone-900">
                Platform Manajemen Desa Wisata Terpadu
              </h1>
              <p className="text-xs text-stone-500 hidden sm:block">
                Terhubung langsung ke Supabase (Next.js App Router + SSR)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-medium px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Supabase Live</span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
