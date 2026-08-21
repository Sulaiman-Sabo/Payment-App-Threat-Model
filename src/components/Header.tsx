import React from "react";
import {
  ShieldAlert,
  ShieldCheck,
  Cpu,
  Layers,
  Terminal,
  Code2,
  GraduationCap,
  FileText,
  Lock
} from "lucide-react";
import { CAPSTONE_META } from "../data/threatData";

export type ActiveTab =
  | "dfd"
  | "stride"
  | "simulator"
  | "remediation"
  | "defense"
  | "report";

interface HeaderProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  threatCount: number;
  criticalCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  threatCount,
  criticalCount,
}) => {
  const tabs = [
    { id: "dfd" as ActiveTab, label: "System DFD & Architecture", icon: Layers },
    { id: "stride" as ActiveTab, label: "STRIDE / DREAD Matrix", icon: ShieldAlert },
    { id: "simulator" as ActiveTab, label: "Live Attack Simulator", icon: Terminal },
    { id: "remediation" as ActiveTab, label: "Code Remediation Lab", icon: Code2 },
    { id: "defense" as ActiveTab, label: "3MTT Defense Panel (AI)", icon: GraduationCap },
    { id: "report" as ActiveTab, label: "Capstone Defense Report", icon: FileText },
  ];

  return (
    <header className="bg-[#111] border-b border-slate-800 text-slate-300 sticky top-0 z-50">
      {/* Top Capstone Clean Minimalist Banner */}
      <div className="border-b border-slate-800/80 px-4 sm:px-6 py-3 flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-xs font-mono text-emerald-500 uppercase tracking-widest flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            3MTT Capstone Project
          </h1>
          <p className="text-lg sm:text-xl font-semibold text-white mt-0.5">
            Payment App Threat Model <span className="text-slate-500 font-normal">| NextGen Cohort</span>
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <p className="text-[10px] uppercase font-mono text-slate-500 tracking-wider">
              {CAPSTONE_META.cluster}
            </p>
            <p className="text-xs font-medium text-slate-200">
              {CAPSTONE_META.studentName} <span className="font-mono text-emerald-400 text-[11px]">({CAPSTONE_META.studentId})</span>
            </p>
          </div>
          <div className="h-10 w-10 rounded bg-emerald-500/10 border border-emerald-500/40 flex items-center justify-center text-emerald-400 font-mono font-bold text-sm shadow-sm">
            3M
          </div>
        </div>
      </div>

      {/* Navigation and Quick Telemetry Strip */}
      <div className="px-4 sm:px-6 py-2.5 flex flex-col md:flex-row md:items-center md:justify-between gap-3 bg-[#0d0d0d]">
        <nav className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`nav-tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-3 py-1.5 rounded text-xs font-medium transition-all whitespace-nowrap ${
                  isActive
                    ? "bg-[#1f1f1f] text-emerald-400 border border-emerald-500/50 shadow-sm"
                    : "text-slate-400 hover:text-white hover:bg-[#161616]"
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? "text-emerald-400" : "text-slate-500"}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="flex items-center space-x-3 text-[11px] font-mono text-slate-400">
          <div className="flex items-center space-x-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span>STRIDE: <strong className="text-white">{threatCount}</strong></span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-2 h-2 rounded-full bg-red-500"></span>
            <span>CRITICAL: <strong className="text-red-400">{criticalCount}</strong></span>
          </div>
          <div className="hidden lg:flex items-center space-x-1 text-slate-500">
            <span>// PCI-DSS v4.0</span>
          </div>
        </div>
      </div>
    </header>
  );
};

