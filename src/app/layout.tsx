import type { Metadata } from "next";
import AppShell from "@/components/AppShell";
import "./globals.css";

export const metadata: Metadata = {
  title: "Desa Wisata SBD — Sistem Manajemen Ekowisata & Bagi Hasil",
  description:
    "Aplikasi Next.js dan Supabase untuk pengelolaan desa wisata, kas desa, warga, homestay, pemandu, paket wisata, aturan kuota, booking, bagi hasil, dan ulasan.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="min-h-full">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
