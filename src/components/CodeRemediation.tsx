import React, { useState } from "react";
import { THREAT_CATALOG } from "../data/threatData";
import {
  ShieldCheck,
  ShieldAlert,
  Copy,
  Check,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";

export const CodeRemediation: React.FC = () => {
  const [selectedLabId, setSelectedLabId] = useState<string>("THR-001");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const labItems = THREAT_CATALOG.filter((t) => t.vulnerableCode && t.remediatedCode);
  const activeLab = labItems.find((l) => l.id === selectedLabId) || labItems[0];

  const copyCode = (codeText: string, key: string) => {
    navigator.clipboard.writeText(codeText);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-[#111] border border-slate-800 rounded-lg p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                Vulnerability Assessment & Code Remediation Workbench
              </h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                PCI-DSS v4.0 & OWASP MASVS
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 max-w-3xl">
              Inspect vulnerable mobile payment code implementations alongside cryptographically hardened, production-grade remediations for Android Kotlin, iOS Swift, and Gateway API microservices.
            </p>
          </div>
        </div>

        {/* Lab Topic Selector Pills */}
        <div className="mt-4 pt-3 border-t border-slate-800 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {labItems.map((lab) => {
            const isSelected = lab.id === selectedLabId;
            return (
              <button
                key={lab.id}
                id={`lab-tab-${lab.id}`}
                onClick={() => setSelectedLabId(lab.id)}
                className={`px-3 py-1.5 rounded text-xs font-mono whitespace-nowrap transition-all flex items-center gap-2 border ${
                  isSelected
                    ? "bg-[#222] text-emerald-400 border-emerald-500/60 font-semibold"
                    : "bg-[#1a1a1a] text-slate-400 border-slate-800 hover:text-white"
                }`}
              >
                <span className="text-[10px] text-slate-500">{lab.id}</span>
                <span>{lab.title.split(":")[0]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Lab Deep Diff Viewer */}
      {activeLab && (
        <div className="space-y-4">
          {/* Metadata Bar */}
          <div className="bg-[#111] border border-slate-800 rounded-lg p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center space-x-3">
              <span className="font-mono text-emerald-400 font-bold">{activeLab.id}</span>
              <h3 className="font-bold text-white text-xs">{activeLab.title}</h3>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-[#1a1a1a] text-slate-300 border border-slate-800 font-mono text-[10px]">
                {activeLab.owaspMobile}
              </span>
              <span className="px-2 py-0.5 rounded bg-[#1a1a1a] text-slate-400 font-mono text-[10px]">
                {activeLab.cwe}
              </span>
            </div>
          </div>

          {/* Side by Side Diff Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Vulnerable Code (Red Side) */}
            <div className="bg-[#111] border border-slate-800 rounded-lg overflow-hidden flex flex-col">
              <div className="bg-[#1a1a1a] border-b border-slate-800 px-3.5 py-2.5 flex items-center justify-between">
                <div className="flex items-center space-x-2 text-red-400 font-mono">
                  <ShieldAlert className="w-3.5 h-3.5 text-red-400" />
                  <span className="font-bold text-[11px] uppercase">VULNERABLE IMPLEMENTATION</span>
                  <span className="text-[10px] bg-[#111] px-1.5 py-0.5 rounded text-slate-400 border border-slate-800">
                    {activeLab.vulnerableCode?.filename}
                  </span>
                </div>
                <button
                  onClick={() => copyCode(activeLab.vulnerableCode!.code, "vuln")}
                  className="text-[10px] text-slate-400 hover:text-white flex items-center gap-1 font-mono"
                >
                  {copiedKey === "vuln" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedKey === "vuln" ? "COPIED" : "COPY"}</span>
                </button>
              </div>

              <div className="p-3.5 bg-[#0a0a0a] flex-1 overflow-x-auto">
                <pre className="font-mono text-[11px] text-red-300 leading-relaxed">
                  {activeLab.vulnerableCode?.code}
                </pre>
              </div>

              <div className="p-3 bg-[#1a1a1a] border-t border-slate-800 text-[11px] text-slate-300 leading-relaxed font-mono">
                <strong className="text-red-400 block mb-0.5 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
                  Root Cause Analysis:
                </strong>
                <p className="font-sans text-xs text-slate-400 mt-1">{activeLab.vulnerableCode?.flawExplanation}</p>
              </div>
            </div>

            {/* Remediated Hardened Code (Green Side) */}
            <div className="bg-[#111] border border-slate-800 rounded-lg overflow-hidden flex flex-col">
              <div className="bg-[#1a1a1a] border-b border-slate-800 px-3.5 py-2.5 flex items-center justify-between">
                <div className="flex items-center space-x-2 text-emerald-400 font-mono">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="font-bold text-[11px] uppercase">HARDENED PRODUCTION FIX</span>
                  <span className="text-[10px] bg-[#111] px-1.5 py-0.5 rounded text-slate-400 border border-slate-800">
                    {activeLab.remediatedCode?.filename}
                  </span>
                </div>
                <button
                  onClick={() => copyCode(activeLab.remediatedCode!.code, "hardened")}
                  className="text-[10px] text-slate-400 hover:text-white flex items-center gap-1 font-mono"
                >
                  {copiedKey === "hardened" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedKey === "hardened" ? "COPIED" : "COPY_FIX"}</span>
                </button>
              </div>

              <div className="p-3.5 bg-[#0a0a0a] flex-1 overflow-x-auto">
                <pre className="font-mono text-[11px] text-emerald-300 leading-relaxed">
                  {activeLab.remediatedCode?.code}
                </pre>
              </div>

              <div className="p-3 bg-[#1a1a1a] border-t border-slate-800 text-[11px] text-slate-300 leading-relaxed font-mono">
                <strong className="text-emerald-400 block mb-0.5 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  Remediation Architecture:
                </strong>
                <p className="font-sans text-xs text-slate-400 mt-1">{activeLab.remediatedCode?.fixExplanation}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
