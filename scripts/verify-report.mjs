// Node 22+. Offline verification. Supply a JWKS obtained from your trusted
// Evidenode origin, never a key embedded in a third party's message.
import { createPublicKey, verify, createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

function canonical(v) {
  if (Array.isArray(v)) return "[" + v.map(canonical).join(",") + "]";
  if (!v || typeof v !== "object") return JSON.stringify(v);
  return (
    "{" +
    Object.keys(v)
      .sort()
      .map((k) => JSON.stringify(k) + ":" + canonical(v[k]))
      .join(",") +
    "}"
  );
}
export function verifyReport(
  report,
  signature,
  jwks,
  kind,
  expectedIssuer = "https://www.evidenode.com",
) {
  if (report?.issuer !== undefined && report.issuer !== expectedIssuer)
    throw Error("Unexpected issuer");
  if (
    ![
      "sample",
      "report",
      "protocol-change",
      "demand-radar",
      "api-trust",
      "api-trust-sample",
      "trust-day",
      "trust-historical",
      "signal-sample",
      "signal-change",
      "signal-history",
    ].includes(kind) ||
    typeof signature !== "string" ||
    !/^[a-zA-Z0-9_-]+\.\.[a-zA-Z0-9_-]{86}$/.test(signature)
  )
    throw Error("Missing or malformed detached signature");
  const [head, , sig] = signature.split(".");
  const hdr = JSON.parse(Buffer.from(head, "base64url").toString("utf8"));
  if (
    (kind === "trust-historical") !== (report?.reportType === "trust-historical") ||
    (kind === "trust-day") !== (report?.reportType === "trust-day") ||
    (kind === "signal-history") !== (report?.reportType === "ai-price-history") ||
    (kind === "signal-sample" || kind === "signal-change") !== (report?.reportType === "ai-price-change") ||
    (kind === "api-trust" || kind === "api-trust-sample") !==
      (report?.reportType === "api-trust") ||
    (kind === "demand-radar") !==
      (["base-demand-radar", "base-demand-sample"].includes(report?.reportType)) ||
    (kind === "protocol-change") !==
      (report?.reportType === "defi-protocol-change-evidence") ||
    hdr.typ !== "evidenode-" + kind + "+jws" ||
    hdr.alg !== "EdDSA" ||
    typeof hdr.kid !== "string" ||
    Object.keys(hdr).length !== 3
  )
    throw Error("Wrong report type or algorithm");
  const k = jwks.keys.find(
    (k) =>
      k.kid === hdr.kid &&
      k.kty === "OKP" &&
      k.crv === "Ed25519" &&
      k.alg === "EdDSA" &&
      k.use === "sig",
  );
  if (!k) throw Error("Unknown signer");
  const key = createPublicKey({ key: k, format: "jwk" });
  const payload = Buffer.from(canonical(report)).toString("base64url");
  const bytes = Buffer.from(sig, "base64url");
  if (
    bytes.toString("base64url") !== sig ||
    !verify(null, Buffer.from(head + "." + payload), key, bytes)
  )
    throw Error("Invalid signature");
  const { observedAt, receiptId, ...rest } = report;
  if (
    !observedAt ||
    receiptId !==
      "ev_" + createHash("sha256").update(canonical(rest)).digest("hex")
  )
    throw Error("Invalid report ID");
  return { kind, receiptId, kid: k.kid, verified: true };
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  try {
    const [kind, report, signature, jwks] = process.argv.slice(2);
    if (!jwks)
      throw Error(
        "Usage: node verify-report.mjs sample|report|protocol-change|demand-radar|api-trust|api-trust-sample|trust-day|trust-historical|signal-sample|signal-change|signal-history report.json signature.txt trusted-jwks.json",
      );
    const read = (p) => readFileSync(p, "utf8");
    console.log(
      JSON.stringify(
        verifyReport(
          JSON.parse(read(report)),
          read(signature).trim(),
          JSON.parse(read(jwks)),
          kind,
        ),
      ),
    );
  } catch {
    console.error(
      "Verification failed. Expected: sample|report|protocol-change|demand-radar|api-trust|api-trust-sample|trust-day|trust-historical|signal-sample|signal-change|signal-history report.json signature.txt trusted-jwks.json",
    );
    process.exitCode = 1;
  }
}
