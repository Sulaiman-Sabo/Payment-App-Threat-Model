import React, { useState } from "react";
import { CAPSTONE_META } from "../data/threatData";
import { ThreatItem } from "../types";
import {
  Printer,
  Download,
  Sparkles,
  RefreshCw,
  CheckCircle2,
  Building,
} from "lucide-react";

interface CapstoneReportProps {
  threats: ThreatItem[];
}

export const CapstoneReport: React.FC<CapstoneReportProps> = ({ threats }) => {
  const [isGeneratingAiReport, setIsGeneratingAiReport] = useState<boolean>(false);
  const [customReportMarkdown, setCustomReportMarkdown] = useState<string | null>(null);

  const handleGenerateAiReport = async () => {
    setIsGeneratingAiReport(true);

    try {
      const response = await fetch("/api/gemini/generate-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentName: CAPSTONE_META.studentName,
          focusArea: CAPSTONE_META.track,
          identifiedThreats: threats.map((t) => ({ id: t.id, title: t.title, dread: t.dread.total, category: t.category })),
        }),
      });

      const data = await response.json();
      if (data.reportMarkdown) {
        setCustomReportMarkdown(data.reportMarkdown);
      }
    } catch (err) {
      console.error("Report generation failed:", err);
    } finally {
      setIsGeneratingAiReport(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    const reportText = customReportMarkdown || generateDefaultReportText();
    const blob = new Blob([reportText], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `3MTT_Capstone_Payment_Threat_Model_${CAPSTONE_META.studentName.replace(/\s+/g, "_")}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const generateDefaultReportText = () => {
    return `# 3MTT CAPSTONE PROJECT TECHNICAL DEFENSE REPORT
**Award**: 3 Million Technical Talent (3MTT) Certificate of Completion
**Program**: NextGen Cohort (Cohort 2)
**Specialization**: Cybersecurity Cluster
**Candidate**: ${CAPSTONE_META.studentName} (${CAPSTONE_META.studentId})
**Project Title**: ${CAPSTONE_META.title}
**Date of Defense**: August 2026

---

## 1. Executive Summary
This Capstone Project provides a formal threat modeling and vulnerability assessment of mobile payment ecosystems, focusing on secure transaction handling, cryptographic non-repudiation, and runtime binary tamper resistance. Operating in an adversarial mobile client environment, modern fintech applications face critical attack vectors including Frida memory hooking, Man-in-the-Middle proxy interception, and capture-replay parameter manipulation.

## 2. Methodology & Threat Modeling Framework
- **STRIDE Decomposition**: Evaluated across Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, and Elevation of Privilege.
- **DREAD Quantitative Risk Model**: Each identified vector scored on Damage (D), Reproducibility (R), Exploitability (E), Affected Users (A), and Discoverability (D).
- **Standards Alignment**: OWASP Mobile Top 10 (2024), PCI-DSS v4.0, and Nigeria Data Protection Regulation (NDPR).

## 3. Summary of Identified Threat Vectors
${threats
  .map(
    (t) =>
      `### ${t.id}: ${t.title}\n- **STRIDE Category**: ${t.category}\n- **DREAD Score**: ${t.dread.total}/10 (Severity: ${t.severity})\n- **OWASP Reference**: ${t.owaspMobile}\n- **CWE**: ${t.cwe}\n- **Mitigation**: ${t.mitigation}\n`
  )
  .join("\n")}

## 4. Key Architectural Recommendations
1. **Hardware-backed KeyStore Binding**: Enforce 'BiometricPrompt.CryptoObject' for all debit authorizations.
2. **Strict Public Key Pinning (SPKI)**: Pre-configured primary and backup pins to eliminate proxy decryption.
3. **Anti-Replay Cryptographic Nonces**: 60-second timestamp drift limit with Redis bloom filter deduplication.
4. **Zero-Trust Memory Management**: Immediate zeroing of 'CharArray' credential buffers post-tokenization.

---
*Verified and Prepared for 3MTT NextGen Capstone Academic Submission.*`;
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Exporter Toolbar */}
      <div className="bg-[#111] border border-slate-800 rounded-lg p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                Capstone Technical Defense Report
              </h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Official 3MTT Format
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 max-w-3xl">
              Publication-grade technical documentation formatted for the 3MTT NextGen Cohort Cybersecurity Cluster evaluation panel.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 font-mono">
            <button
              onClick={handleGenerateAiReport}
              disabled={isGeneratingAiReport}
              className="px-3 py-1.5 rounded text-xs bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white flex items-center space-x-1.5 transition-all font-semibold"
            >
              {isGeneratingAiReport ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>SYNTHESIZING...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>AI_SYNTHESIZE_REPORT</span>
                </>
              )}
            </button>

            <button
              onClick={handleDownload}
              className="px-3 py-1.5 rounded text-xs bg-[#1a1a1a] hover:bg-[#222] text-slate-300 border border-slate-800 flex items-center space-x-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>EXPORT_MD</span>
            </button>

            <button
              onClick={handlePrint}
              className="px-3 py-1.5 rounded text-xs bg-[#1a1a1a] hover:bg-[#222] text-slate-300 border border-slate-800 flex items-center space-x-1.5 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>PRINT_PDF</span>
            </button>
          </div>
        </div>
      </div>

      {/* Printable / Rendered Report Paper Canvas */}
      <div className="bg-[#111] border border-slate-800 rounded-lg p-6 sm:p-8 text-slate-300 space-y-6 max-w-4xl mx-auto font-sans">
        {/* Academic Header Banner */}
        <div className="text-center pb-6 border-b border-slate-800 space-y-2">
          <div className="flex items-center justify-center space-x-2 text-emerald-400 font-mono text-[11px] uppercase tracking-widest">
            <Building className="w-4 h-4" />
            <span>Federal Ministry of Communications, Innovation & Digital Economy</span>
          </div>
          <h1 className="text-lg sm:text-xl font-black text-white font-mono tracking-wider">
            3 MILLION TECHNICAL TALENT (3MTT) FELLOWSHIP
          </h1>
          <p className="text-xs font-mono text-slate-500 uppercase tracking-wider">
            NextGen Cohort • Cybersecurity Cluster Capstone Project
          </p>

          <div className="pt-3 max-w-2xl mx-auto bg-[#1a1a1a] p-3.5 rounded border border-slate-800 text-xs grid grid-cols-2 gap-2 text-left font-mono">
            <div>
              <span className="text-slate-500 block text-[10px]">Candidate Name:</span>
              <strong className="text-white text-xs">{CAPSTONE_META.studentName}</strong>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px]">Candidate ID:</span>
              <strong className="text-emerald-400 text-xs">{CAPSTONE_META.studentId}</strong>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px]">Specialization Track:</span>
              <strong className="text-slate-300 text-xs">{CAPSTONE_META.track}</strong>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px]">Academic Year:</span>
              <strong className="text-slate-300 text-xs">{CAPSTONE_META.academicYear}</strong>
            </div>
          </div>
        </div>

        {/* Project Title Block */}
        <div className="space-y-1">
          <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-wider block">
            Capstone Project Title
          </span>
          <h2 className="text-base sm:text-lg font-bold text-white leading-snug">
            {CAPSTONE_META.title}
          </h2>
        </div>

        {/* AI Custom Report or Formatted Structured View */}
        {customReportMarkdown ? (
          <div className="space-y-4 text-xs leading-relaxed text-slate-300 font-mono whitespace-pre-wrap bg-[#0a0a0a] p-5 rounded border border-slate-800">
            {customReportMarkdown}
          </div>
        ) : (
          <div className="space-y-6 text-xs leading-relaxed">
            {/* Section 1: Executive Summary */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono border-b border-slate-800 pb-1 flex items-center gap-1.5">
                <span className="text-emerald-400">1.0</span> Executive Summary & Objectives
              </h3>
              <p className="text-slate-400 leading-relaxed font-sans">
                This capstone project establishes a comprehensive threat model and vulnerability assessment methodology for modern mobile payment applications within the Nigerian and global fintech ecosystems. With mobile banking applications operating in inherently hostile client environments (rooted devices, malicious background services, and intercepted networks), software-only controls are demonstrably insufficient. This work defines the cryptographic controls, hardware attestation, and anti-replay mechanisms necessary to secure financial transactions end-to-end.
              </p>
            </div>

            {/* Section 2: STRIDE / DREAD Risk Matrix Table */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono border-b border-slate-800 pb-1 flex items-center gap-1.5">
                <span className="text-emerald-400">2.0</span> Quantified Threat Catalog (STRIDE & DREAD)
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border border-slate-800 rounded overflow-hidden">
                  <thead className="bg-[#1a1a1a] text-slate-400 font-mono text-[10px] border-b border-slate-800">
                    <tr>
                      <th className="p-2">ID</th>
                      <th className="p-2">STRIDE</th>
                      <th className="p-2">Threat Title</th>
                      <th className="p-2">OWASP Mobile</th>
                      <th className="p-2">DREAD</th>
                      <th className="p-2">Severity</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 text-slate-300 font-mono text-[11px]">
                    {threats.map((t) => (
                      <tr key={t.id} className="hover:bg-[#1a1a1a]/50">
                        <td className="p-2 font-bold text-emerald-400">{t.id}</td>
                        <td className="p-2 text-slate-400">{t.category}</td>
                        <td className="p-2 font-sans font-medium text-white">{t.title}</td>
                        <td className="p-2 text-slate-400">{t.owaspMobile.split(":")[0]}</td>
                        <td className="p-2 font-bold text-red-400">{t.dread.total}/10</td>
                        <td className="p-2">
                          <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                            t.severity === "CRITICAL" ? "bg-red-500/10 text-red-400 border border-red-500/20" : "bg-orange-500/10 text-orange-400 border border-orange-500/20"
                          }`}>
                            {t.severity}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Section 3: Engineering Defenses */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono border-b border-slate-800 pb-1 flex items-center gap-1.5">
                <span className="text-emerald-400">3.0</span> Hardened Transaction Architecture
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="bg-[#1a1a1a] p-3 rounded border border-slate-800 font-mono">
                  <strong className="text-emerald-400 block mb-1 text-[11px]">1. KeyStore Cryptography</strong>
                  <p className="text-slate-400 font-sans text-xs">
                    Keys generated in Android StrongBox / Apple Secure Enclave with user biometric requirement. Private keys cannot be extracted via memory dumping or Frida hooking.
                  </p>
                </div>
                <div className="bg-[#1a1a1a] p-3 rounded border border-slate-800 font-mono">
                  <strong className="text-emerald-400 block mb-1 text-[11px]">2. SPKI Public Key Pinning</strong>
                  <p className="text-slate-400 font-sans text-xs">
                    Network security config restricts trust to specific server certificate public keys, neutralizing Man-in-the-Middle user CA proxy attacks.
                  </p>
                </div>
                <div className="bg-[#1a1a1a] p-3 rounded border border-slate-800 font-mono">
                  <strong className="text-emerald-400 block mb-1 text-[11px]">3. Nonce Revocation Cache</strong>
                  <p className="text-slate-400 font-sans text-xs">
                    API Gateway validates cryptographic HMAC-SHA256 signatures with 60s timestamp freshness and Redis atomic nonce consumption to defeat capture-replay attacks.
                  </p>
                </div>
                <div className="bg-[#1a1a1a] p-3 rounded border border-slate-800 font-mono">
                  <strong className="text-emerald-400 block mb-1 text-[11px]">4. PCI-DSS Memory Zeroing</strong>
                  <p className="text-slate-400 font-sans text-xs">
                    Sensitive cardholder PAN and PIN credentials utilize mutable <code className="text-emerald-400">CharArray</code> buffers explicitly wiped with zeroes immediately post-tokenization.
                  </p>
                </div>
              </div>
            </div>

            {/* Section 4: Compliance & Regulatory Certification */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono border-b border-slate-800 pb-1 flex items-center gap-1.5">
                <span className="text-emerald-400">4.0</span> Regulatory & Governance Alignment
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-400">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span><strong className="text-slate-300">PCI-DSS v4.0 (Req 3, 6, 8, 10):</strong> Enforces cardholder data protection, secure software lifecycle, and tamper-resistant audit logging.</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span><strong className="text-slate-300">NDPR 2019:</strong> Section 2.1 data confidentiality, minimization, and cryptographic safeguards.</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span><strong className="text-slate-300">CBN Regulatory Framework:</strong> Multi-factor authentication, end-to-end encryption, and real-time transaction monitoring.</span>
                </li>
              </ul>
            </div>

            {/* Academic Sign-off */}
            <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between text-xs text-slate-500 gap-4 font-mono">
              <div>
                <span className="block text-[10px] text-slate-500">Candidate Signature:</span>
                <span className="text-emerald-400 font-bold">/s/ {CAPSTONE_META.studentName}</span>
              </div>
              <div>
                <span className="block text-[10px] text-slate-500">Evaluation Committee:</span>
                <span className="text-slate-400">3MTT NextGen Cybersecurity Cluster Board</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
