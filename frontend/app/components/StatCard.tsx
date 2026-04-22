interface Props {
  label: string;
  value: string | number;
  sub?: string;
  accent?: string;
  warning?: boolean;
}

export default function StatCard({ label, value, sub, accent, warning }: Props) {
  return (
    <div className={`rounded-xl p-5 border ${warning ? "bg-red-950/30 border-red-800/40" : "bg-[#1c2333] border-slate-800"}`}>
      <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">{label}</p>
      <p className={`text-2xl font-bold ${accent ?? "text-white"}`}>{value}</p>
      {sub && <p className="text-xs text-slate-500 mt-1">{sub}</p>}
    </div>
  );
}
