"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

const siteName = process.env.NEXT_PUBLIC_SITE_NAME ?? "Josefitness";

export default function AdminHeader() {
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <header className="bg-slate-900 text-white">
      <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
        <Link href="/admin" className="font-bold text-lg">
          {siteName} <span className="text-slate-400 font-normal">· Panel</span>
        </Link>
        <button
          onClick={logout}
          className="text-sm text-slate-300 hover:text-white border border-slate-600 rounded-lg px-3 py-1.5 transition"
        >
          Cerrar sesión
        </button>
      </div>
    </header>
  );
}
