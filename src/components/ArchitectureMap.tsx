import React, { useState } from "react";
import { DFD_NODES, DFD_FLOWS, THREAT_CATALOG } from "../data/threatData";
import { DfdNode, ThreatItem } from "../types";
import {
  Shield,
  ShieldAlert,
  Lock,
  Smartphone,
  Server,
  Key,
  Globe,
  Radio,
  CheckCircle2,
  ArrowRight,
  AlertTriangle,
  Play,
  Zap,
  Layers,
  Database
} from "lucide-react";

interface ArchitectureMapProps {
  onSelectThreat: (threat: ThreatItem) => void;
}

export const ArchitectureMap: React.FC<ArchitectureMapProps> = ({ onSelectThreat }) => {
  const [selectedNode, setSelectedNode] = useState<DfdNode>(DFD_NODES[0]);
  const [showThreatsOverlay, setShowThreatsOverlay] = useState<boolean>(true);
  const [activeStep, setActiveStep] = useState<number | null>(null);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);

  const getNodeIcon = (category: string) => {
    switch (category) {
      case "mobile_client":
        return <Smartphone className="w-4 h-4 text-emerald-400" />;
      case "hardware_keystore":
        return <Key className="w-4 h-4 text-amber-400" />;
      case "transit_network":
        return <Globe className="w-4 h-4 text-sky-400" />;
      case "api_gateway":
        return <Radio className="w-4 h-4 text-purple-400" />;
      case "core_banking":
        return <Server className="w-4 h-4 text-indigo-400" />;
      default:
        return <Server className="w-4 h-4 text-slate-400" />;
    }
  };

  const getThreatDetails = (threatId: string): ThreatItem | undefined => {
    return THREAT_CATALOG.find((t) => t.id === threatId);
  };

  const runFlowSimulation = () => {
    setIsSimulating(true);
    setActiveStep(1);

    const timeouts = [
      setTimeout(() => setActiveStep(2), 1200),
      setTimeout(() => setActiveStep(3), 2400),
      setTimeout(() => setActiveStep(4), 3600),
      setTimeout(() => {
        setIsSimulating(false);
        setActiveStep(null);
      }, 5200),
    ];

    return () => timeouts.forEach(clearTimeout);
  };

  const assets = [
    { name: "User PII & Credentials", meta: "Encrypted at rest/transit • AES-GCM", border: "border-emerald-500" },
    { name: "Transaction Signing Keys", meta: "StrongBox / HSM-backed keystore", border: "border-emerald-500" },
    { name: "Session Tokens & Nonces", meta: "Short-lived JWTs • Anti-replay 60s", border: "border-amber-500" },
    { name: "Biometric Crypto Objects", meta: "Local Secure Element / BiometricPrompt", border: "border-blue-500" },
  ];

  return (
    <div className="space-y-6">
      {/* Top Controls & Description */}
      <div className="bg-[#111] border border-slate-800 rounded-lg p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                Transaction Flow Visualization (DFD Level 1)
              </h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Threat Boundary Visualizer
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 max-w-3xl">
              Deconstructed mobile payment pipeline mapped across 3 strict Trust Boundaries: Hostile Mobile Device Runtime, Adversarial Network Transit, and Hardened Core/HSM Enclave.
            </p>
          </div>

          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowThreatsOverlay(!showThreatsOverlay)}
              className={`px-3 py-1.5 rounded text-xs font-mono transition-colors flex items-center gap-1.5 border ${
                showThreatsOverlay
                  ? "bg-red-950/40 text-red-400 border-red-800/80"
                  : "bg-[#1a1a1a] text-slate-400 border-slate-800 hover:text-white"
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>{showThreatsOverlay ? "THREAT_OVERLAY: ON" : "THREAT_OVERLAY: OFF"}</span>
            </button>

            <button
              onClick={runFlowSimulation}
              disabled={isSimulating}
              className="px-3.5 py-1.5 rounded text-xs font-mono font-medium bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white transition-colors flex items-center gap-1.5 shadow-sm"
            >
              <Play className="w-3.5 h-3.5" />
              <span>{isSimulating ? "RUNNING_PIPELINE..." : "ANIMATE_FLOW"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3-Column Clean Minimalist Layout: Inventory (3 cols) | DFD Flow Canvas (6 cols) | Deep Inspector (3 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Column: Asset Inventory & Boundaries (3 cols) */}
        <div className="lg:col-span-3 flex flex-col gap-4">
          <div className="bg-[#111] border border-slate-800 rounded-lg p-4 flex-1">
            <h3 className="text-[11px] uppercase tracking-wider text-slate-500 font-bold border-b border-slate-800 pb-2 mb-3">
              Asset Inventory
            </h3>
            <ul className="space-y-2.5">
              {assets.map((asset, i) => (
                <li key={i} className={`p-2.5 bg-[#1a1a1a] rounded border-l-2 ${asset.border}`}>
                  <p className="text-xs font-semibold text-white">{asset.name}</p>
                  <p className="text-[10px] text-slate-500 font-mono mt-0.5">{asset.meta}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-[#111] border border-slate-800 rounded-lg p-4">
            <h3 className="text-[11px] uppercase tracking-wider text-slate-500 font-bold mb-3 border-b border-slate-800 pb-2">
              Trust Boundaries
            </h3>
            <div className="space-y-2 text-xs">
              <div className="flex items-center gap-2 p-1.5 bg-[#1a1a1a] rounded">
                <div className="w-2 h-2 rounded-full bg-red-500 shrink-0"></div>
                <div className="truncate">
                  <span className="text-[11px] text-slate-200 block font-medium">Zone 1: Hostile Device OS</span>
                  <span className="text-[9px] text-slate-500 font-mono">Rooted runtime, Frida hooks</span>
                </div>
              </div>
              <div className="flex items-center gap-2 p-1.5 bg-[#1a1a1a] rounded">
                <div className="w-2 h-2 rounded-full bg-orange-500 shrink-0"></div>
                <div className="truncate">
                  <span className="text-[11px] text-slate-200 block font-medium">Zone 2: Public Wire</span>
                  <span className="text-[9px] text-slate-500 font-mono">LTE/Wi-Fi, Rogue MitM Proxy</span>
                </div>
              </div>
              <div className="flex items-center gap-2 p-1.5 bg-[#1a1a1a] rounded">
                <div className="w-2 h-2 rounded-full bg-blue-500 shrink-0"></div>
                <div className="truncate">
                  <span className="text-[11px] text-slate-200 block font-medium">Zone 3: Secure Core / HSM</span>
                  <span className="text-[9px] text-slate-500 font-mono">Isolated Banking Enclave</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Center Column: Interactive DFD Nodes Canvas (6 cols) */}
        <div className="lg:col-span-6 flex flex-col gap-4">
          <div className="bg-[#111] border border-slate-800 rounded-lg p-4 flex-1 relative overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-4">
              <h3 className="text-[11px] uppercase tracking-wider text-slate-500 font-bold">
                Level 1 Process Architecture
              </h3>
              <span className="text-[10px] font-mono text-slate-500">
                CLICK NODE TO INSPECT
              </span>
            </div>

            {/* Nodes Stack */}
            <div className="space-y-3">
              {DFD_NODES.map((node) => {
                const isSelected = selectedNode.id === node.id;
                const hasActiveStep =
                  (activeStep === 1 && (node.id === "N-KEYSTORE" || node.id === "N-CLIENT")) ||
                  (activeStep === 2 && (node.id === "N-CLIENT" || node.id === "N-TRANSIT")) ||
                  (activeStep === 3 && (node.id === "N-TRANSIT" || node.id === "N-GATEWAY")) ||
                  (activeStep === 4 && (node.id === "N-GATEWAY" || node.id === "N-CORE"));

                let zoneBorder = "border-l-2 border-slate-700";
                if (node.trustZone.includes("Untrusted")) zoneBorder = "border-l-2 border-red-500";
                else if (node.trustZone.includes("Adversarial")) zoneBorder = "border-l-2 border-orange-500";
                else if (node.trustZone.includes("Isolated") || node.trustZone.includes("DMZ")) zoneBorder = "border-l-2 border-emerald-500";

                return (
                  <div
                    key={node.id}
                    id={`dfd-node-${node.id}`}
                    onClick={() => setSelectedNode(node)}
                    className={`p-3 rounded bg-[#1a1a1a] border transition-all cursor-pointer ${zoneBorder} ${
                      isSelected
                        ? "border-emerald-500 bg-[#222] shadow-sm"
                        : "border-slate-800/80 hover:border-slate-700"
                    } ${hasActiveStep ? "ring-1 ring-amber-400 bg-amber-950/20" : ""}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2.5">
                        <div className="p-1.5 rounded bg-[#111] border border-slate-800">
                          {getNodeIcon(node.category)}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono text-emerald-400 font-bold">
                              {node.id}
                            </span>
                            <h4 className="text-xs font-semibold text-white">
                              {node.label}
                            </h4>
                          </div>
                          <span className="text-[10px] text-slate-500 font-mono">
                            {node.trustZone}
                          </span>
                        </div>
                      </div>

                      {showThreatsOverlay && node.threatIds.length > 0 && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-950/60 text-red-400 border border-red-900 font-mono">
                          {node.threatIds.length} Threats
                        </span>
                      )}
                    </div>

                    <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">
                      {node.description}
                    </p>

                    {/* Active Controls Tags */}
                    <div className="mt-2 flex flex-wrap gap-1">
                      {node.securityControls.slice(0, 3).map((ctrl, i) => (
                        <span
                          key={i}
                          className="text-[9px] px-1.5 py-0.5 rounded bg-[#111] text-slate-300 border border-slate-800 font-mono"
                        >
                          {ctrl}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Cryptographic Flows Table in Center */}
            <div className="mt-4 pt-3 border-t border-slate-800">
              <h4 className="text-[10px] font-mono uppercase tracking-wider text-slate-500 mb-2">
                Boundary Ingress Protocols
              </h4>
              <div className="space-y-1.5">
                {DFD_FLOWS.map((flow, index) => (
                  <div
                    key={flow.id}
                    className={`p-2 rounded text-[10px] font-mono flex items-center justify-between ${
                      activeStep === index + 1
                        ? "bg-amber-950/40 text-amber-300 border border-amber-500/40"
                        : "bg-[#161616] text-slate-400 border border-slate-800"
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <span className="text-emerald-400 font-bold">{flow.id}</span>
                      <span className="text-slate-200">{flow.label}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-1 bg-[#111] rounded border border-slate-700 text-slate-300">
                        {flow.protocol}
                      </span>
                      {flow.crossesBoundary && (
                        <span className="text-red-400 font-semibold text-[9px]">// BOUNDARY CROSS</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Node Details & Linked Threats (3 cols) */}
        <div className="lg:col-span-3 flex flex-col gap-4">
          <div className="bg-[#111] border border-slate-800 rounded-lg p-4 flex-1">
            <h3 className="text-[11px] uppercase tracking-wider text-slate-500 font-bold border-b border-slate-800 pb-2 mb-3 flex items-center justify-between">
              <span>Node Inspector</span>
              <span className="text-emerald-500 font-mono">{selectedNode.id}</span>
            </h3>

            <div className="space-y-3">
              <div>
                <p className="text-xs font-bold text-white">{selectedNode.label}</p>
                <p className="text-[10px] text-slate-400 font-mono mt-0.5 bg-[#1a1a1a] p-1.5 rounded border border-slate-800">
                  {selectedNode.trustZone}
                </p>
              </div>

              <div>
                <p className="text-[10px] uppercase font-mono text-slate-500 font-semibold mb-1">
                  Security Controls:
                </p>
                <ul className="space-y-1 text-xs text-slate-300">
                  {selectedNode.securityControls.map((ctrl, i) => (
                    <li key={i} className="p-1.5 bg-[#1a1a1a] rounded text-[10px] flex items-center justify-between border border-slate-800/80">
                      <span>{ctrl}</span>
                      <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="text-[10px] uppercase font-mono text-slate-500 font-semibold mb-1">
                  Associated STRIDE Vectors ({selectedNode.threatIds.length}):
                </p>
                <div className="space-y-1.5 max-h-56 overflow-y-auto">
                  {selectedNode.threatIds.map((tid) => {
                    const threat = getThreatDetails(tid);
                    if (!threat) return null;
                    return (
                      <div
                        key={tid}
                        onClick={() => onSelectThreat(threat)}
                        className="p-2 rounded bg-[#1a1a1a] border border-slate-800 hover:border-emerald-500 cursor-pointer transition-colors"
                      >
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="font-mono text-red-400 font-bold">{threat.id}</span>
                          <span className="text-slate-400 font-mono">{threat.dread.total}/10</span>
                        </div>
                        <p className="text-[11px] text-slate-200 font-medium line-clamp-1 mt-0.5">
                          {threat.title}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

