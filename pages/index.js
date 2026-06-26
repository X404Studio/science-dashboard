// pages/index.js
// หน้าแรก — link ไปหน้า upload

import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-6 p-6">
      <div className="text-center">
        <p className="text-5xl mb-4">🎓</p>
        <h1 className="text-2xl font-bold text-slate-800">
          Innovative Information System
        </h1>
        <p className="text-slate-500 mt-1">คณะวิทยาศาสตร์ ศรีราชา</p>
      </div>

      <div className="flex flex-col gap-3 w-full max-w-xs">
        <Link
          href="/upload"
          className="block text-center py-3 px-6 bg-slate-700 text-white font-medium rounded-xl hover:bg-slate-800 transition-colors"
        >
          📥 นำเข้าข้อมูล
        </Link>
        <Link
          href="/dashboard"
          className="block text-center py-3 px-6 bg-white border border-slate-300 text-slate-700 font-medium rounded-xl hover:bg-slate-50 transition-colors"
        >
          📊 ดู Dashboard (เร็วๆ นี้)
        </Link>
      </div>
    </div>
  );
}
