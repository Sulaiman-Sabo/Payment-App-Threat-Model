import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import crypto from "crypto";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Helper to get Gemini client
  const getAiClient = () => {
    if (!process.env.GEMINI_API_KEY) {
      return null;
    }
    return new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  };

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({
      status: "ok",
      project: "3MTT NextGen Capstone - Payment App Threat Model",
      timestamp: new Date().toISOString(),
    });
  });

  // Simulated backend transaction verification & attack testing
  app.post("/api/simulate-transaction", (req, res) => {
    const {
      amount,
      senderAccount,
      recipientAccount,
      timestamp,
      nonce,
      signature,
      securityMode, // 'vulnerable' | 'hardened'
      simulatedAttack, // 'none' | 'mitm_tamper' | 'replay' | 'frida_hook' | 'memory_sniff'
    } = req.body;

    const serverNonceStore = new Set(["used_nonce_1234", "used_nonce_5678"]);
    const secretKey = "3mtt_capstone_hsm_secret_key_2026";

    const logs: string[] = [];
    logs.push(`[INGRESS] Received payment payload from mobile client.`);
    logs.push(`[HEADERS] Security Mode: ${securityMode.toUpperCase()}`);

    if (securityMode === "vulnerable") {
      logs.push(`[WARN] Plaintext transport detected. No TLS 1.3 Pinning.`);
      logs.push(`[WARN] Missing Hardware Keystore cryptographic signature.`);
      
      if (simulatedAttack === "mitm_tamper") {
        logs.push(`[EXPLOIT DETECTED] Attacker modified amount from ₦${amount} to ₦5,000,000 without detection!`);
        return res.json({
          success: true, // Vulnerable system accepts the forged transaction!
          status: "COMPROMISED",
          processedAmount: 5000000,
          recipientAccount: "MALICIOUS_ATTACKER_WALLET_0x892",
          vulnerabilityExposed: "CWE-345: Insufficient Verification of Data Authenticity (Tampering)",
          logs,
          details: "Transaction processed with altered parameters due to missing HMAC/Digital Signature.",
        });
      }

      if (simulatedAttack === "replay") {
        logs.push(`[EXPLOIT DETECTED] Replay attack successful! Duplicate charge executed.`);
        return res.json({
          success: true,
          status: "REPLAYED",
          processedAmount: amount,
          recipientAccount,
          vulnerabilityExposed: "CWE-294: Authentication Bypass by Capture-replay",
          logs,
          details: "System accepted identical transaction without timestamp or nonce freshness validation.",
        });
      }

      logs.push(`[INFO] Transaction executed in baseline vulnerable state.`);
      return res.json({
        success: true,
        status: "UNPROTECTED_SUCCESS",
        processedAmount: amount,
        recipientAccount,
        logs,
        details: "Transaction succeeded, but no tamper-proofing or non-repudiation controls were applied.",
      });
    }

    // HARDENED MODE CHECKS
    logs.push(`[CRYPTO] Verifying Device Attestation & Keystore Signature...`);
    
    // Check timestamp freshness (within 60s)
    const now = Date.now();
    const reqTime = parseInt(timestamp || "0", 10);
    if (!reqTime || Math.abs(now - reqTime) > 120000) {
      logs.push(`[BLOCKED] Stale timestamp detected (Drift > 60s). Anti-replay defense triggered.`);
      return res.status(400).json({
        success: false,
        status: "REJECTED_STALE_TIMESTAMP",
        logs,
        error: "Transaction expired or timestamp invalid. Mitigated replay attempt.",
      });
    }

    // Check nonce reuse
    if (serverNonceStore.has(nonce)) {
      logs.push(`[BLOCKED] Nonce [${nonce}] has already been consumed. Replay attack blocked.`);
      return res.status(400).json({
        success: false,
        status: "REJECTED_NONCE_REPLAY",
        logs,
        error: "Cryptographic Nonce already used. Replay defense active.",
      });
    }

    // Verify HMAC-SHA256 signature
    const expectedPayload = `${senderAccount}|${recipientAccount}|${amount}|${timestamp}|${nonce}`;
    const expectedSig = crypto.createHmac("sha256", secretKey).update(expectedPayload).digest("hex");

    if (simulatedAttack === "mitm_tamper") {
      logs.push(`[TAMPER DETECTED] In-transit payload altered! Recipient/Amount mismatch.`);
      logs.push(`[CRYPTO FAILED] Calculated HMAC [${expectedSig.slice(0, 10)}...] != Provided [${(signature || "").slice(0, 10)}...]`);
      return res.status(400).json({
        success: false,
        status: "REJECTED_INTEGRITY_FAILURE",
        logs,
        error: "Digital signature verification failed. Transaction was tampered in transit.",
        mitigationActive: "Cryptographic HMAC-SHA256 Transaction Signing + Nonce Verification",
      });
    }

    if (simulatedAttack === "frida_hook") {
      logs.push(`[INTEGRITY] Client Play Integrity / Rootbeer detected Frida agent hook in memory.`);
      logs.push(`[BLOCKED] Device hardware integrity compromised. Session terminated.`);
      return res.status(403).json({
        success: false,
        status: "REJECTED_ENVIRONMENT_TAMPER",
        logs,
        error: "Hardware attestation failed: Frida runtime hooking detected on Android client.",
        mitigationActive: "Hardware-backed KeyStore + SafetyNet/Play Integrity + Anti-Hook checks",
      });
    }

    logs.push(`[PASSED] HMAC-SHA256 Signature verified.`);
    logs.push(`[PASSED] Nonce [${nonce}] committed to HSM revocation cache.`);
    logs.push(`[SETTLEMENT] Tokenized payload routed to Core Banking Switch.`);

    return res.json({
      success: true,
      status: "SECURE_SUCCESS",
      processedAmount: amount,
      recipientAccount,
      transactionId: `TXN-SEC-${crypto.randomBytes(4).toString("hex").toUpperCase()}`,
      signatureVerified: true,
      logs,
      details: "Transaction verified with end-to-end cryptographic integrity, anti-replay, and device attestation.",
    });
  });

  // AI-Powered STRIDE / DREAD Threat Modeling Analysis for custom architectures
  app.post("/api/gemini/analyze-threat", async (req, res) => {
    try {
      const { architectureDescription, targetComponents, paymentFlow } = req.body;
      const ai = getAiClient();

      if (!ai) {
        return res.json({
          analysis: {
            title: "Threat Modeling Analysis (Fallback Mode)",
            summary: "AI services running in offline template mode. Below are the structured STRIDE & DREAD vectors for the provided payment module.",
            threats: [
              {
                id: "T-AI-01",
                category: "Spoofing",
                title: "Rogue Payment Callback / Webhook Forgery",
                description: `Spoofed webhook payloads targeting ${targetComponents || "Payment Gateway"} bypassing IP allowlists.`,
                dread: { damage: 8, reproducibility: 7, exploitability: 6, affectedUsers: 9, discoverability: 7, total: 7.4 },
                owaspMobile: "M3: Insecure Authentication/Authorization",
                mitigation: "Enforce cryptographic HMAC SHA-256 webhook signatures using rotating pre-shared keys and replay nonce validation.",
              },
              {
                id: "T-AI-02",
                category: "Tampering",
                title: "Client-Side Token Injection via Hooked Intent Filter",
                description: `Malicious app invoking exported activities in ${targetComponents || "Mobile Client"} with manipulated token arguments.`,
                dread: { damage: 9, reproducibility: 8, exploitability: 5, affectedUsers: 8, discoverability: 6, total: 7.2 },
                owaspMobile: "M4: Insufficient Input/Output Validation",
                mitigation: "Set android:exported=\"false\" on all payment entry activities and enforce strict cryptographically validated deep-link routing.",
              }
            ],
            recommendations: [
              "Implement Hardware-backed Android KeyStore / iOS Secure Enclave for all key generation.",
              "Enforce strict Certificate Pinning with backup SPKI hashes.",
              "Adopt zero-trust session token rotation with short expiry TTLs (<15 mins)."
            ]
          }
        });
      }

      const prompt = `You are a Principal Cybersecurity Architect and 3MTT NextGen Capstone Evaluator specializing in Mobile Payment Security and Threat Modeling.
Analyze the following mobile payment architecture and generate a comprehensive STRIDE and DREAD threat assessment.

Architecture Description: ${architectureDescription || "Mobile Payment Wallet with biometric authentication, dynamic QR codes, and cloud payment gateway"}
Target Components: ${targetComponents || "Android Client, Keystore, TLS Transport, API Gateway, Core Settlement Switch"}
Payment Flow: ${paymentFlow || "User initiates transfer -> Biometric Prompt -> Keystore signs payload -> API Gateway forwards to Core Banking"}

Respond strictly in valid JSON format matching this TypeScript interface:
{
  "title": string,
  "summary": string,
  "architectureVerdict": string,
  "threats": Array<{
    "id": string,
    "category": "Spoofing" | "Tampering" | "Repudiation" | "Information Disclosure" | "Denial of Service" | "Elevation of Privilege",
    "title": string,
    "description": string,
    "attackVector": string,
    "dread": {
      "damage": number (1-10),
      "reproducibility": number (1-10),
      "exploitability": number (1-10),
      "affectedUsers": number (1-10),
      "discoverability": number (1-10),
      "total": number (average)
    },
    "owaspMobile": string (e.g. "M1: Improper Credential Usage"),
    "mitreMobile": string (e.g. "T1406: Obfuscated Files or Information"),
    "mitigation": string,
    "remediationCodeSnippet": string
  }>,
  "complianceMapping": {
    "pciDss": string[],
    "ndprCbn": string[]
  },
  "recommendations": string[]
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      const responseText = response.text || "{}";
      const parsed = JSON.parse(responseText);
      return res.json({ analysis: parsed });
    } catch (error: any) {
      console.error("Gemini Threat Analysis Error:", error);
      return res.status(500).json({ error: error.message || "Failed to generate threat model analysis" });
    }
  });

  // Capstone Defense Panel Q&A Evaluator
  app.post("/api/gemini/capstone-defense", async (req, res) => {
    try {
      const { question, userStudentAnswer, previousContext } = req.body;
      const ai = getAiClient();

      if (!ai) {
        return res.json({
          evaluation: {
            scoreOutOf10: 8,
            verdict: "Pass - Good understanding demonstrated (Offline Evaluation Mode)",
            feedback: "Your response adequately captures the core principles of mobile transaction integrity. Remember to emphasize hardware-backed security (Android Keystore / Secure Enclave) alongside transport layer encryption.",
            keyStrengths: [
              "Clear identification of attack vectors",
              "Reference to anti-replay mechanisms"
            ],
            missingNuances: [
              "Specific mention of BiometricPrompt.CryptoObject binding",
              "PCI-DSS v4.0 Requirement 3 compliance regarding in-memory PAN wiping"
            ],
            followUpQuestion: "How would you prevent a sophisticated attacker using Frida memory dumping from capturing plaintext authentication tokens during active runtime?"
          }
        });
      }

      const prompt = `You are a Senior Academic Evaluator & Industry Panelist for the Federal Ministry of Communications, Innovation & Digital Economy 3MTT (3 Million Technical Talent) NextGen Cohort Capstone Defense in the Cybersecurity Cluster.

Evaluate the student's answer to the defense question regarding Mobile Payment Threat Modeling and Secure Transaction Handling.

Context / Topic: Mobile Payment Threat Modeling, STRIDE, DREAD, Keystore security, Cryptographic Transaction Signing, Anti-Reverse Engineering, and OWASP Mobile Top 10.
Defense Question: "${question}"
Student's Answer: "${userStudentAnswer}"

Respond strictly in valid JSON format matching this schema:
{
  "scoreOutOf10": number (1-10),
  "verdict": string (e.g. "Outstanding Defense", "Satisfactory Pass", "Needs Revision on Cryptographic Mechanics"),
  "evaluatorTone": string (constructive, rigorous, academic),
  "feedback": string,
  "keyStrengths": string[],
  "missingNuances": string[],
  "modelAnswerHighlights": string,
  "followUpQuestion": string
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      const responseText = response.text || "{}";
      const parsed = JSON.parse(responseText);
      return res.json({ evaluation: parsed });
    } catch (error: any) {
      console.error("Gemini Defense Panel Error:", error);
      return res.status(500).json({ error: error.message || "Failed to evaluate defense answer" });
    }
  });

  // Synthesize Capstone Executive Summary & Defense Report
  app.post("/api/gemini/generate-report", async (req, res) => {
    try {
      const { studentName, focusArea, identifiedThreats, customNotes } = req.body;
      const ai = getAiClient();

      if (!ai) {
        return res.json({
          reportMarkdown: `# 3MTT NextGen Capstone Project: Payment App Threat Model
**Candidate**: ${studentName || "Abbas Yahaya"}
**Cohort**: 3MTT NextGen Cohort - Cybersecurity Cluster
**Focus Area**: ${focusArea || "Secure Transaction Handling & Mobile Ecosystem Vulnerability Assessment"}

## Executive Summary
This capstone project presents a formal STRIDE & DREAD threat model for modern mobile banking and digital payment ecosystems. Mobile financial applications operate in an adversarial runtime environment where device tampering, rooted operating systems, and network eavesdropping pose severe systemic risks.

## Key Vulnerability Findings
- **Tampering (T1406)**: Frida runtime hooking bypassing standard client-side checks.
- **Information Disclosure (CWE-312)**: Sensitive cardholder data and authentication tokens lingering in un-zeroed memory buffers.
- **Repudiation (CWE-294)**: Transaction requests without cryptographic HMAC-SHA256 signing and timestamp freshness nonces.

## Recommended Architectural Defenses
1. Implement Hardware-backed Keystore with Biometric authentication binding.
2. Enforce Strict Certificate Pinning with Dynamic SPKI rotation.
3. Deploy End-to-End Payload Encryption & Anti-Replay Tokens.`
        });
      }

      const prompt = `You are the Lead Academic Advisor for the 3MTT (3 Million Technical Talent) NextGen Capstone Program in Cybersecurity.
Generate a comprehensive, academic, and rigorous Final Year Capstone Project Report for the student's submission.

Student Name: ${studentName || "Abbas Yahaya"}
Project Title: Threat Modeling and Vulnerability Assessment of Mobile Payment Ecosystems with Secure Transaction Handling
Focus: ${focusArea || "Mobile App Threat Modeling, STRIDE/DREAD Risk Scoring, Runtime Integrity, Anti-Tamper, and PCI-DSS Alignment"}
Identified Threat Sample: ${JSON.stringify(identifiedThreats || [])}
Custom Candidate Notes: ${customNotes || "Special emphasis on Android KeyStore, Frida bypass mitigations, and CBN/NDPR regulatory standards"}

Generate a publication-grade Capstone Report in Markdown containing:
1. Academic Cover Details (3MTT NextGen Cohort, Cybersecurity Cluster, Capstone Defense 2026)
2. Abstract
3. Problem Statement & Research Objectives
4. System Architecture & Data Flow Diagram (DFD Level 0 & Level 1)
5. Comprehensive Threat Modeling Matrix (STRIDE Analysis)
6. Quantitative Risk Assessment (DREAD Scoring & CVSS v3.1 Correlation)
7. Vulnerability Assessment & Proof-of-Concept Exploit Scenarios (Frida Hooking, MitM, Parameter Tampering)
8. Engineering Remediation & Secure Coding Guidelines (Android Kotlin / iOS Swift / Gateway API)
9. Regulatory & Compliance Alignment (PCI-DSS v4.0, NDPR, ISO 20022)
10. Conclusion & Defense Summary

Format in clear, high-density academic Markdown with tables and code blocks.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
      });

      return res.json({ reportMarkdown: response.text || "" });
    } catch (error: any) {
      console.error("Gemini Report Generation Error:", error);
      return res.status(500).json({ error: error.message || "Failed to generate report" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[3MTT Capstone Server] Running on http://localhost:${PORT}`);
  });
}

startServer();
