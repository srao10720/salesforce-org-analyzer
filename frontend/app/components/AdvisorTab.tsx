"use client";

import { useState } from "react";
import { AdvisorReport } from "../lib/types";
import { ASSESSMENT_COLOR, RISK_COLOR, EFFORT_BADGE } from "../lib/utils";
import { generateReport } from "../lib/api";

const IMPACT_BADGE: Record<string, string> = {
  high:   "bg-red-900/40    text-red-400    ring-1 ring-red-500/30",
  medium: "bg-amber-900/40  text-amber-400  ring-1 ring-amber-500/30",
  low:    "bg-emerald-900/40 text-emerald-400 ring-1 ring-emerald-500/30",
};

export default function AdvisorTab() {
  const [report, setReport] = useState<AdvisorReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleGenerate() {
    setLoading(true);
    setError(null);
    try {
      setReport(await generateReport());
    } catch {
      setError("Failed to generate report. Ensure the backend is running on port 8003 and ANTHROPIC_API_KEY is set.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5 max-w-4xl">
      {/* Intro */}
      <div className="bg-[#1c2333] rounded-xl p-5 border border-slate-800">
        <h2 className="font-semibold text-white mb-1">AI Org Health Advisor</h2>
        <p className="text-sm text-slate-400 mb-4">
          Claude acts as a Senior Salesforce Solution Architect — analyzing security posture, automation hygiene,
          adoption gaps, and performance bottlenecks to produce a prioritized action plan. The same analysis
          a Salesforce Technical Architect would deliver in an org health review.
        </p>
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg text-sm font-medium transition-colors"
        >
          {loading ? "Analyzing org…" : report ? "Re-analyze" : "Generate Report"}
        </button>
        {report?.cached && (
          <span className="ml-3 text-xs text-slate-500">Cached from this session</span>
        )}
      </div>

      {error && (
        <div className="bg-red-900/20 border border-red-800/40 rounded-xl p-4 text-sm text-red-300">{error}</div>
      )}

      {loading && (
        <div className="bg-[#1c2333] rounded-xl border border-slate-800 p-10 text-center">
          <div className="inline-block w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mb-3" />
          <p className="text-slate-400 text-sm">Claude is reviewing security, automation, adoption, and performance…</p>
        </div>
      )}

      {report && !loading && (
        <>
          {/* Header assessment */}
          <div className={`rounded-xl p-5 border ${ASSESSMENT_COLOR[report.overall_assessment]}`}>
            <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
              <div className="flex items-center gap-3">
                <span className="text-3xl font-bold capitalize">{report.overall_assessment}</span>
                <span className="text-sm opacity-70">org health assessment</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm opacity-70">Estimated risk:</span>
                <span className={`font-semibold capitalize ${RISK_COLOR[report.estimated_risk]}`}>
                  {report.estimated_risk}
                </span>
              </div>
            </div>
            <p className="text-sm leading-relaxed opacity-90">{report.summary}</p>
          </div>

          {/* Priorities */}
          <div className="bg-[#1c2333] rounded-xl border border-slate-800 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-800">
              <h3 className="font-semibold text-white">Top Priorities</h3>
            </div>
            <div className="divide-y divide-slate-800">
              {report.priorities.map((p, i) => (
                <div key={i} className="px-5 py-4 flex items-start gap-3">
                  <span className="text-slate-500 text-sm w-5 flex-shrink-0 mt-0.5">{i + 1}.</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                      <span className="font-medium text-white text-sm">{p.category}</span>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${IMPACT_BADGE[p.impact]}`}>
                        {p.impact} impact
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${EFFORT_BADGE[p.effort]}`}>
                        {p.effort} effort
                      </span>
                    </div>
                    <p className="text-sm text-slate-300 mb-2">{p.finding}</p>
                    <div className="flex items-start gap-2 bg-slate-800/60 rounded-lg p-2.5">
                      <span className="text-blue-400 text-xs font-medium mt-0.5 flex-shrink-0">Action</span>
                      <p className="text-xs text-slate-300 leading-relaxed">{p.action}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick wins */}
          <div className="bg-[#1c2333] rounded-xl border border-slate-800 p-5">
            <h3 className="font-semibold text-white mb-4">Quick Wins (under 2 hours each)</h3>
            <ul className="space-y-3">
              {report.quick_wins.map((w, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-blue-900/40 border border-blue-700/40 text-blue-400 text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <p className="text-sm text-slate-300">{w}</p>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </div>
  );
}
