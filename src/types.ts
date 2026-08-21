export type StrideCategory =
  | "Spoofing"
  | "Tampering"
  | "Repudiation"
  | "Information Disclosure"
  | "Denial of Service"
  | "Elevation of Privilege";

export type SeverityLevel = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";

export interface DreadScore {
  damage: number; // 1 - 10
  reproducibility: number; // 1 - 10
  exploitability: number; // 1 - 10
  affectedUsers: number; // 1 - 10
  discoverability: number; // 1 - 10
  total: number; // calculated average
}

export interface ThreatItem {
  id: string;
  category: StrideCategory;
  title: string;
  component: string;
  trustBoundary: string;
  description: string;
  attackVector: string;
  dread: DreadScore;
  cvss: number;
  severity: SeverityLevel;
  owaspMobile: string; // e.g., "M1: Improper Credential Usage"
  mitreAttack: string; // e.g., "T1406: Obfuscated Files or Information"
  cwe: string; // e.g., "CWE-312: Cleartext Storage of Sensitive Information"
  vulnerableCode?: {
    language: string;
    filename: string;
    code: string;
    flawExplanation: string;
  };
  remediatedCode?: {
    language: string;
    filename: string;
    code: string;
    fixExplanation: string;
  };
  mitigation: string;
  verificationSteps: string[];
}

export interface DfdNode {
  id: string;
  label: string;
  category: "mobile_client" | "transit_network" | "api_gateway" | "core_banking" | "hardware_keystore";
  trustZone: "Untrusted / Hostile Device" | "Adversarial In-Transit" | "Secured DMZ" | "Isolated Core / HSM";
  threatIds: string[];
  description: string;
  securityControls: string[];
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface DfdFlow {
  id: string;
  from: string;
  to: string;
  label: string;
  protocol: string;
  payloadType: string;
  isEncrypted: boolean;
  crossesBoundary: boolean;
  threats: string[];
}

export interface AttackScenario {
  id: string;
  name: string;
  target: string;
  strideCategory: StrideCategory;
  owaspRef: string;
  description: string;
  exploitTechnique: string;
  attackPayloadPreview: string;
  remediationMechanism: string;
  difficulty: "Easy" | "Medium" | "Advanced";
}

export interface DefenseQuestion {
  id: string;
  category: string;
  question: string;
  context: string;
  keyEvaluationCriteria: string[];
  modelAnswer: string;
}

export interface CapstoneMetadata {
  studentName: string;
  studentId: string;
  cohort: string;
  program: string;
  cluster: string;
  track: string;
  title: string;
  academicYear: string;
  supervisor: string;
}
