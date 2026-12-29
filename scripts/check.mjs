import { verifyReport } from "./verify-report.mjs";
// Node 22+. No wallet, signer, third-party packages or automatic payment retries.
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";

const origin = "https://www.evidenode.com";
const endpoint = origin + "/v1/token-evidence";
const asset = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";
const seller = "0x2aD4C97B7ed901f1d8d04B918d3c6456683791dd";
const network = "eip155:8453";
function check(ok, message) {
  if (!ok) throw Error(message);
}
function canonical(value) {
  if (Array.isArray(value)) return "[" + value.map(canonical).join(",") + "]";
  if (!value || typeof value !== "object") return JSON.stringify(value);
  return (
    "{" +
    Object.keys(value)
      .sort()
      .map((key) => JSON.stringify(key) + ":" + canonical(value[key]))
      .join(",") +
    "}"
  );
}
export function verifyContent(report, expectedId) {
  const { receiptId, observedAt, ...content } = report;
  const hash = createHash("sha256").update(canonical(content)).digest("hex");
  check(
    receiptId === "ev_" + hash && (!expectedId || receiptId === expectedId),
    "Receipt hash mismatch",
  );
  check(
    content.schemaVersion === "1.0" &&
      content.chain?.chainId === 8453 &&
      /^0x[0-9a-f]{40}$/i.test(content.subject?.address) &&
      /^\d+$/.test(content.blockNumber) &&
      Number.isFinite(Date.parse(observedAt)) &&
      Array.isArray(content.findings) &&
      content.findings.length > 0 &&
      content.findings.every(
        (f) =>
          f.evidence?.length &&
          f.evidence.every((e) => e.blockNumber === content.blockNumber),
      ),
    "Invalid Base report",
  );
  return {
    receiptId,
    observedAt,
    block: content.blockNumber,
    blockHash: content.blockHash ?? null,
    blockTimestamp: content.blockTimestamp ?? null,
    issuer: content.issuer ?? null,
    rulesetVersion: content.assessment.rulesetVersion,
    symbol: content.subject.symbol,
    decimals: content.subject.decimals,
    control: content.control ?? null,
    address: content.subject.address,
    assessment: content.assessment.status,
    observations: content.findings.map((f) => ({
      id: f.id,
      status: f.status,
      methods: f.evidence.map((e) => e.method),
      ...(f.id === "owner"
        ? { owner: f.evidence[0].value?.decoded ?? null }
        : {}),
    })),
    rawReport: expectedId
      ? origin + "/v1/receipts/" + expectedId
      : origin + "/v1/sample",
  };
}
export function verifyQuote(q) {
  const r = q.accepts?.[0];
  check(
    q.x402Version === 2 &&
      q.resource?.url === endpoint &&
      q.accepts?.length === 1 &&
      r?.scheme === "exact" &&
      r.network === network &&
      r.asset?.toLowerCase() === asset.toLowerCase() &&
      r.payTo?.toLowerCase() === seller.toLowerCase() &&
      r.amount === "20000" &&
      r.extra?.name === "USD Coin" &&
      r.extra?.version === "2" &&
      r.maxTimeoutSeconds === 120,
    "Quote differs from fixed policy",
  );
  return { network, seller, asset, priceUSDC: "0.02", maxTimeoutSeconds: 120 };
}
async function request(url, init) {
  return fetch(url, {
    ...init,
    redirect: "error",
    signal: AbortSignal.timeout(20000),
  });
}
async function main(args) {
  const qa = args.length === 1 && args[0] === "--integration-test";
  const id = qa ? undefined : args[0];
  check(
    qa || !args.length || (args.length === 1 && /^ev_[a-f0-9]{64}$/.test(id)),
    "Usage: node scripts/check.mjs [receiptId | --integration-test]",
  );
  const kind = id ? "stored-receipt" : "historical-snapshot";
  const response = await request(
    origin + (id ? "/v1/receipts/" + id : "/v1/sample"),
  );
  check(
    response.status === 200 &&
      response.headers.get("x-evidenode-result") === kind,
    "Report unavailable or unexpected type. Do not repurchase.",
  );
  const raw = await response.json();
  const report = verifyContent(raw, id);
  const proof = response.headers.get("x-evidenode-signature");
  if (proof || report.rulesetVersion !== "1.0" || !id) {
    const keys = await request(origin + "/.well-known/jwks.json");
    check(keys.ok, "Public keys unavailable");
    const verified = verifyReport(
      raw,
      proof,
      await keys.json(),
      id ? "report" : "sample",
    );
    report.issuer = { verified: verified.verified, kid: verified.kid };
  } else report.issuer = { verified: false, reason: "legacy_unsigned_receipt" };
  if (id) return { kind, report };
  check(
    report.address.toLowerCase() === asset.toLowerCase(),
    "Unexpected sample token",
  );
  const manifest = await (
    await request(origin + "/.well-known/evidenode.json")
  ).json();
  const p = manifest.payment;
  check(
    manifest.endpoint?.url === endpoint &&
      manifest.endpoint.method === "POST" &&
      p?.enabled === true &&
      p.protocol === "x402" &&
      p.version === 2 &&
      p.network === network &&
      p.payTo?.toLowerCase() === seller.toLowerCase() &&
      p.assetAddress?.toLowerCase() === asset.toLowerCase() &&
      p.atomicAmount === "20000" &&
      p.testnet === false,
    "Unexpected seller manifest",
  );
  const challenge = await request(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Evidenode-Source": qa ? "release-check" : "skill-check",
    },
    body: JSON.stringify({ address: asset }),
  });
  check(
    challenge.status === 402 && challenge.headers.has("payment-required"),
    "Missing 402 challenge",
  );
  const header = JSON.parse(
    Buffer.from(challenge.headers.get("payment-required"), "base64").toString(),
  );
  check(
    canonical(await challenge.json()) === canonical(header),
    "402 JSON and header disagree",
  );
  const quote = verifyQuote(header);
  return { kind, report, unsignedQuote: quote, signed: false, paid: false };
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  main(process.argv.slice(2))
    .then((result) => console.log(JSON.stringify(result, null, 2)))
    .catch((error) => {
      console.error(error.message);
      process.exitCode = 1;
    });
}
