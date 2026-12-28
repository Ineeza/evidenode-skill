// Node 22. Read-only. No wallet, signer, payment retry or third-party packages.
import { pathToFileURL } from "node:url";
import { isDeepStrictEqual } from "node:util";
import { verifyReport } from "./verify-report.mjs";
import { verifyQuote } from "./check.mjs";

const origin = "https://www.evidenode.com";
const address = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";
const legacyBaseline =
  "ev_420fe305df44e0fb34b883f3f193fd0b568ba51f34978b072610b8e5ad692f96";
const currentBaseline =
  "ev_6ce13e4faa64f23d88ede118e244fa05eea4211e8b842284eb6dc72a5fad2862";
const fields = [
  "owner",
  "eip1967_implementation",
  "eip1967_beacon",
  "eip1967_admin",
  "zeppelinos_implementation",
  "zeppelinos_admin",
  "proxy_implementation_call",
  "proxy_admin_call",
];
const word = /^0x[0-9a-f]{64}$/i;

function requireValue(ok, message) {
  if (!ok) throw Error(message);
}

function snapshot(bundle, keys, kind, expected) {
  const { report: r, signature } = bundle;
  requireValue(
    bundle.format === "evidenode-signed/1" && bundle.kind === kind,
    "Wrong bundle type",
  );
  const { kid } = verifyReport(r, signature, keys, kind);
  requireValue(
    r.receiptId === expected &&
      r.chain.chainId === 8453 &&
      r.subject.address.toLowerCase() === address.toLowerCase() &&
      r.assessment.rulesetVersion === "1.1" &&
      r.schemaVersion === "1.0" &&
      /^[1-9][0-9]{0,15}$/.test(r.blockNumber) &&
      word.test(r.blockHash) &&
      Number.isFinite(Date.parse(r.observedAt)),
    "Unexpected USDC observation",
  );

  const byId = new Map(r.findings.map((f) => [f.id, f]));
  requireValue(
    byId.size === r.findings.length &&
      r.findings.every(
        (f) =>
          f.evidence.length > 0 &&
          f.evidence.every((e) => e.blockNumber === r.blockNumber),
      ),
    "Ambiguous or mixed-block evidence",
  );
  const rpc = byId.get("rpc_consensus")?.evidence[0]?.value;
  requireValue(
    rpc?.status === "matched" &&
      rpc.differences?.length === 0 &&
      rpc.missing?.length === 0 &&
      rpc.primaryBlockHash === r.blockHash &&
      rpc.secondaryBlockHash === r.blockHash &&
      rpc.secondaryFinalBlockHash === r.blockHash,
    "RPC evidence is disputed or incomplete",
  );
  const controls = {};
  for (const id of fields) {
    const f = byId.get(id);
    const raw = f?.evidence[0]?.value?.raw;
    requireValue(
      f?.evidence.length === 1 &&
        ["pass", "not_detected", "warning"].includes(f.status) &&
        typeof raw === "string" &&
        word.test(raw) &&
        /^0x0{24}/i.test(raw) &&
        rpc.checks.some((c) => c.startsWith(id + ".")),
      "Missing or unreadable control",
    );
    controls[id] = "0x" + raw.slice(-40).toLowerCase();
  }
  return {
    kind,
    kid,
    receiptId: r.receiptId,
    issuer: r.issuer ?? null,
    blockTimestamp: r.blockTimestamp ?? null,
    block: r.blockNumber,
    blockHash: r.blockHash,
    observedAt: r.observedAt,
    assessment: r.assessment.status,
    controls,
  };
}

async function get(path) {
  const res = await fetch(origin + path, {
    redirect: "error",
    credentials: "omit",
    signal: AbortSignal.timeout(12000),
  });
  requireValue(res.status === 200, "Signed evidence or keys unavailable");
  return res.json();
}

export async function usdcWatch(arg) {
  const quote = arg === "--quote";
  if (arg !== undefined && !quote)
    requireValue(
      /^ev_[a-f0-9]{64}$/.test(arg) &&
        arg !== currentBaseline &&
        arg !== legacyBaseline,
      "Expected a purchased USDC receipt ID",
    );
  const [sample, keys] = await Promise.all([
    get("/v1/bundles/usdc"),
    get("/.well-known/jwks.json"),
  ]);
  const previous = snapshot(
    sample,
    keys,
    "sample",
    sample.report?.issuer === undefined ? legacyBaseline : currentBaseline,
  );
  const output = {
    format: "evidenode-usdc-controls/1",
    address,
    previous,
    executionAuthorized: false,
    requiresReview: true,
    paidByThisRun: false,
  };
  if (arg === undefined || quote) {
    const preview = {
      ...output,
      status: "historical_only",
      comparison: null,
      next: "Reuse a later signed Base USDC receipt, or request permission for one 0.02 USDC observation. Stop on wallet warnings.",
      guide: origin + "/agents",
      checkout: origin + "/base/usdc#analyze",
    };
    if (quote) {
      // Only explicit --quote opts into aggregate Watch attribution.
      const res = await fetch(origin + "/v1/token-evidence", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Evidenode-Source": "watch-pilot",
        },
        body: JSON.stringify({ address }),
        credentials: "omit",
        redirect: "error",
        signal: AbortSignal.timeout(12000),
      });
      requireValue(res.status === 402, "Unexpected quote response");
      const challenge = JSON.parse(
        Buffer.from(res.headers.get("payment-required"), "base64").toString(
          "utf8",
        ),
      );
      const body = await res.json();
      requireValue(isDeepStrictEqual(challenge, body), "Quote copies differ");
      preview.unsignedQuote = verifyQuote(challenge);
    }
    return preview;
  }
  const later = snapshot(await get("/v1/bundles/" + arg), keys, "report", arg);
  requireValue(
    BigInt(later.block) > BigInt(previous.block) &&
      later.blockHash !== previous.blockHash &&
      Date.parse(later.observedAt) > Date.parse(previous.observedAt),
    "Expected a later observation",
  );
  const changes = fields
    .filter((id) => previous.controls[id] !== later.controls[id])
    .map((field) => ({
      field,
      before: previous.controls[field],
      after: later.controls[field],
    }));
  return {
    ...output,
    later,
    status: changes.length ? "controls_changed" : "no_control_change_observed",
    changes,
  };
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  try {
    requireValue(process.argv.length <= 3, "Unexpected arguments");
    const result = await usdcWatch(process.argv[2]);
    console.log(JSON.stringify(result, null, 2));
    if (result.later) process.exitCode = 2;
  } catch {
    console.error(
      "HOLD. Cannot verify the requested USDC evidence or quote. Check the original records. Do not retry a payment.",
    );
    process.exitCode = 1;
  }
}
