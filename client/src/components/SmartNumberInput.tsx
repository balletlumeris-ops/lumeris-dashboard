import { Minus, Plus } from 'lucide-react';

interface SmartNumberInputProps {
  value: number;
  onChange: (value: number) => void;
  label?: string;
  step?: number;
  min?: number;
  max?: number;
  suffix?: string;
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

const parseDigits = (raw: string): number => {
  const cleaned = String(raw ?? '').replace(/\D/g, '');
  if (cleaned === '') return 0;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : 0;
};

export function SmartNumberInput({
  value,
  onChange,
  label,
  step = 1,
  min = 0,
  max = Infinity,
  suffix = "",
}: SmartNumberInputProps) {
  const safeValue = clamp(Number(value) || 0, min, max);

  const handleIncrease = () => onChange(clamp(safeValue + step, min, max));
  const handleDecrease = () => onChange(clamp(safeValue - step, min, max));

  return (
    <div className="flex flex-col gap-1 w-full">
      {label && (
        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
          {label}
        </label>
      )}
      <div className="flex items-center bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <button
          onClick={handleDecrease}
          className="px-3 py-2 bg-slate-50 hover:bg-slate-100 text-slate-500 transition-colors border-r border-slate-200 active:bg-slate-200"
          type="button"
        >
          <Minus size={14} />
        </button>
        <div className="flex-1 flex items-center justify-center font-mono font-black text-xs text-indigo-600">
          <input
            type="text"
            inputMode="numeric"
            value={safeValue}
            onChange={(e) => {
              const next = parseDigits(e.target.value);
              onChange(clamp(next, min, max));
            }}
            className="w-full text-center bg-transparent border-none focus:ring-0 p-0"
          />
          {suffix && <span className="mr-1 opacity-50 text-[10px]">{suffix}</span>}
        </div>
        <button
          onClick={handleIncrease}
          className="px-3 py-2 bg-slate-50 hover:bg-slate-100 text-slate-500 transition-colors border-l border-slate-200 active:bg-slate-200"
          type="button"
        >
          <Plus size={14} />
        </button>
      </div>
    </div>
  );
}
