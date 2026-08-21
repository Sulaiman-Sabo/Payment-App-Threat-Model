import React, { useState } from "react";
import { ThreatItem, StrideCategory, SeverityLevel, DreadScore } from "../types";
import { THREAT_CATALOG } from "../data/threatData";
import {
  ShieldAlert,
  ShieldCheck,
  Search,
  Sliders,
  Sparkles,
  ChevronRight,
  CheckCircle2,
  Copy,
  Check,
  X,
  FileCode2,
  RefreshCw,
} from "lucide-react";

interface ThreatMatrixProps {
  threats: ThreatItem[];
  selectedThreat: ThreatItem | null;
  onSelectThreat: (threat: ThreatItem | null) => void;
  onUpdateDreadScore: (threatId: string, newDread: DreadScore) => void;
  onAddCustomThreat: (newThreat: ThreatItem) => void;
}

export const ThreatMatrix: React.FC<ThreatMatrixProps> = ({
  threats,
  selectedThreat,
  onSelectThreat,
  onUpdateDreadScore,
  onAddCustomThreat,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [selectedSeverity, setSelectedSeverity] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Custom AI Threat Generator State
  const [isAiModalOpen, setIsAiModalOpen] = useState<boolean>(false);
  const [customFeature, setCustomFeature] = useState<string>("");
  const [customTarget, setCustomTarget] = useState<string>("");
  const [isGeneratingAi, setIsGeneratingAi] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const categories: { label: string; value: string; count: number }[] = [
    { label: "All Vectors", value: "ALL", count: threats.length },
    { label: "Spoofing", value: "Spoofing", count: threats.filter((t) => t.category === "Spoofing").length },
    { label: "Tampering", value: "Tampering", count: threats.filter((t) => t.category === "Tampering").length },
    { label: "Repudiation", value: "Repudiation", count: threats.filter((t) => t.category === "Repudiation").length },
    { label: "Info Disclosure", value: "Information Disclosure", count: threats.filter((t) => t.category === "Information Disclosure").length },
    { label: "Denial of Service", value: "Denial of Service", count: threats.filter((t) => t.category === "Denial of Service").length },
    { label: "Privilege Elevation", value: "Elevation of Privilege", count: threats.filter((t) => t.category === "Elevation of Privilege").length },
  ];

  const filteredThreats = threats.filter((threat) => {
    const matchesCategory = selectedCategory === "ALL" || threat.category === selectedCategory;
    const matchesSeverity = selectedSeverity === "ALL" || threat.severity === selectedSeverity;
    const matchesSearch =
      searchQuery === "" ||
      threat.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      threat.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      threat.owaspMobile.toLowerCase().includes(searchQuery.toLowerCase()) ||
      threat.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      threat.cwe.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSeverity && matchesSearch;
  });

  const getSeverityBadge = (sev: SeverityLevel) => {
    switch (sev) {
      case "CRITICAL":
        return "bg-red-500/10 text-red-400 border border-red-500/20";
      case "HIGH":
        return "bg-orange-500/10 text-orange-400 border border-orange-500/20";
      case "MEDIUM":
        return "bg-blue-500/10 text-blue-400 border border-blue-500/20";
      case "LOW":
        return "bg-slate-500/10 text-slate-400 border border-slate-500/20";
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(id);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleDreadChange = (key: keyof DreadScore, value: number) => {
    if (!selectedThreat) return;
    const current = { ...selectedThreat.dread, [key]: value };
    const avg = parseFloat(
      ((current.damage + current.reproducibility + current.exploitability + current.affectedUsers + current.discoverability) / 5).toFixed(1)
    );
    current.total = avg;
    onUpdateDreadScore(selectedThreat.id, current);
  };

  const handleGenerateAiThreat = async () => {
    if (!customFeature) return;
    setIsGeneratingAi(true);
    setAiError(null);

    try {
      const response = await fetch("/api/gemini/analyze-threat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          architectureDescription: customFeature,
          targetComponents: customTarget || "Mobile Payment Client & Gateway API",
        }),
      });

      const data = await response.json();
      if (data.analysis && data.analysis.threats && data.analysis.threats.length > 0) {
        const generated = data.analysis.threats[0];
        const newThreat: ThreatItem = {
          id: `THR-AI-${Math.floor(100 + Math.random() * 900)}`,
          category: (generated.category as StrideCategory) || "Tampering",
          title: generated.title || "Custom AI Analyzed Payment Threat",
          component: customTarget || "Custom Mobile Payment Component",
          trustBoundary: "Client Runtime -> Gateway Endpoint",
          description: generated.description || "Synthesized threat vector based on provided architecture.",
          attackVector: generated.attackVector || "Reverse-engineering and protocol manipulation.",
          dread: generated.dread || { damage: 8, reproducibility: 7, exploitability: 7, affectedUsers: 8, discoverability: 7, total: 7.4 },
          cvss: 7.5,
          severity: generated.dread?.total >= 8 ? "CRITICAL" : "HIGH",
          owaspMobile: generated.owaspMobile || "M3: Insecure Authentication/Authorization",
          mitreAttack: generated.mitreAttack || "T1406: Mobile Exploitation",
          cwe: "CWE-345: Insufficient Verification of Data Authenticity",
          mitigation: generated.mitigation || "Enforce cryptographic transaction signing and rate limiting.",
          verificationSteps: [
            "Test API with unsigned payload; confirm 403 Forbidden.",
            "Verify hardware keystore backing via SafetyNet/Play Integrity."
          ],
        };

        onAddCustomThreat(newThreat);
        onSelectThreat(newThreat);
        setIsAiModalOpen(false);
        setCustomFeature("");
      } else {
        setAiError("Could not generate valid threat model. Please try again.");
      }
    } catch (err: any) {
      setAiError(err.message || "Failed to analyze component via AI.");
    } finally {
      setIsGeneratingAi(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & AI Generator Action */}
      <div className="bg-[#111] border border-slate-800 rounded-lg p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                STRIDE & DREAD Threat Intelligence Matrix
              </h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                OWASP Mobile Top 10 (2024)
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 max-w-3xl">
              Systematic threat quantification modeling Mobile Runtime Hooking, Man-in-the-Middle Proxy Interception, Replay Attacks, and Keystore Extraction.
            </p>
          </div>

          <button
            onClick={() => setIsAiModalOpen(true)}
            className="px-3 py-1.5 rounded text-xs font-mono font-medium bg-[#1a1a1a] border border-emerald-500/40 text-emerald-400 hover:bg-[#222] transition-all flex items-center gap-2 shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>MODEL_CUSTOM_COMPONENT (AI)</span>
          </button>
        </div>

        {/* Filter and Search Bar */}
        <div className="mt-4 pt-3 border-t border-slate-800 grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search Field */}
          <div className="md:col-span-4 relative">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search threat, CWE, OWASP Mobile..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#1a1a1a] border border-slate-800 rounded pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors font-mono"
            />
          </div>

          {/* STRIDE Category Filter Pills */}
          <div className="md:col-span-8 flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat.value}
                onClick={() => setSelectedCategory(cat.value)}
                className={`px-2.5 py-1 rounded text-xs font-mono transition-colors whitespace-nowrap flex items-center gap-1.5 border ${
                  selectedCategory === cat.value
                    ? "bg-[#222] text-emerald-400 border-emerald-500/60 font-semibold"
                    : "bg-[#1a1a1a] text-slate-400 border-slate-800 hover:text-white"
                }`}
              >
                <span>{cat.label}</span>
                <span className={`text-[10px] px-1 rounded ${selectedCategory === cat.value ? "bg-emerald-500/20 text-emerald-300" : "bg-[#111] text-slate-500"}`}>
                  {cat.count}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Threat Catalog Grid (8 cols) & Deep DREAD Inspector (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Threat Cards (8 cols) */}
        <div className="lg:col-span-8 space-y-2.5">
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 px-1">
            <span>
              FILTERED: <strong className="text-white">{filteredThreats.length}</strong> / {threats.length} THREATS
            </span>
            <div className="flex items-center space-x-1.5">
              <span>SEVERITY:</span>
              {["ALL", "CRITICAL", "HIGH", "MEDIUM"].map((sev) => (
                <button
                  key={sev}
                  onClick={() => setSelectedSeverity(sev)}
                  className={`text-[10px] font-mono px-1.5 py-0.5 rounded transition-colors ${
                    selectedSeverity === sev
                      ? "bg-[#222] text-white border border-slate-700"
                      : "text-slate-500 hover:text-slate-300"
                  }`}
                >
                  {sev}
                </button>
              ))}
            </div>
          </div>

          {filteredThreats.map((threat) => {
            const isSelected = selectedThreat?.id === threat.id;
            let leftBorder = "border-l-2 border-slate-700";
            if (threat.severity === "CRITICAL") leftBorder = "border-l-2 border-red-500";
            else if (threat.severity === "HIGH") leftBorder = "border-l-2 border-orange-500";
            else if (threat.severity === "MEDIUM") leftBorder = "border-l-2 border-blue-500";

            return (
              <div
                key={threat.id}
                id={`threat-card-${threat.id}`}
                onClick={() => onSelectThreat(threat)}
                className={`p-3.5 rounded bg-[#111] border transition-all cursor-pointer ${leftBorder} ${
                  isSelected
                    ? "border-emerald-500 bg-[#1a1a1a] shadow-sm"
                    : "border-slate-800 hover:border-slate-700"
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-emerald-400">
                        {threat.id}
                      </span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#1a1a1a] text-slate-300 font-mono border border-slate-800">
                        {threat.category}
                      </span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${getSeverityBadge(threat.severity)}`}>
                        {threat.severity}
                      </span>
                    </div>

                    <h3 className="text-xs font-semibold text-white mt-1">
                      {threat.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="text-right font-mono">
                      <div className="text-xs font-bold text-white">
                        DREAD: <span className="text-red-400">{threat.dread.total}</span>/10
                      </div>
                      <div className="text-[10px] text-slate-500">
                        CVSS: {threat.cvss}
                      </div>
                    </div>
                    <ChevronRight className={`w-4 h-4 text-slate-600 transition-transform ${isSelected ? "rotate-90 text-emerald-400" : ""}`} />
                  </div>
                </div>

                <p className="text-xs text-slate-400 mt-2 line-clamp-2">
                  {threat.description}
                </p>

                <div className="mt-2.5 pt-2 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-slate-300 bg-[#1a1a1a] px-1.5 py-0.5 rounded border border-slate-800">
                      {threat.owaspMobile}
                    </span>
                    <span className="text-slate-500">
                      {threat.cwe}
                    </span>
                  </div>

                  <span className="text-slate-500">
                    Target: <span className="text-slate-300">{threat.component}</span>
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Deep DREAD Score Calculator & Code Inspector (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          {selectedThreat ? (
            <div className="bg-[#111] border border-slate-800 rounded-lg p-4 space-y-4 sticky top-20">
              <div className="flex items-center justify-between pb-2.5 border-b border-slate-800">
                <div>
                  <span className="text-[10px] font-mono text-emerald-400 font-bold">
                    {selectedThreat.id}
                  </span>
                  <h3 className="text-xs font-bold text-white mt-0.5">
                    {selectedThreat.title}
                  </h3>
                </div>
                <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${getSeverityBadge(selectedThreat.severity)}`}>
                  {selectedThreat.severity}
                </span>
              </div>

              {/* DREAD Sliders */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 font-bold flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5 text-emerald-400" />
                    DREAD Risk Scoring
                  </span>
                  <span className="text-xs font-mono font-bold text-red-400 bg-red-500/10 px-1.5 py-0.5 rounded border border-red-500/20">
                    AVG: {selectedThreat.dread.total} / 10
                  </span>
                </div>

                <div className="space-y-2.5 bg-[#1a1a1a] p-3 rounded border border-slate-800">
                  {/* Damage */}
                  <div>
                    <div className="flex justify-between text-[10px] font-mono text-slate-400 mb-0.5">
                      <span><strong>D</strong>amage Potential:</span>
                      <span className="text-emerald-400 font-bold">{selectedThreat.dread.damage} / 10</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      value={selectedThreat.dread.damage}
                      onChange={(e) => handleDreadChange("damage", parseInt(e.target.value))}
                      className="w-full h-1 bg-slate-800 rounded appearance-none cursor-pointer accent-emerald-500"
                    />
                  </div>

                  {/* Reproducibility */}
                  <div>
                    <div className="flex justify-between text-[10px] font-mono text-slate-400 mb-0.5">
                      <span><strong>R</strong>eproducibility:</span>
                      <span className="text-emerald-400 font-bold">{selectedThreat.dread.reproducibility} / 10</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      value={selectedThreat.dread.reproducibility}
                      onChange={(e) => handleDreadChange("reproducibility", parseInt(e.target.value))}
                      className="w-full h-1 bg-slate-800 rounded appearance-none cursor-pointer accent-emerald-500"
                    />
                  </div>

                  {/* Exploitability */}
                  <div>
                    <div className="flex justify-between text-[10px] font-mono text-slate-400 mb-0.5">
                      <span><strong>E</strong>xploitability:</span>
                      <span className="text-emerald-400 font-bold">{selectedThreat.dread.exploitability} / 10</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      value={selectedThreat.dread.exploitability}
                      onChange={(e) => handleDreadChange("exploitability", parseInt(e.target.value))}
                      className="w-full h-1 bg-slate-800 rounded appearance-none cursor-pointer accent-emerald-500"
                    />
                  </div>

                  {/* Affected Users */}
                  <div>
                    <div className="flex justify-between text-[10px] font-mono text-slate-400 mb-0.5">
                      <span><strong>A</strong>ffected Users:</span>
                      <span className="text-emerald-400 font-bold">{selectedThreat.dread.affectedUsers} / 10</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      value={selectedThreat.dread.affectedUsers}
                      onChange={(e) => handleDreadChange("affectedUsers", parseInt(e.target.value))}
                      className="w-full h-1 bg-slate-800 rounded appearance-none cursor-pointer accent-emerald-500"
                    />
                  </div>

                  {/* Discoverability */}
                  <div>
                    <div className="flex justify-between text-[10px] font-mono text-slate-400 mb-0.5">
                      <span><strong>D</strong>iscoverability:</span>
                      <span className="text-emerald-400 font-bold">{selectedThreat.dread.discoverability} / 10</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      value={selectedThreat.dread.discoverability}
                      onChange={(e) => handleDreadChange("discoverability", parseInt(e.target.value))}
                      className="w-full h-1 bg-slate-800 rounded appearance-none cursor-pointer accent-emerald-500"
                    />
                  </div>
                </div>
              </div>

              {/* Technical Mitigation Strategy */}
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 font-bold block mb-1">
                  Mitigation Architecture
                </span>
                <p className="text-xs text-slate-300 bg-[#1a1a1a] p-2.5 rounded border border-slate-800 leading-relaxed">
                  {selectedThreat.mitigation}
                </p>
              </div>

              {/* Academic Verification Steps */}
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 font-bold block mb-1">
                  Verification Checklist
                </span>
                <ul className="space-y-1">
                  {selectedThreat.verificationSteps.map((step, i) => (
                    <li key={i} className="text-[11px] text-slate-300 bg-[#1a1a1a] p-1.5 rounded border border-slate-800 flex items-start gap-2">
                      <span className="text-emerald-400 font-mono">•</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Code Snippet Quick Peek */}
              {selectedThreat.remediatedCode && (
                <div className="pt-1">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-1 font-mono">
                    <span className="text-[10px]">{selectedThreat.remediatedCode.filename}</span>
                    <button
                      onClick={() => copyToClipboard(selectedThreat.remediatedCode!.code, "remediation-snippet")}
                      className="text-[10px] text-emerald-400 hover:underline flex items-center gap-1"
                    >
                      {copiedCode === "remediation-snippet" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      {copiedCode === "remediation-snippet" ? "COPIED" : "COPY_CODE"}
                    </button>
                  </div>
                  <pre className="text-[10px] bg-[#0a0a0a] p-2.5 rounded font-mono text-emerald-400 overflow-x-auto max-h-40 border border-slate-800">
                    {selectedThreat.remediatedCode.code}
                  </pre>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-[#111] border border-slate-800 rounded-lg p-6 text-center text-slate-500 space-y-2">
              <ShieldAlert className="w-6 h-6 text-slate-600 mx-auto" />
              <p className="text-xs font-mono text-slate-400">NO VECTOR SELECTED</p>
              <p className="text-[11px]">Select a threat vector on the left to inspect DREAD scoring.</p>
            </div>
          )}
        </div>
      </div>

      {/* AI Threat Generator Modal */}
      {isAiModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111] border border-slate-800 rounded-lg max-w-lg w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <div className="p-1.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold font-mono text-white uppercase tracking-wider">AI Threat Modeling Engine</h3>
                  <p className="text-[11px] text-slate-500">Synthesize STRIDE & DREAD analysis for new components</p>
                </div>
              </div>
              <button
                onClick={() => setIsAiModalOpen(false)}
                className="text-slate-500 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">
                  Payment Feature / Architecture Component
                </label>
                <input
                  type="text"
                  placeholder="e.g. Offline NFC Tokenization with EMV Fallback or QR Push-Payment"
                  value={customFeature}
                  onChange={(e) => setCustomFeature(e.target.value)}
                  className="w-full bg-[#1a1a1a] border border-slate-800 rounded px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">
                  Target Component(s) & Trust Boundaries
                </label>
                <input
                  type="text"
                  placeholder="e.g. Android Host Card Emulation (HCE), Secure Element, Ingress Gateway"
                  value={customTarget}
                  onChange={(e) => setCustomTarget(e.target.value)}
                  className="w-full bg-[#1a1a1a] border border-slate-800 rounded px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 font-mono"
                />
              </div>

              {aiError && (
                <div className="p-2.5 rounded bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-mono">
                  {aiError}
                </div>
              )}
            </div>

            <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-800">
              <button
                onClick={() => setIsAiModalOpen(false)}
                className="px-3 py-1.5 rounded text-xs font-mono text-slate-500 hover:text-white"
              >
                CANCEL
              </button>
              <button
                onClick={handleGenerateAiThreat}
                disabled={!customFeature || isGeneratingAi}
                className="px-3.5 py-1.5 rounded text-xs font-mono font-semibold bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white flex items-center space-x-2"
              >
                {isGeneratingAi ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>ANALYZING_VECTORS...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>GENERATE_MODEL</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
