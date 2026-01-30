interface SummaryCardProps {
  title: string;
  value: number | string;
  color: string;
  isNumeric?: boolean;
  unit?: string;
}

export function SummaryCard({
  title,
  value,
  color,
  isNumeric = true,
  unit = "",
}: SummaryCardProps) {
  return (
    <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-200 group relative overflow-hidden transition-all hover:shadow-md">
      <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1 group-hover:text-indigo-400 transition-colors">
        {title}
      </div>
      <div className={`text-lg font-black font-mono ${color}`}>
        {isNumeric ? `¥${Math.round(Number(value) || 0).toLocaleString()}` : value + ' ' + unit}
      </div>
    </div>
  );
}
