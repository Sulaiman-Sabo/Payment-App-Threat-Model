import { ThreatItem, DfdNode, DfdFlow, AttackScenario, DefenseQuestion, CapstoneMetadata } from "../types";

export const CAPSTONE_META: CapstoneMetadata = {
  studentName: "Sulaiman Sabo",
  studentId: "FE/23/57529883",
  program: "3 Million Technical Talent (3MTT) Fellowship",
  cohort: "NextGen Cohort",
  cluster: "Computing Research Accelaration Initiative",
  track: "Mobile Application Security & Cryptographic Transaction Defense",
  title: "Payment App Threat Model",
  academicYear: "2026",
  supervisor: "Federal Ministry of Communications, Innovation & Digital Economy / 3MTT Panel",
};

export const THREAT_CATALOG: ThreatItem[] = [
  {
    id: "THR-001",
    category: "Tampering",
    title: "Runtime In-Memory Hooking via Frida / Xposed",
    component: "Mobile Client RAM & VM Runtime",
    trustBoundary: "Device Hostile Environment -> App Runtime",
    description: "An attacker on a rooted or jailbroken device injects dynamic binary instrumentation (Frida) to hook SSL Pinning validation methods and tamper with the transaction amount in active memory before signature generation.",
    attackVector: "Dynamic binary instrumentation hooks `checkServerTrusted()` and `processPayment(amount)` in the Android DEX bytecode, forcing return value to `true` and modifying execution registers.",
    dread: { damage: 9, reproducibility: 9, exploitability: 7, affectedUsers: 8, discoverability: 8, total: 8.2 },
    cvss: 8.4,
    severity: "CRITICAL",
    owaspMobile: "M7: Insufficient Binary Protections",
    mitreAttack: "T1406: Obfuscated Files or Information & T1407: Hooking",
    cwe: "CWE-94: Improper Control of Generation of Code ('Code Injection')",
    vulnerableCode: {
      language: "kotlin",
      filename: "PaymentClient.kt",
      code: `// Insecure: Trusting client-side memory without tamper checks or hardware-backed signing
fun submitPayment(amount: Double, recipient: String) {
    // Plain client method susceptible to Frida hooking
    val isRooted = false // naive check
    if (!isRooted) {
        val payload = "{ amount: $amount, to: '$recipient' }"
        httpClient.post("https://api.bank.com/pay", payload)
    }
}`,
      flawExplanation: "Relies on non-obfuscated standard Java/Kotlin methods. Attackers can attach Frida with one command (`frida -U -l bypass.js -f com.bank.app`) and override the amount variable directly."
    },
    remediatedCode: {
      language: "kotlin",
      filename: "HardenedPaymentClient.kt",
      code: `// Hardened: Hardware KeyStore + Biometric CryptoObject + Native Integrity Attestation
fun initiateSecurePayment(amount: Long, recipient: String, cryptoObject: BiometricPrompt.CryptoObject) {
    val nonce = SecureRandom().generateSeed(16).toHex()
    val timestamp = System.currentTimeMillis()
    val rawPayload = "$recipient|$amount|$timestamp|$nonce"
    
    // Hardware-backed HSM signature (Private key never touches RAM)
    val signature = cryptoObject.signature?.let { sig ->
        sig.update(rawPayload.toByteArray(Charsets.UTF_8))
        Base64.encodeToString(sig.sign(), Base64.NO_WRAP)
    } ?: throw SecurityException("CryptoObject invalidated")

    val securePayload = JSONObject().apply {
        put("recipient", recipient)
        put("amount", amount)
        put("timestamp", timestamp)
        put("nonce", nonce)
        put("signature", signature)
    }
    secureNetworkClient.postEncrypted("/v1/transactions/execute", securePayload)
}`,
      fixExplanation: "Utilizes Android KeyStore with `KeyGenParameterSpec` requiring user biometric authentication. The cryptographic key is stored in the Secure Element / StrongBox, so Frida cannot extract or forge the private signature."
    },
    mitigation: "Implement hardware-backed Android KeyStore / iOS Secure Enclave with `setUserAuthenticationRequired(true)`. Integrate Google Play Integrity API / SafetyNet and native C++ anti-debug ptrace checks.",
    verificationSteps: [
      "Run `frida -U -f com.bank.payment` and verify app detects debugger injection and terminates immediately.",
      "Attempt to invoke `/v1/transactions/execute` without valid hardware-backed ECDSA signature; confirm API Gateway returns HTTP 403."
    ]
  },
  {
    id: "THR-002",
    category: "Spoofing",
    title: "Man-in-the-Middle (MitM) Certificate Impersonation & Proxy Interception",
    component: "Cellular / Public Wi-Fi Network Transit",
    trustBoundary: "Mobile Sandbox -> Internet Transit",
    description: "An attacker operates a rogue Wi-Fi access point or installs a user CA certificate on the device, intercepting API payloads in transit via tools like Burp Suite or Charles Proxy to capture authorization tokens and customer PINs.",
    attackVector: "Rogue CA injected into Android trust store intercepts HTTPS connections if Network Security Config or Certificate Pinning is omitted.",
    dread: { damage: 8, reproducibility: 8, exploitability: 6, affectedUsers: 7, discoverability: 8, total: 7.4 },
    cvss: 7.5,
    severity: "HIGH",
    owaspMobile: "M5: Insecure Communication",
    mitreAttack: "T1437: Standard Cryptographic Protocol Bypass",
    cwe: "CWE-295: Improper Certificate Validation",
    vulnerableCode: {
      language: "xml",
      filename: "network_security_config.xml",
      code: `<!-- INSECURE: Trusting user-installed CAs allows trivial Burp proxy interception -->
<network-security-config>
    <base-config>
        <trust-anchors>
            <certificates src="system" />
            <certificates src="user" /> <!-- CRITICAL FLAW -->
        </trust-anchors>
    </base-config>
</network-security-config>`,
      flawExplanation: "Accepting `user` certificates allows anyone with device access or a malicious configuration profile to decrypt all TLS traffic seamlessly."
    },
    remediatedCode: {
      language: "xml",
      filename: "network_security_config.xml",
      code: `<!-- HARDENED: Strict SPKI Certificate Pinning with Backup Pin and Expiration -->
<network-security-config>
    <domain-config cleartextTrafficPermitted="false">
        <domain includeSubdomains="true">api.paymentgateway.com</domain>
        <pin-set expiration="2027-01-01">
            <!-- Primary Certificate SPKI SHA-256 Hash -->
            <pin digest="SHA-256">47DEQpj8HBSa+/TImW+5JCeuQeRkm5NMpJWZG3hSuFU=</pin>
            <!-- Backup Pin for Disaster Recovery Key Rotation -->
            <pin digest="SHA-256">k2v657xBsOwg11+/VZPINRkm5NMpJWZG3hSuFU009xY=</pin>
        </pin-set>
        <trust-anchors>
            <certificates src="system" />
        </trust-anchors>
    </domain-config>
</network-security-config>`,
      fixExplanation: "Enforces public key pinning (SPKI) with zero trust for user certificates and includes pre-configured backup keys for certificate rotation."
    },
    mitigation: "Implement Public Key Pinning (SPKI) in `network_security_config.xml` and OkHttp `CertificatePinner`. Enforce TLS 1.3 only with mutual TLS (mTLS) for high-value settlement channels.",
    verificationSteps: [
      "Launch Burp Suite Proxy with custom CA; verify app refuses network connection with `SSLPeerUnverifiedException`.",
      "Verify backup SPKI pin is verified in CI/CD pipeline."
    ]
  },
  {
    id: "THR-003",
    category: "Repudiation",
    title: "Transaction Replay Attack without Nonce & Timestamp Freshness",
    component: "Payment API Gateway & Ingress",
    trustBoundary: "Network Ingress -> Core Processing Engine",
    description: "An eavesdropper captures an encrypted or signed payment transaction payload from a previous session and resends the identical bytes repeatedly to the gateway, causing duplicate funds transfer.",
    attackVector: "Attacker re-submits previously recorded POST `/api/v1/transfer` packets without modifying ciphertext; backend processes duplicate transactions due to missing nonce cache.",
    dread: { damage: 9, reproducibility: 9, exploitability: 8, affectedUsers: 8, discoverability: 7, total: 8.2 },
    cvss: 8.1,
    severity: "CRITICAL",
    owaspMobile: "M3: Insecure Authentication/Authorization",
    mitreAttack: "T1426: System Network Connections Discovery",
    cwe: "CWE-294: Authentication Bypass by Capture-replay",
    vulnerableCode: {
      language: "typescript",
      filename: "paymentController.ts",
      code: `// INSECURE: Stateless transfer handler with no nonce tracking or freshness check
app.post("/api/v1/transfer", async (req, res) => {
    const { fromAccount, toAccount, amount } = req.body;
    // Flaw: No timestamp validation, no unique nonce check!
    const result = await coreBanking.executeDebitCredit(fromAccount, toAccount, amount);
    return res.json({ status: "SUCCESS", txId: result.id });
});`,
      flawExplanation: "Any captured request can be replayed 100 times to drain the user's balance because the server doesn't check if the request was already executed or expired."
    },
    remediatedCode: {
      language: "typescript",
      filename: "securePaymentController.ts",
      code: `// HARDENED: Cryptographic HMAC Signature, 60s Timestamp Window, & Redis Nonce Expiry
app.post("/api/v1/transfer", async (req, res) => {
    const { fromAccount, toAccount, amount, timestamp, nonce, hmacSignature } = req.body;
    const now = Date.now();

    // 1. Freshness check: Reject if older than 60 seconds
    if (!timestamp || Math.abs(now - Number(timestamp)) > 60000) {
        return res.status(400).json({ error: "TRANSACTION_EXPIRED_TIMESTAMP_DRIFT" });
    }

    // 2. Anti-Replay: Atomically check and set nonce in Redis with 120s TTL
    const nonceKey = \`nonce:\${fromAccount}:\${nonce}\`;
    const wasSet = await redis.set(nonceKey, "1", "NX", "EX", 120);
    if (!wasSet) {
        return res.status(409).json({ error: "DUPLICATE_NONCE_REPLAY_ATTACK_DETECTED" });
    }

    // 3. Cryptographic Signature Verification
    const expectedPayload = \`\${fromAccount}|\${toAccount}|\${amount}|\${timestamp}|\${nonce}\`;
    const clientPublicKey = await getDevicePublicKey(fromAccount);
    const isValid = verifyHmacSha256(expectedPayload, clientPublicKey, hmacSignature);
    if (!isValid) {
        return res.status(403).json({ error: "CRYPTOGRAPHIC_SIGNATURE_INVALID" });
    }

    const result = await coreBanking.executeDebitCredit(fromAccount, toAccount, amount);
    return res.json({ status: "SUCCESS", txId: result.id });
});`,
      fixExplanation: "Combines 60-second timestamp drift limits with atomic distributed Redis nonce deduplication and HMAC verification."
    },
    mitigation: "Include cryptographically pseudo-random nonces (UUIDv4/CSPRNG) and client Unix timestamps in signed payload. Maintain an in-memory/Redis Bloom filter or revocation cache at the API Gateway.",
    verificationSteps: [
      "Send payload twice with identical nonce; second request must return HTTP 409 Conflict.",
      "Send payload with timestamp set to 5 minutes ago; server must return HTTP 400 Bad Request."
    ]
  },
  {
    id: "THR-004",
    category: "Information Disclosure",
    title: "Cardholder Data / PIN Leakage via Memory Scraping & Logcat Leaks",
    component: "Device RAM, Clipboard & System Logs",
    trustBoundary: "App Process Memory -> Host OS & Third-party Apps",
    description: "Sensitive Primary Account Numbers (PAN), CVVs, and authorization tokens remain as immutable Strings in heap memory or are accidentally dumped to Android `Logcat` / iOS `NSLog`, allowing malicious co-located background apps to harvest credentials.",
    attackVector: "Java String immutability prevents garbage collection zeroing; malicious apps with `READ_LOGS` or heap dump access extract plaintext card details.",
    dread: { damage: 8, reproducibility: 7, exploitability: 7, affectedUsers: 9, discoverability: 6, total: 7.4 },
    cvss: 7.8,
    severity: "HIGH",
    owaspMobile: "M9: Insecure Data Storage & M6: Inadequate Privacy Controls",
    mitreAttack: "T1417: Input Capture & T1430: Location Tracking",
    cwe: "CWE-312: Cleartext Storage of Sensitive Information in Memory / Logs",
    vulnerableCode: {
      language: "kotlin",
      filename: "CardEntryFragment.kt",
      code: `// INSECURE: Using standard String and logging sensitive card data
class CardEntryFragment : Fragment() {
    fun onPayClicked(pan: String, cvv: String, pin: String) {
        // Logcat leak in release build!
        Log.d("PAYMENT_DEBUG", "Submitting card: $pan, CVV: $cvv, PIN: $pin")
        
        // Storing in SharedPreferences in plaintext
        val prefs = requireContext().getSharedPreferences("user_data", Context.MODE_PRIVATE)
        prefs.edit().putString("last_pan", pan).apply()
    }
}`,
      flawExplanation: "Strings in Java/Kotlin are immutable and stay in JVM heap until GC sweeps. Logging outputs sensitive cardholder data in violation of PCI-DSS Requirement 3.4."
    },
    remediatedCode: {
      language: "kotlin",
      filename: "SecureCardEntryFragment.kt",
      code: `// HARDENED: CharArray zeroing, FLAG_SECURE window protection, & ProGuard Log stripping
class SecureCardEntryFragment : Fragment() {
    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)
        // Prevent screen capture, task switcher thumbnails, and screen recording
        activity?.window?.setFlags(
            WindowManager.LayoutParams.FLAG_SECURE,
            WindowManager.LayoutParams.FLAG_SECURE
        )
    }

    fun onSecurePayClicked(panChars: CharArray, pinChars: CharArray) {
        try {
            // Forward directly to Hardware Tokenizer via secure byte array
            TokenizationService.tokenize(panChars, pinChars)
        } finally {
            // PCI-DSS v4.0 Req 3: Explicitly zero memory buffers immediately after use
            Arrays.fill(panChars, '0')
            Arrays.fill(pinChars, '0')
        }
    }
}`,
      fixExplanation: "Uses `CharArray` buffers with immediate post-use zeroing (`Arrays.fill`), enables `FLAG_SECURE` to block screenshots/recording, and eliminates all logging."
    },
    mitigation: "Enforce `FLAG_SECURE` in Android activities. Use `CharArray` or `byte[]` for sensitive credentials and wipe them with `Arrays.fill(0)` immediately. Strip debug logs in ProGuard/R8 rules.",
    verificationSteps: [
      "Take a screenshot during payment entry; confirm OS displays a blank black screen.",
      "Execute `adb logcat` during transaction execution; verify zero PAN or PIN strings appear in output."
    ]
  },
  {
    id: "THR-005",
    category: "Elevation of Privilege",
    title: "Exported Component & Deep Link Intent Hijacking for Malicious Transfers",
    component: "Android Manifest & Activity Router",
    trustBoundary: "External Android OS / Third-Party Apps -> Payment Activity",
    description: "An unauthenticated payment confirmation activity is exported (`android:exported=\"true\"`) or bound to a custom URL scheme (e.g., `bankpay://transfer?amount=50000&to=attacker`), allowing rogue apps on the device to trigger unauthorized transactions without user consent.",
    attackVector: "A rogue app sends an explicit Intent `Intent(\"com.bank.app.CONFIRM_TRANSFER\")` with bundled recipient arguments, bypassing frontend biometric checks.",
    dread: { damage: 9, reproducibility: 9, exploitability: 7, affectedUsers: 8, discoverability: 7, total: 8.0 },
    cvss: 8.3,
    severity: "CRITICAL",
    owaspMobile: "M4: Insufficient Input/Output Validation & M1: Improper Credential Usage",
    mitreAttack: "T1406: Exploitation for Privilege Escalation",
    cwe: "CWE-926: Improper Export of Android Application Components",
    vulnerableCode: {
      language: "xml",
      filename: "AndroidManifest.xml",
      code: `<!-- INSECURE: Exported payment execution activity accessible by any rogue app -->
<activity 
    android:name=".TransferExecuteActivity"
    android:exported="true">
    <intent-filter>
        <action android:name="android.intent.action.VIEW" />
        <category android:name="android.intent.category.BROWSABLE" />
        <data android:scheme="payapp" android:host="transfer" />
    </intent-filter>
</activity>`,
      flawExplanation: "Any third-party app installed on the user's phone can launch `payapp://transfer?amount=100000&to=attacker` and initiate payment automatically."
    },
    remediatedCode: {
      language: "xml",
      filename: "AndroidManifest.xml",
      code: `<!-- HARDENED: Non-exported internal activities + App Links with Digital Asset Links verification -->
<activity 
    android:name=".TransferExecuteActivity"
    android:exported="false" />

<activity 
    android:name=".DeepLinkRouterActivity"
    android:exported="true">
    <intent-filter android:autoVerify="true">
        <action android:name="android.intent.action.VIEW" />
        <category android:name="android.intent.category.DEFAULT" />
        <category android:name="android.intent.category.BROWSABLE" />
        <data android:scheme="https" android:host="pay.bank.com" android:pathPrefix="/transfer" />
    </intent-filter>
</activity>`,
      fixExplanation: "Sets `android:exported=\"false\"` on sensitive activities and uses cryptographically verified Android App Links (`android:autoVerify=\"true\"`) backed by `/.well-known/assetlinks.json`."
    },
    mitigation: "Strictly set `android:exported=\"false\"` for internal payment components. Use HTTPS Android App Links / iOS Universal Links with cryptographic domain verification (`assetlinks.json`). Always prompt for Biometric/PIN re-authentication before execution.",
    verificationSteps: [
      "Use `adb shell am start -n com.bank.app/.TransferExecuteActivity`; confirm SecurityException is thrown.",
      "Verify `assetlinks.json` SHA-256 fingerprint matches production release keystore."
    ]
  },
  {
    id: "THR-006",
    category: "Denial of Service",
    title: "SMS / OTP Flooding & Payment Gateway Resource Starvation",
    component: "Auth Microservice & SMS Provider Ingress",
    trustBoundary: "Public Internet -> SMS Aggregator / Gateway API",
    description: "An attacker scripts thousands of concurrent transaction initialization requests targeting a specific mobile number, exhausting SMS API financial quotas and locking out legitimate users via rate-limiting exhaustion.",
    attackVector: "Automated botnet script sends burst POST requests to `/api/v1/auth/request-otp` without CAPTCHA or client proof-of-work, triggering SMS provider rate-limit blacklisting.",
    dread: { damage: 7, reproducibility: 9, exploitability: 8, affectedUsers: 8, discoverability: 9, total: 8.2 },
    cvss: 7.2,
    severity: "HIGH",
    owaspMobile: "M8: Security Misconfiguration",
    mitreAttack: "T1498: Network Denial of Service",
    cwe: "CWE-770: Allocation of Resources Without Limits or Throttling",
    vulnerableCode: {
      language: "typescript",
      filename: "otpController.ts",
      code: `// INSECURE: No rate limiting, no CAPTCHA, no device attestation on OTP generation
app.post("/api/v1/request-otp", async (req, res) => {
    const { phoneNumber } = req.body;
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    await smsGateway.send(phoneNumber, \`Your OTP is: \${otp}\`);
    return res.json({ status: "SENT" });
});`,
      flawExplanation: "Allows attackers to burn through thousands of dollars in telecom SMS fees and exhaust server thread pools."
    },
    remediatedCode: {
      language: "typescript",
      filename: "hardenedOtpController.ts",
      code: `// HARDENED: Token bucket rate limiter, App Attest token, and Exponential Backoff
const rateLimiter = new RateLimiterRedis({
    storeClient: redisClient,
    points: 3, // Max 3 OTP requests
    duration: 3600, // per 1 hour per phone / IP
    blockDuration: 86400, // 24h block on abuse
});

app.post("/api/v1/request-otp", async (req, res) => {
    const { phoneNumber, appAttestToken } = req.body;
    
    // 1. Verify Device Integrity via Play Integrity / Apple App Attest
    const isValidDevice = await verifyPlayIntegrity(appAttestToken);
    if (!isValidDevice) return res.status(403).json({ error: "UNTRUSTED_DEVICE" });

    // 2. Consume rate limit token
    try {
        await rateLimiter.consume(\`otp:\${phoneNumber}\`);
    } catch (rateLimitErr) {
        return res.status(429).json({ error: "TOO_MANY_ATTEMPTS_TRY_AGAIN_LATER" });
    }

    const secureOtp = crypto.randomInt(100000, 999999).toString();
    await smsGateway.send(phoneNumber, \`Your 3MTT Pay code: \${secureOtp}\`);
    return res.json({ status: "DISPATCHED" });
});`,
      fixExplanation: "Combines strict Redis rate limiting (3 requests/hour) with mobile device attestation and cryptographically secure random numbers."
    },
    mitigation: "Implement token bucket rate limiting per MSISDN and IP in Redis. Enforce Play Integrity / DeviceCheck attestation before dispatching expensive outbound SMS. Implement exponential backoff.",
    verificationSteps: [
      "Execute automated script sending 5 OTP requests within 10 seconds; confirm 4th and 5th return HTTP 429.",
      "Verify OTP generation uses `crypto.randomInt` rather than `Math.random`."
    ]
  }
];

export const DFD_NODES: DfdNode[] = [
  {
    id: "N-CLIENT",
    label: "Mobile Client App (Android / iOS)",
    category: "mobile_client",
    trustZone: "Untrusted / Hostile Device",
    threatIds: ["THR-001", "THR-004", "THR-005"],
    description: "Runs on user-controlled hardware in potentially rooted/jailbroken environments with debuggers and malicious apps present.",
    securityControls: ["Play Integrity API", "Rootbeer Anti-Root", "FLAG_SECURE", "R8 / ProGuard Obfuscation", "BiometricPrompt"],
    x: 80,
    y: 120,
    width: 220,
    height: 140
  },
  {
    id: "N-KEYSTORE",
    label: "Hardware Keystore / Secure Enclave",
    category: "hardware_keystore",
    trustZone: "Isolated Core / HSM",
    threatIds: ["THR-001"],
    description: "Tamper-resistant silicon hardware module (StrongBox / Titan M / Apple Secure Enclave) holding non-exportable private keys.",
    securityControls: ["Hardware Cryptographic Isolation", "Biometric Authentication Requirement", "Key Invalidation on New Biometric Enrollment"],
    x: 80,
    y: 330,
    width: 220,
    height: 120
  },
  {
    id: "N-TRANSIT",
    label: "Cellular & Wi-Fi Network (Transit)",
    category: "transit_network",
    trustZone: "Adversarial In-Transit",
    threatIds: ["THR-002", "THR-003"],
    description: "Public untrusted routing fabric subject to DNS spoofing, rogue CAs, BGP hijacking, and Wi-Fi packet capture.",
    securityControls: ["TLS 1.3 Strict", "SPKI Public Key Pinning", "mTLS Gateway Authentication", "Payload HMAC-SHA256"],
    x: 380,
    y: 120,
    width: 220,
    height: 140
  },
  {
    id: "N-GATEWAY",
    label: "Payment API Gateway & WAF",
    category: "api_gateway",
    trustZone: "Secured DMZ",
    threatIds: ["THR-003", "THR-006"],
    description: "Ingress security perimeter responsible for rate limiting, DDoS mitigation, signature validation, and payload tokenization.",
    securityControls: ["WAF OWASP Core Rules", "Redis Nonce Revocation", "HMAC Verification", "Tokenization Engine", "JWT Stateless Auth"],
    x: 680,
    y: 120,
    width: 220,
    height: 140
  },
  {
    id: "N-CORE",
    label: "HSM & Core Banking Switch",
    category: "core_banking",
    trustZone: "Isolated Core / HSM",
    threatIds: ["THR-003"],
    description: "Air-gapped / isolated financial transaction processing engine, ledger ledger reconciliation, and payment network clearing (NIBSS / Interswitch / Visa).",
    securityControls: ["FIPS 140-2 Level 3 HSM", "ISO 20022 Compliance", "PCI-DSS v4.0 Zone Isolation", "Zero-Trust Mutual Auth"],
    x: 680,
    y: 330,
    width: 220,
    height: 120
  }
];

export const DFD_FLOWS: DfdFlow[] = [
  {
    id: "F1",
    from: "N-KEYSTORE",
    to: "N-CLIENT",
    label: "Biometric Signed Token & Signature",
    protocol: "IPC (Binder / Secure Channel)",
    payloadType: "ECDSA Signature (secp256r1)",
    isEncrypted: true,
    crossesBoundary: false,
    threats: ["THR-001"]
  },
  {
    id: "F2",
    from: "N-CLIENT",
    to: "N-TRANSIT",
    label: "Signed Payment Request (Amount, Nonce, Dest)",
    protocol: "HTTPS / TLS 1.3",
    payloadType: "JSON + HMAC-SHA256",
    isEncrypted: true,
    crossesBoundary: true,
    threats: ["THR-002", "THR-003"]
  },
  {
    id: "F3",
    from: "N-TRANSIT",
    to: "N-GATEWAY",
    label: "Decrypted & Sanitized Ingress",
    protocol: "TLS 1.3 / SPKI Pinned",
    payloadType: "JSON Verified Payload",
    isEncrypted: true,
    crossesBoundary: true,
    threats: ["THR-003", "THR-006"]
  },
  {
    id: "F4",
    from: "N-GATEWAY",
    to: "N-CORE",
    label: "Tokenized ISO 20022 Wire Message",
    protocol: "mTLS / Private VPN Channel",
    payloadType: "ISO 20022 pacs.008 Credit Transfer",
    isEncrypted: true,
    crossesBoundary: true,
    threats: ["THR-003"]
  }
];

export const ATTACK_SCENARIOS: AttackScenario[] = [
  {
    id: "SCENARIO-FRIDA",
    name: "Frida Runtime Hooking & Root Detection Bypass",
    target: "Android Client Runtime Memory",
    strideCategory: "Tampering",
    owaspRef: "M7: Insufficient Binary Protections",
    description: "Attacker launches the payment app in an emulated rooted environment, attaches Frida, and hooks Java methods to modify transaction amounts dynamically in registers.",
    exploitTechnique: "Script `Java.use('com.bank.pay.TransferService').executePayment.implementation = function(amt) { return this.executePayment(100); }` alters parameters before network dispatch.",
    attackPayloadPreview: `[Frida Hook] Intercepted: executeTransfer(recipient='0123456789', amount=5000000)\n[Frida Patch] Injected: executeTransfer(recipient='0987654321_ATTACKER', amount=5000000)\n[Bypass] Overriding checkRoot() => return false;`,
    remediationMechanism: "Hardware-backed KeyStore with BiometricPrompt.CryptoObject. The transaction payload is signed in silicon; modifying memory invalidates the cryptographic signature at the server.",
    difficulty: "Advanced"
  },
  {
    id: "SCENARIO-MITM",
    name: "Man-in-the-Middle (MitM) In-Flight Parameter Alteration",
    target: "Network Transit (Wi-Fi / Proxy)",
    strideCategory: "Tampering",
    owaspRef: "M5: Insecure Communication",
    description: "Attacker forces network traffic through a proxy (Burp Suite) and alters HTTP POST parameters (changing beneficiary account number or increasing debit amount).",
    exploitTechnique: "HTTP Intercept in proxy modifies JSON body `{\"amount\": 500}` to `{\"amount\": 5000000, \"recipient\": \"HACKER_WALLET\"}` before forwarding to the server.",
    attackPayloadPreview: `POST /api/v1/transfer HTTP/1.1\nHost: api.paymentgateway.com\n\nORIGINAL: {"amount": 500, "recipient": "0123456789"}\nMODIFIED: {"amount": 5000000, "recipient": "MALICIOUS_ATTACKER_0x892"}`,
    remediationMechanism: "Strict Certificate Pinning (SPKI) stops the proxy connection. End-to-end HMAC payload signing fails verification if any single byte is tampered.",
    difficulty: "Medium"
  },
  {
    id: "SCENARIO-REPLAY",
    name: "Transaction Capture & Replay Duplication",
    target: "API Gateway Ingress Endpoint",
    strideCategory: "Repudiation",
    owaspRef: "M3: Insecure Authentication/Authorization",
    description: "Attacker sniffs a valid payment payload from logs or network and re-broadcasts it 20 times within 1 minute, causing duplicate deductions from victim's account.",
    exploitTechnique: "cURL replay loop repeats valid request with identical authentication headers.",
    attackPayloadPreview: `for i in {1..20}; do\n  curl -X POST https://api.bank.com/transfer -d '{"amount":25000,"sig":"3f8a9e..."}'\ndone`,
    remediationMechanism: "Dynamic Cryptographic Nonces with 60-second Redis TTL cache and strict timestamp drift validation (<60 seconds).",
    difficulty: "Easy"
  },
  {
    id: "SCENARIO-CLIPBOARD",
    name: "Clipboard & Screen Capture Sniffing",
    target: "OS Clipboard & Task Switcher",
    strideCategory: "Information Disclosure",
    owaspRef: "M9: Insecure Data Storage",
    description: "Malicious background application reads Android system clipboard or captures task snapshots when the app is minimized to steal OTPs and virtual card credentials.",
    exploitTechnique: "Background accessibility service hooks `ClipboardManager.OnPrimaryClipChangedListener` to extract copied 6-digit OTP codes.",
    attackPayloadPreview: `[Malicious Background Service]\nEvent: ClipboardChanged\nCaptured Text: "Your 3MTT Transfer OTP is: 948201. Valid for 5 minutes."\nExfiltrating to: https://c2.darkweb-ops.xyz/leak`,
    remediationMechanism: "Disable clipboard auto-copy for sensitive inputs. Apply `FLAG_SECURE` to obscure app previews in Android recent apps switcher.",
    difficulty: "Easy"
  }
];

export const CAPSTONE_DEFENSE_QUESTIONS: DefenseQuestion[] = [
  {
    id: "Q1",
    category: "Cryptographic Transaction Integrity",
    question: "How does binding the transaction payload to a Hardware-backed KeyStore signature prevent both Frida memory tampering and Man-in-the-Middle alterations?",
    context: "3MTT Capstone Defense: Mobile Cryptography & Hardware Security Modules",
    keyEvaluationCriteria: [
      "Mention of Android KeyStore / Apple Secure Enclave hardware isolation",
      "Private key non-exportability from silicon",
      "BiometricPrompt.CryptoObject cryptographic release mechanism",
      "Payload hashing (HMAC-SHA256 or ECDSA) encompassing amount, recipient, timestamp, and nonce"
    ],
    modelAnswer: "In a hardened architecture, the private signing key is generated inside the hardware Secure Element (StrongBox or TEE) and marked with `setUserAuthenticationRequired(true)`. When the user authenticates via fingerprint or face biometric, the Android framework unlocks the `BiometricPrompt.CryptoObject` for a single cryptographic operation. The client creates a deterministic hash of the transaction parameters (Recipient + Amount + Timestamp + Nonce) and signs it inside the hardware chip. If an attacker uses Frida in RAM or Burp in transit to alter the amount from ₦5,000 to ₦500,000, the backend API Gateway re-computes the hash with the public key. Because the attacker lacks the private key stored inside the hardware silicon, the altered payload's signature fails mathematical verification, causing the transaction to be immediately rejected."
  },
  {
    id: "Q2",
    category: "DREAD Risk Quantification & Prioritization",
    question: "Walk the panel through how you calculated the DREAD score for Runtime Hooking (THR-001) versus SMS OTP Flooding (THR-006), and justify which remediation takes priority in your capstone.",
    context: "3MTT Capstone Defense: Risk Assessment Methodology (STRIDE & DREAD)",
    keyEvaluationCriteria: [
      "Breakdown of DREAD components: Damage, Reproducibility, Exploitability, Affected Users, Discoverability",
      "Calculation of Average Risk Score",
      "Comparative impact: Direct financial theft vs Service availability / financial cost",
      "Defense-in-depth prioritization"
    ],
    modelAnswer: "For Runtime In-Memory Hooking (THR-001), Damage is rated 9 (direct unauthorized account draining), Reproducibility is 9 (Frida scripts are reliable once weaponized), Exploitability is 7 (requires rooted device or patched APK), Affected Users is 8, and Discoverability is 8 (standard reverse engineering tools reveal targets), yielding a DREAD average of 8.2 (Critical Risk). For SMS OTP Flooding (THR-006), Damage is 7 (telecom SMS billing exhaustion and temporary lockout), Reproducibility is 9, Exploitability is 8, Affected Users is 8, and Discoverability is 9, yielding a score of 8.2 (High Risk). In our remediation priority matrix, THR-001 takes immediate tier-1 engineering priority because it violates core financial integrity and causes non-recoverable direct fraud, whereas THR-006 is mitigated at the network edge via Redis token-bucket rate limiters and App Attest tokens without modifying cryptographic protocols."
  },
  {
    id: "Q3",
    category: "Mobile Anti-Tamper & Zero-Trust Architecture",
    question: "Why is client-side root detection alone considered insufficient for financial payment applications, and how does your architecture implement defense-in-depth?",
    context: "3MTT Capstone Defense: Binary Protections & Zero-Trust Principles",
    keyEvaluationCriteria: [
      "Client-side code running in an untrusted, adversary-controlled environment",
      "Triviality of hooking boolean return checks (e.g. isRooted() -> false)",
      "Server-side validation and hardware attestation (Play Integrity / DeviceCheck)",
      "Stateless authorization tokens with cryptographic freshness"
    ],
    modelAnswer: "Client-side root detection relies on code running on hardware that the attacker physically controls. Any heuristic check—such as inspecting `/system/bin/su`, searching for Magisk packages, or reading build tags—can be hooked and neutralized by dynamic instrumentation tools like Frida or MagiskHide in a single line of script by forcing the method return to false. Therefore, root detection alone provides false security. Our capstone architecture enforces defense-in-depth: (1) Hardware-backed cryptographic keys that cannot be extracted even on fully rooted devices, (2) Google Play Integrity / Apple App Attest cryptographic tokens validated strictly server-side by the API Gateway with nonce verification, and (3) In-flight payload HMAC signing where memory tampering breaks mathematical verification regardless of root status."
  },
  {
    id: "Q4",
    category: "Regulatory Compliance & PCI-DSS v4.0",
    question: "How does your threat model address PCI-DSS v4.0 Requirement 3 (Protect Stored Account Data) and Nigeria Data Protection Regulation (NDPR) principles regarding in-memory cardholder handling?",
    context: "3MTT Capstone Defense: Compliance & Governance",
    keyEvaluationCriteria: [
      "PCI-DSS v4.0 Req 3.4 & 3.5 on PAN rendering and in-memory handling",
      "Avoiding immutable String objects in JVM memory",
      "Using CharArray / byte[] with immediate post-use zeroing",
      "FLAG_SECURE to prevent screen scraper leakage",
      "NDPR data minimization and confidentiality safeguards"
    ],
    modelAnswer: "Under PCI-DSS v4.0 Requirement 3 and NDPR Section 2.1, payment applications must prevent unauthorized exposure of Primary Account Numbers (PAN), Sensitive Authentication Data (SAD), and PIN blocks at rest and in memory. In standard Android implementations, using immutable `java.lang.String` objects causes sensitive card data to linger in garbage collection heaps indefinitely, vulnerable to memory dumping tools. In our remediated architecture: (1) All sensitive credentials use `CharArray` buffers that are explicitly overwritten with zeroes (`Arrays.fill(panChars, '0')`) immediately after tokenization, (2) `FLAG_SECURE` is applied to all payment activities to block screenshots, video capture, and OS task switcher caching, and (3) ProGuard/R8 rules strip all logging invocations in production builds to prevent accidental Logcat disclosures."
  }
];
