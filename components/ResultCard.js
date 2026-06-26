// components/ResultCard.js
// แสดงผลสรุปหลัง insert ลง DB

export default function ResultCard({ result, onReset }) {
  if (!result) return null;

  const isOk      = result.status === "ok";
  const isPartial = result.status === "partial";

  return (
    <div className={`rounded-xl border p-6 ${
      isOk      ? "bg-green-50  border-green-200" :
      isPartial ? "bg-yellow-50 border-yellow-200" :
                  "bg-red-50   border-red-200"
    }`}>
      {/* Icon + Title */}
      <div className="flex items-center gap-3 mb-4">
        <span className="text-3xl">
          {isOk ? "✅" : isPartial ? "⚠️" : "❌"}
        </span>
        <h2 className="text-lg font-semibold text-slate-800">
          {isOk
            ? "นำเข้าข้อมูลสำเร็จ"
            : isPartial
            ? "นำเข้าบางส่วน — มีข้อผิดพลาด"
            : "นำเข้าไม่สำเร็จ"}
        </h2>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        <StatBox label="นำเข้าสำเร็จ"   value={result.inserted ?? 0}     color="text-green-700"  />
        <StatBox label="ข้ามซ้ำ (PK)"   value={result.skipped ?? 0}      color="text-slate-500"  />
        <StatBox label="เกิดข้อผิดพลาด" value={result.error_count ?? 0}  color="text-red-600"    />
      </div>

      {/* Error rows */}
      {result.error_rows && result.error_rows.length > 0 && (
        <div className="mt-4">
          <p className="text-sm font-medium text-red-700 mb-2">
            แถวที่มีปัญหา (แสดงสูงสุด 20 แถว)
          </p>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {result.error_rows.map((e, i) => (
              <div key={i} className="bg-red-100 rounded p-2 text-xs text-red-800">
                <span className="font-semibold">แถว {e.row}:</span> {e.error}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Reset button */}
      <button
        onClick={onReset}
        className="mt-5 px-4 py-2 bg-slate-700 text-white rounded-lg text-sm hover:bg-slate-800 transition-colors"
      >
        นำเข้าไฟล์ถัดไป
      </button>
    </div>
  );
}

function StatBox({ label, value, color }) {
  return (
    <div className="bg-white rounded-lg border border-slate-200 p-3 text-center">
      <p className={`text-2xl font-bold ${color}`}>{value}</p>
      <p className="text-xs text-slate-500 mt-0.5">{label}</p>
    </div>
  );
}
