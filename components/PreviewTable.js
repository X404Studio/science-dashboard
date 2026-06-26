// components/PreviewTable.js
// แสดงตัวอย่างข้อมูล 10 แถวแรกหลัง upload

export default function PreviewTable({ columns, rows }) {
  if (!columns || !rows) return null;

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200">
      <table className="min-w-full text-sm">
        <thead>
          <tr className="bg-slate-700 text-white">
            {columns.map((col) => (
              <th
                key={col}
                className="px-3 py-2 text-left font-medium whitespace-nowrap tracking-wide text-xs"
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr
              key={i}
              className={i % 2 === 0 ? "bg-white" : "bg-slate-50"}
            >
              {columns.map((col) => (
                <td
                  key={col}
                  className="px-3 py-1.5 text-slate-700 whitespace-nowrap border-b border-slate-100"
                >
                  {row[col] ?? "—"}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
