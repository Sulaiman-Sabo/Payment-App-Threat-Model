/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Header, ActiveTab } from "./components/Header";
import { ArchitectureMap } from "./components/ArchitectureMap";
import { ThreatMatrix } from "./components/ThreatMatrix";
import { AttackSimulator } from "./components/AttackSimulator";
import { CodeRemediation } from "./components/CodeRemediation";
import { DefensePanel } from "./components/DefensePanel";
import { CapstoneReport } from "./components/CapstoneReport";
import { THREAT_CATALOG, CAPSTONE_META } from "./data/threatData";
import { ThreatItem, DreadScore } from "./types";
import {
  ShieldAlert,
  ShieldCheck,
  Cpu,
  Layers,
  Terminal,
  Code2,
  GraduationCap,
  FileText,
  Lock,
  Flame,
  CheckCircle2,
  Sparkles,
  ArrowRight
} from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("dfd");
  const [threats, setThreats] = useState<ThreatItem[]>(THREAT_CATALOG);
  const [selectedThreat, setSelectedThreat] = useState<ThreatItem | null>(THREAT_CATALOG[0]);

  const handleUpdateDreadScore = (threatId: string, newDread: DreadScore) => {
    setThreats((prev) =>
      prev.map((t) => {
        if (t.id === threatId) {
          const newSeverity = newDread.total >= 8.0 ? "CRITICAL" : newDread.total >= 6.5 ? "HIGH" : "MEDIUM";
          return {
            ...t,
            dread: newDread,
            severity: newSeverity,
          };
        }
        return t;
      })
    );

    if (selectedThreat && selectedThreat.id === threatId) {
      setSelectedThreat((prev) =>
        prev
          ? {
              ...prev,
              dread: newDread,
              severity: newDread.total >= 8.0 ? "CRITICAL" : newDread.total >= 6.5 ? "HIGH" : "MEDIUM",
            }
          : null
      );
    }
  };

  const handleAddCustomThreat = (newThreat: ThreatItem) => {
    setThreats((prev) => [newThreat, ...prev]);
  };

  const handleSelectThreatFromAnywhere = (threat: ThreatItem) => {
    setSelectedThreat(threat);
    setActiveTab("stride");
  };

  const criticalCount = threats.filter((t) => t.severity === "CRITICAL").length;
  const highCount = threats.filter((t) => t.severity === "HIGH").length;
  const avgDread = (
    threats.reduce((acc, t) => acc + t.dread.total, 0) / threats.length
  ).toFixed(1);

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-slate-300 flex flex-col font-sans selection:bg-emerald-500 selection:text-slate-950">
      {/* Top Capstone Header Navigation */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        threatCount={threats.length}
        criticalCount={criticalCount}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Clean Minimalist Metric Cards Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#111] border border-slate-800 rounded-lg p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <p className="text-[10px] uppercase font-mono tracking-wider text-slate-500 font-bold">
                STRIDE Threat Models
              </p>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-mono border border-emerald-500/20">
                Active
              </span>
            </div>
            <p className="text-2xl font-mono font-bold text-white mt-2">
              {threats.length} <span className="text-xs text-slate-500 font-normal font-sans">Vectors</span>
            </p>
            <div className="w-full bg-slate-800 h-1 mt-3 rounded-full overflow-hidden">
              <div className="bg-emerald-500 h-1 w-[100%] rounded-full"></div>
            </div>
          </div>

          <div className="bg-[#111] border border-slate-800 rounded-lg p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <p className="text-[10px] uppercase font-mono tracking-wider text-red-400 font-bold">
                Critical Severity
              </p>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-500/10 text-red-400 font-mono border border-red-500/20">
                High Risk
              </span>
            </div>
            <p className="text-2xl font-mono font-bold text-white mt-2">
              {criticalCount} <span className="text-xs text-red-400 font-normal font-sans">Critical</span>
            </p>
            <div className="w-full bg-slate-800 h-1 mt-3 rounded-full overflow-hidden">
              <div className="bg-red-500 h-1 w-[85%] rounded-full"></div>
            </div>
          </div>

          <div className="bg-[#111] border border-slate-800 rounded-lg p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <p className="text-[10px] uppercase font-mono tracking-wider text-orange-400 font-bold">
                Average DREAD Risk
              </p>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-orange-500/10 text-orange-400 font-mono border border-orange-500/20">
                Score / 10
              </span>
            </div>
            <p className="text-2xl font-mono font-bold text-white mt-2">
              {avgDread} <span className="text-xs text-slate-500 font-normal font-sans">/ 10.0</span>
            </p>
            <div className="w-full bg-slate-800 h-1 mt-3 rounded-full overflow-hidden">
              <div className="bg-orange-500 h-1 w-[72%] rounded-full"></div>
            </div>
          </div>

          <div className="bg-[#111] border border-slate-800 rounded-lg p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <p className="text-[10px] uppercase font-mono tracking-wider text-slate-500 font-bold">
                System Status
              </p>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-mono border border-emerald-500/20 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                Monitoring
              </span>
            </div>
            <p className="text-sm font-semibold text-slate-200 mt-2 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Defense Ready
            </p>
            <div className="flex gap-1 mt-3">
              <div className="flex-1 h-1 bg-emerald-500 rounded-full"></div>
              <div className="flex-1 h-1 bg-emerald-500 rounded-full"></div>
              <div className="flex-1 h-1 bg-emerald-500 rounded-full"></div>
              <div className="flex-1 h-1 bg-emerald-500 rounded-full"></div>
              <div className="flex-1 h-1 bg-red-500 animate-pulse rounded-full"></div>
              <div className="flex-1 h-1 bg-slate-700 rounded-full"></div>
            </div>
          </div>
        </div>

        {/* Tab Views */}
        {activeTab === "dfd" && (
          <ArchitectureMap onSelectThreat={handleSelectThreatFromAnywhere} />
        )}

        {activeTab === "stride" && (
          <ThreatMatrix
            threats={threats}
            selectedThreat={selectedThreat}
            onSelectThreat={setSelectedThreat}
            onUpdateDreadScore={handleUpdateDreadScore}
            onAddCustomThreat={handleAddCustomThreat}
          />
        )}

        {activeTab === "simulator" && <AttackSimulator />}

        {activeTab === "remediation" && <CodeRemediation />}

        {activeTab === "defense" && <DefensePanel />}

        {activeTab === "report" && <CapstoneReport threats={threats} />}
      </main>

      {/* Clean Minimalist Monospace Footer */}
      <footer className="px-6 py-4 bg-[#0a0a0a] border-t border-slate-800 flex flex-col sm:flex-row justify-between items-center text-[10px] text-slate-500 font-mono gap-2 mt-auto">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
          <span>SECURE_TRANS_V2.4 // 3MTT_MOBILE_ECOSYSTEM_AUDIT</span>
        </div>
        <div className="flex items-center gap-4">
          <span>CANDIDATE: {CAPSTONE_META.studentName.toUpperCase()} ({CAPSTONE_META.studentId})</span>
          <span>STRIDE_ANALYTICS_ENGINE // (C) 2026 NEXTGEN_3MTT</span>
        </div>
      </footer>
    </div>
  );
}
