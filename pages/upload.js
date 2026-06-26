// pages/upload.js
// หน้านำเข้าข้อมูล — มี 3 state: UPLOAD → PREVIEW → RESULT

import { useState, useEffect, useRef } from "react";
import axios from "axios";
import PreviewTable from "../components/PreviewTable";
import ResultCard   from "../components/ResultCard";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

// ── State machine ──────────────────────────────────────────────────
const STEP = { UPLOAD: "upload", PREVIEW: "preview", RESULT: "result" };

export default function UploadPage() {
  const [step,        setStep]        = useState(STEP.UPLOAD);
  const [tables,      setTables]      = useState([]);   // รายชื่อตารางจาก API
  const [tableName,   setTableName]   = useState("");
  const [file,        setFile]        = useState(null);
  const [dragging,    setDragging]    = useState(false);
  const [loading,     setLoading]     = useState(false);
  const [error,       setError]       = useState("");
  const [previewData, setPreviewData] = useState(null); // ผลจาก /preview
  const [result,      setResult]      = useState(null); // ผลจาก /confirm
  const fileInputRef = useRef(null);

  // โหลดรายชื่อตารางตอนเข้าหน้า
  useEffect(() => {
    axios.get(`${API}/api/tables`)
      .then(res => setTables(res.data))
      .catch(() => setError("ไม่สามารถโหลดรายชื่อตารางได้ — ตรวจสอบว่า API กำลังทำงานอยู่"));
  }, []);

  // ── Drag & Drop handlers ──────────────────────────────────────────
  const onDragOver  = (e) => { e.preventDefault(); setDragging(true);  };
  const onDragLeave = ()  => setDragging(false);
  const onDrop      = (e) => {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) handleFileSelect(dropped);
  };

  const handleFileSelect = (f) => {
    const ext = f.name.split(".").pop().toLowerCase();
    if (!["xlsx","csv"].includes(ext)) {
      setError("รองรับเฉพาะไฟล์ .xlsx และ .csv เท่านั้น");
      return;
    }
    setFile(f);
    setError("");
  };

  // ── Step 1 → 2: ส่งไฟล์ไปตรวจ ────────────────────────────────────
  const handlePreview = async () => {
    if (!tableName) { setError("กรุณาเลือกตารางก่อน");  return; }
    if (!file)      { setError("กรุณาเลือกไฟล์ก่อน");  return; }

    setLoading(true);
    setError("");

    const form = new FormData();
    form.append("table_name", tableName);
    form.append("file",       file);

    try {
      const res = await axios.post(`${API}/api/upload/preview`, form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setPreviewData(res.data);
      setStep(STEP.PREVIEW);
    } catch (e) {
      const detail = e.response?.data?.detail;
      setError(
        Array.isArray(detail) ? detail.join(" / ") :
        typeof detail === "string" ? detail :
        "เกิดข้อผิดพลาด กรุณาลองใหม่"
      );
    } finally {
      setLoading(false);
    }
  };

  // ── Step 2 → 3: ยืนยัน insert ────────────────────────────────────
  const handleConfirm = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await axios.post(`${API}/api/upload/confirm`, {
        table_name:   tableName,
        session_data: previewData.session_data,
      });
      setResult(res.data);
      setStep(STEP.RESULT);
    } catch (e) {
      setError(e.response?.data?.detail || "นำเข้าไม่สำเร็จ");
    } finally {
      setLoading(false);
    }
  };

  // ── Reset กลับ Step 1 ─────────────────────────────────────────────
  const handleReset = () => {
    setStep(STEP.UPLOAD);
    setFile(null);
    setTableName("");
    setPreviewData(null);
    setResult(null);
    setError("");
  };

  // ── Render ────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-slate-800 text-white px-6 py-4 shadow-md">
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <span className="text-2xl">🎓</span>
          <div>
            <h1 className="font-semibold text-base leading-tight">
              ระบบนำเข้าข้อมูล
            </h1>
            <p className="text-slate-400 text-xs">
              คณะวิทยาศาสตร์ ศรีราชา — Innovative Information System
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8">

        {/* Step Indicator */}
        <StepIndicator current={step} />

        {/* ── STEP 1: UPLOAD ── */}
        {step === STEP.UPLOAD && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mt-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-5">
              เลือกตารางและไฟล์ที่ต้องการนำเข้า
            </h2>

            {/* เลือกตาราง */}
            <div className="mb-5">
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                ตาราง
              </label>
              <select
                value={tableName}
                onChange={e => { setTableName(e.target.value); setError(""); }}
                className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400 bg-white"
              >
                <option value="">— เลือกตาราง —</option>
                {tables.map(t => (
                  <option key={t.table_name} value={t.table_name}>
                    {t.label} ({t.table_name})
                  </option>
                ))}
              </select>
            </div>

            {/* Drag & Drop Zone */}
            <div
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              onDrop={onDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`
                border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors
                ${dragging
                  ? "border-slate-500 bg-slate-100"
                  : file
                  ? "border-green-400 bg-green-50"
                  : "border-slate-300 bg-slate-50 hover:bg-slate-100"
                }
              `}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.csv"
                className="hidden"
                onChange={e => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
              />
              {file ? (
                <>
                  <p className="text-3xl mb-2">📄</p>
                  <p className="font-medium text-green-700">{file.name}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    {(file.size / 1024).toFixed(1)} KB — คลิกเพื่อเปลี่ยนไฟล์
                  </p>
                </>
              ) : (
                <>
                  <p className="text-4xl mb-3">📂</p>
                  <p className="font-medium text-slate-600">
                    ลากไฟล์มาวางที่นี่ หรือคลิกเพื่อเลือก
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    รองรับ .xlsx และ .csv (รวมถึง CSV UTF-8, CSV TIS-620)
                  </p>
                </>
              )}
            </div>

            {/* Error */}
            {error && <ErrorBox message={error} />}

            {/* Submit */}
            <button
              onClick={handlePreview}
              disabled={loading}
              className="mt-5 w-full py-3 bg-slate-700 text-white font-medium rounded-lg hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? "กำลังตรวจสอบไฟล์..." : "ตรวจสอบไฟล์ →"}
            </button>
          </div>
        )}

        {/* ── STEP 2: PREVIEW ── */}
        {step === STEP.PREVIEW && previewData && (
          <div className="mt-6 space-y-5">

            {/* Summary cards */}
            <div className="grid grid-cols-3 gap-3">
              <SummaryCard label="ข้อมูลทั้งหมด"       value={`${previewData.total_rows} แถว`} />
              <SummaryCard label="แถวสรุปที่ตัดออก"    value={`${previewData.removed_rows} แถว`} />
              <SummaryCard label="Encoding ที่ตรวจพบ"  value={previewData.encoding} />
            </div>

            {/* Warnings */}
            {previewData.warnings?.length > 0 && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <p className="text-sm font-semibold text-yellow-800 mb-2">
                  ⚠️ ข้อควรระวัง
                </p>
                <ul className="space-y-1">
                  {previewData.warnings.map((w, i) => (
                    <li key={i} className="text-sm text-yellow-700">• {w}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Preview table */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
              <p className="text-sm font-medium text-slate-700 mb-3">
                ตัวอย่างข้อมูล (10 แถวแรก)
              </p>
              <PreviewTable
                columns={previewData.columns}
                rows={previewData.preview}
              />
              {previewData.total_rows > 10 && (
                <p className="text-xs text-slate-400 mt-2">
                  ... และอีก {previewData.total_rows - 10} แถว
                </p>
              )}
            </div>

            {error && <ErrorBox message={error} />}

            {/* Action buttons */}
            <div className="flex gap-3">
              <button
                onClick={handleReset}
                className="flex-1 py-3 border border-slate-300 text-slate-600 font-medium rounded-lg hover:bg-slate-50 transition-colors"
              >
                ← ยกเลิก
              </button>
              <button
                onClick={handleConfirm}
                disabled={loading}
                className="flex-[2] py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {loading
                  ? "กำลังนำเข้า..."
                  : `ยืนยันนำเข้า ${previewData.total_rows} แถว →`}
              </button>
            </div>
          </div>
        )}

        {/* ── STEP 3: RESULT ── */}
        {step === STEP.RESULT && (
          <div className="mt-6">
            <ResultCard result={result} onReset={handleReset} />
          </div>
        )}

      </main>
    </div>
  );
}

// ── Sub-components ─────────────────────────────────────────────────

function StepIndicator({ current }) {
  const steps = [
    { key: STEP.UPLOAD,  label: "เลือกไฟล์" },
    { key: STEP.PREVIEW, label: "ตรวจสอบ"   },
    { key: STEP.RESULT,  label: "สรุปผล"    },
  ];
  const idx = steps.findIndex(s => s.key === current);

  return (
    <div className="flex items-center gap-0 mt-2">
      {steps.map((s, i) => (
        <div key={s.key} className="flex items-center">
          <div className={`
            flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors
            ${i === idx
              ? "bg-slate-700 text-white"
              : i < idx
              ? "bg-green-100 text-green-700"
              : "bg-slate-100 text-slate-400"
            }
          `}>
            <span>{i < idx ? "✓" : i + 1}</span>
            <span>{s.label}</span>
          </div>
          {i < steps.length - 1 && (
            <div className={`h-0.5 w-8 mx-1 ${i < idx ? "bg-green-400" : "bg-slate-200"}`} />
          )}
        </div>
      ))}
    </div>
  );
}

function SummaryCard({ label, value }) {
  return (
    <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-sm">
      <p className="text-xs text-slate-500 mb-1">{label}</p>
      <p className="font-semibold text-slate-800 text-sm">{value}</p>
    </div>
  );
}

function ErrorBox({ message }) {
  return (
    <div className="mt-3 bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">
      ❌ {message}
    </div>
  );
}
