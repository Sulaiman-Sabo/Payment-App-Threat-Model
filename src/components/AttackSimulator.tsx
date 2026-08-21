import React, { useState } from "react";
import { ATTACK_SCENARIOS } from "../data/threatData";
import { AttackScenario } from "../types";
import {
  Smartphone,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  RotateCcw,
  Zap,
  Lock,
  Unlock,
  AlertTriangle,
  Flame,
  CheckCircle2,
  Fingerprint,
  Cpu,
} from "lucide-react";

export const AttackSimulator: React.FC = () => {
  // Mobile UI state
  const [amount, setAmount] = useState<number>(25000);
  const [recipient, setRecipient] = useState<string>("0149285710 (Adeola Tech Hub)");
  const [sender] = useState<string>("0123456789 (Abbas Yahaya - 3MTT Wallet)");
  const [securityMode, setSecurityMode] = useState<"vulnerable" | "hardened">("hardened");
  const [selectedAttack, setSelectedAttack] = useState<string>("none");
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  // Result state
  const [result, setResult] = useState<any>(null);
  const [activeLogs, setActiveLogs] = useState<string[]>([
    "[SYSTEM READY] 3MTT Mobile Payment Security Sandbox initialized.",
    "[MODE] Hardware-backed KeyStore and SPKI Pinning are ACTIVE by default.",
    "[STATUS] Ready for transaction execution and exploit simulation.",
  ]);

  const attacks = [
    {
      id: "none",
      name: "Normal Legitimate Transfer",
      icon: ShieldCheck,
      color: "text-emerald-400",
      description: "Standard end-to-end payment workflow without adversary intervention.",
    },
    {
      id: "frida_hook",
      name: "Frida Runtime Memory Hooking",
      icon: Cpu,
      color: "text-red-400",
      description: "Attacker hooks JVM registers dynamically to alter amounts and bypass checks.",
    },
    {
      id: "mitm_tamper",
      name: "MitM In-Transit Parameter Tampering",
      icon: Zap,
      color: "text-orange-400",
      description: "Rogue proxy intercepts POST payload and swaps beneficiary account.",
    },
    {
      id: "replay",
      name: "Replay Attack (Captured Nonce)",
      icon: RotateCcw,
      color: "text-blue-400",
      description: "Attacker re-submits previously captured payload for duplicate execution.",
    },
  ];

  const handleExecuteTransaction = async () => {
    setIsProcessing(true);
    setResult(null);

    const timestamp = Date.now().toString();
    const nonce = selectedAttack === "replay" ? "used_nonce_1234" : `nonce_${Math.random().toString(36).substring(2, 10)}`;
    const mockSignature = `hmac_sha256_${Math.random().toString(36).substring(2, 12)}_sig`;

    const logsBuffer = [
      `[CLIENT] Initiating transfer of ₦${amount.toLocaleString()} to ${recipient}...`,
      `[SECURITY] Mode: ${securityMode.toUpperCase()}`,
    ];

    if (securityMode === "hardened") {
      logsBuffer.push(`[BIOMETRIC] User authenticated via BiometricPrompt.CryptoObject.`);
      logsBuffer.push(`[KEYSTORE] Generated deterministic HMAC-SHA256 signature inside Android StrongBox.`);
      logsBuffer.push(`[WIRE] Transmitting over TLS 1.3 with Certificate SPKI Pinning...`);
    } else {
      logsBuffer.push(`[INSECURE] Plain payload stored in memory without hardware signing.`);
      logsBuffer.push(`[WARN] Certificate Pinning disabled. Accepting user-installed CAs.`);
    }

    if (selectedAttack === "frida_hook") {
      logsBuffer.push(`[ATTACKER] Frida agent injecting into process PID 4920...`);
      logsBuffer.push(`[FRIDA] Hooked TransferService.submitPayment() -> Altering ₦${amount} to ₦5,000,000!`);
    } else if (selectedAttack === "mitm_tamper") {
      logsBuffer.push(`[ATTACKER] Burp Suite Proxy intercepted POST /api/v1/transfer...`);
      logsBuffer.push(`[TAMPER] Altered destination recipient to 'MALICIOUS_ATTACKER_WALLET_0x892'`);
    } else if (selectedAttack === "replay") {
      logsBuffer.push(`[ATTACKER] Re-transmitting previously recorded packet with Nonce [${nonce}]...`);
    }

    setActiveLogs([...logsBuffer]);

    try {
      const response = await fetch("/api/simulate-transaction", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount,
          senderAccount: sender,
          recipientAccount: recipient,
          timestamp,
          nonce,
          signature: mockSignature,
          securityMode,
          simulatedAttack: selectedAttack,
        }),
      });

      const data = await response.json();
      setResult(data);
      if (data.logs) {
        setActiveLogs((prev) => [...prev, ...data.logs]);
      }
    } catch (err: any) {
      setActiveLogs((prev) => [...prev, `[ERROR] Network or server communication failed: ${err.message}`]);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Control Overview */}
      <div className="bg-[#111] border border-slate-800 rounded-lg p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                Transaction Handling & Attack Simulation Sandbox
              </h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Interactive Telemetry Engine
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 max-w-3xl">
              Simulate dynamic mobile payment transactions under active adversary conditions (Frida memory hooking, MitM parameter manipulation, replay storms) across Vulnerable Baseline vs Hardened 3MTT Architecture.
            </p>
          </div>

          {/* Security Architecture Mode Switcher */}
          <div className="flex items-center bg-[#1a1a1a] p-1 rounded border border-slate-800">
            <button
              onClick={() => setSecurityMode("vulnerable")}
              className={`px-3 py-1 rounded text-xs font-mono transition-all flex items-center space-x-1.5 ${
                securityMode === "vulnerable"
                  ? "bg-red-500/20 text-red-400 border border-red-500/30 font-semibold"
                  : "text-slate-500 hover:text-slate-300"
              }`}
            >
              <Unlock className="w-3.5 h-3.5" />
              <span>VULNERABLE</span>
            </button>
            <button
              onClick={() => setSecurityMode("hardened")}
              className={`px-3 py-1 rounded text-xs font-mono transition-all flex items-center space-x-1.5 ${
                securityMode === "hardened"
                  ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-semibold"
                  : "text-slate-500 hover:text-slate-300"
              }`}
            >
              <Lock className="w-3.5 h-3.5" />
              <span>HARDENED</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Sandbox Grid: Mobile Terminal (4 cols), Attack Selector & Packet Inspector (8 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Mobile Terminal View (4 cols) */}
        <div className="lg:col-span-4">
          <div className="bg-[#111] border border-slate-800 rounded-lg p-5 space-y-4">
            {/* Phone Notch & Status Header */}
            <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 pb-2 border-b border-slate-800">
              <span className="font-bold text-white">09:41</span>
              <div className="w-16 h-2.5 bg-[#1a1a1a] rounded-full mx-auto border border-slate-800"></div>
              <span className="text-emerald-400 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                5G SEC
              </span>
            </div>

            {/* Mobile App Header */}
            <div className="text-center pt-1">
              <div className="w-9 h-9 rounded bg-[#1a1a1a] border border-slate-800 mx-auto flex items-center justify-center text-emerald-400">
                <Smartphone className="w-4 h-4" />
              </div>
              <h3 className="text-xs font-bold text-white mt-1.5 uppercase font-mono">NextGen Mobile Pay</h3>
              <p className="text-[10px] text-slate-500 font-mono">3MTT Capstone Environment</p>
            </div>

            {/* Security Indicator Pill inside Phone */}
            <div className={`p-2.5 rounded text-xs flex items-center justify-between border ${
              securityMode === "hardened"
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                : "bg-red-500/10 border-red-500/30 text-red-400"
            }`}>
              <div className="flex items-center space-x-2">
                {securityMode === "hardened" ? (
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                )}
                <div>
                  <span className="font-bold font-mono block text-[11px]">
                    {securityMode === "hardened" ? "Hardware Security Active" : "Insecure Baseline"}
                  </span>
                  <span className="text-[9px] text-slate-500 font-mono">
                    {securityMode === "hardened" ? "KeyStore • SPKI Pinning • Nonce" : "No Signature • User CAs Allowed"}
                  </span>
                </div>
              </div>
            </div>

            {/* Payment Input Form */}
            <div className="space-y-3 pt-1">
              <div>
                <label className="block text-[10px] font-mono uppercase text-slate-500 mb-1">
                  Source Account
                </label>
                <input
                  type="text"
                  readOnly
                  value={sender}
                  className="w-full bg-[#1a1a1a] border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-300 font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-slate-500 mb-1">
                  Recipient Beneficiary
                </label>
                <select
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  className="w-full bg-[#1a1a1a] border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 font-mono"
                >
                  <option value="0149285710 (Adeola Tech Hub)">0149285710 (Adeola Tech Hub)</option>
                  <option value="0982341120 (Kano Solar Microgrid)">0982341120 (Kano Solar Microgrid)</option>
                  <option value="0567119932 (Abuja Cloud Solutions)">0567119932 (Abuja Cloud Solutions)</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-slate-500 mb-1">
                  Transfer Amount (NGN ₦)
                </label>
                <div className="relative">
                  <span className="absolute left-2.5 top-1.5 text-slate-500 font-mono text-xs">₦</span>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(Math.max(100, parseInt(e.target.value) || 0))}
                    className="w-full bg-[#1a1a1a] border border-slate-800 rounded pl-7 pr-3 py-1.5 text-xs text-white font-mono font-bold focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Quick Amount Presets */}
              <div className="flex gap-1.5 pt-1">
                {[5000, 25000, 100000, 500000].map((val) => (
                  <button
                    key={val}
                    onClick={() => setAmount(val)}
                    className="flex-1 py-1 rounded bg-[#1a1a1a] hover:bg-[#222] text-[10px] text-slate-400 font-mono border border-slate-800 transition-colors"
                  >
                    ₦{(val / 1000).toFixed(0)}k
                  </button>
                ))}
              </div>

              {/* Biometric Confirmation Button */}
              <button
                id="btn-execute-payment"
                onClick={handleExecuteTransaction}
                disabled={isProcessing}
                className="w-full mt-3 py-2.5 rounded font-mono font-bold text-xs bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white flex items-center justify-center space-x-2 transition-all"
              >
                {isProcessing ? (
                  <>
                    <Cpu className="w-3.5 h-3.5 animate-spin" />
                    <span>PROCESSING...</span>
                  </>
                ) : (
                  <>
                    <Fingerprint className="w-3.5 h-3.5" />
                    <span>AUTHORIZE (₦{amount.toLocaleString()})</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Attack Vector Arsenal & Telemetry Inspector (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          {/* Attack Selector */}
          <div className="bg-[#111] border border-slate-800 rounded-lg p-5">
            <h3 className="text-[11px] font-mono font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-red-400" />
              Select Active Threat Vector to Simulate
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {attacks.map((atk) => {
                const isSelected = selectedAttack === atk.id;
                const Icon = atk.icon;
                return (
                  <div
                    key={atk.id}
                    id={`attack-option-${atk.id}`}
                    onClick={() => setSelectedAttack(atk.id)}
                    className={`p-3 rounded border transition-all cursor-pointer ${
                      isSelected
                        ? "bg-[#1a1a1a] border-red-500 text-white"
                        : "bg-[#111] border-slate-800 hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-center space-x-2.5">
                      <div className={`p-1.5 rounded bg-[#1a1a1a] border border-slate-800 ${atk.color}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="leading-tight">
                        <h4 className="text-xs font-bold text-white">{atk.name}</h4>
                        <span className="text-[10px] text-slate-500 line-clamp-1">{atk.description}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Real-time Ingress Verdict & Telemetry Terminal */}
          <div className="bg-[#111] border border-slate-800 rounded-lg p-5 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                <h3 className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                  Payment API Gateway Security Telemetry
                </h3>
              </div>
              <span className="text-[10px] font-mono text-slate-500">
                LOG: /var/log/payment-gw.log
              </span>
            </div>

            {/* Verdict Card if transaction executed */}
            {result && (
              <div className={`p-3.5 rounded border text-xs space-y-1.5 ${
                result.status === "SECURE_SUCCESS"
                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                  : result.status === "COMPROMISED" || result.status === "REPLAYED"
                  ? "bg-red-500/10 border-red-500/30 text-red-300"
                  : "bg-orange-500/10 border-orange-500/30 text-orange-300"
              }`}>
                <div className="flex items-center justify-between font-mono">
                  <span className="font-bold flex items-center gap-1.5 text-xs">
                    {result.status === "SECURE_SUCCESS" && <ShieldCheck className="w-4 h-4 text-emerald-400" />}
                    {result.status === "COMPROMISED" && <ShieldAlert className="w-4 h-4 text-red-400" />}
                    {result.status.startsWith("REJECTED") && <Shield className="w-4 h-4 text-orange-400" />}
                    VERDICT: {result.status}
                  </span>
                  {result.transactionId && (
                    <span className="text-[10px] bg-[#1a1a1a] px-2 py-0.5 rounded border border-slate-800">
                      TX: {result.transactionId}
                    </span>
                  )}
                </div>

                <p className="text-xs leading-relaxed text-slate-300">
                  {result.details || result.error}
                </p>

                {result.vulnerabilityExposed && (
                  <div className="mt-2 pt-1.5 border-t border-red-500/20 text-red-400 font-mono text-[10px]">
                    <strong>Vulnerability Exploited:</strong> {result.vulnerabilityExposed}
                  </div>
                )}

                {result.mitigationActive && (
                  <div className="mt-2 pt-1.5 border-t border-emerald-500/20 text-emerald-400 text-[10px] font-mono flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span><strong>Active Defense:</strong> {result.mitigationActive}</span>
                  </div>
                )}
              </div>
            )}

            {/* Terminal Screen Console */}
            <div className="bg-[#0a0a0a] border border-slate-800 rounded p-3 font-mono text-[10px] space-y-1 max-h-52 overflow-y-auto">
              {activeLogs.map((log, index) => {
                let color = "text-slate-400";
                if (log.includes("[BLOCKED]") || log.includes("[EXPLOIT") || log.includes("[TAMPER")) {
                  color = "text-red-400 font-semibold";
                } else if (log.includes("[PASSED]") || log.includes("[CRYPTO") || log.includes("[SUCCESS")) {
                  color = "text-emerald-400";
                } else if (log.includes("[WARN]") || log.includes("[ATTACKER]")) {
                  color = "text-orange-400";
                }
                return (
                  <div key={index} className={`${color} leading-relaxed`}>
                    {log}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
