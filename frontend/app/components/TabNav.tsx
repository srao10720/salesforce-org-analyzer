"use client";

export type Tab = "overview" | "security" | "automation" | "users" | "performance" | "advisor";

const TABS: { id: Tab; label: string }[] = [
  { id: "overview",    label: "Overview" },
  { id: "security",   label: "Security" },
  { id: "automation", label: "Automation" },
  { id: "users",      label: "Users & Adoption" },
  { id: "performance",label: "Performance" },
  { id: "advisor",    label: "AI Advisor" },
];

interface Props { active: Tab; onChange: (t: Tab) => void; }

export default function TabNav({ active, onChange }: Props) {
  return (
    <div className="border-b border-slate-800 bg-[#161b27]">
      <div className="max-w-7xl mx-auto px-6">
        <nav className="flex gap-1 overflow-x-auto">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => onChange(t.id)}
              className={`px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
                active === t.id
                  ? "border-blue-500 text-blue-400"
                  : "border-transparent text-slate-400 hover:text-slate-200"
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}
