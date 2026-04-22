import { scoreColor } from "../lib/utils";

interface Props { score: number; grade: string; size?: "sm" | "lg"; }

export default function HealthRing({ score, grade, size = "lg" }: Props) {
  const r = size === "lg" ? 54 : 32;
  const stroke = size === "lg" ? 8 : 5;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (score / 100) * circumference;
  const dim = (r + stroke) * 2;

  const strokeColor =
    score >= 80 ? "#10b981" :
    score >= 65 ? "#3b82f6" :
    score >= 50 ? "#f59e0b" : "#ef4444";

  return (
    <div className="flex flex-col items-center gap-1">
      <svg width={dim} height={dim} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={r + stroke} cy={r + stroke} r={r} fill="none" stroke="#1e2a3a" strokeWidth={stroke} />
        <circle
          cx={r + stroke} cy={r + stroke} r={r}
          fill="none" stroke={strokeColor} strokeWidth={stroke}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.6s ease" }}
        />
      </svg>
      <div className="text-center" style={{ marginTop: -(dim / 2 + 24) }}>
        <div className={`font-bold ${size === "lg" ? "text-4xl" : "text-xl"} ${scoreColor(score)}`}>
          {score}
        </div>
        <div className={`text-slate-400 ${size === "lg" ? "text-sm" : "text-xs"}`}>{grade}</div>
      </div>
      <div style={{ marginTop: dim / 2 - 12 }} />
    </div>
  );
}
