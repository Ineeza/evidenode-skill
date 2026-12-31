// Node 22+. No wallet or payment retries.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { isDeepStrictEqual } from "node:util";
import { verifyReport } from "./verify-report.mjs";
import { checkOffer } from "./quotes.mjs";
const origin = "https://www.evidenode.com";
const endpoint = "/v1/demand-radar";
const address = /^0x[0-9a-f]{40}$/i;
function requireMatch(ok) {
  if (!ok) throw Error("Insufficient evidence or policy mismatch");
}
export function reviewSample(report, signature, keys, expected) {
  const v = verifyReport(report, signature, keys, "demand-radar");
  const c = report.coverage;
  requireMatch(
    report.issuer === origin &&
      report.reportType === "base-demand-sample" &&
      report.rulesetVersion === "sample-1.0" &&
      report.chainId === 8453 &&
      report.asset === "USDC" &&
      report.decimals === 6 &&
      report.source === "x402scan" &&
      address.test(expected) &&
      report.recipient.toLowerCase() === expected.toLowerCase() &&
      c.method === "six-spaced-pages" &&
      c.indexedRows === 6000 &&
      c.activeUtcDates >= 2 &&
      c.indexCount >= 12000 &&
      c.pages.length === 6 &&
      c.pages.every((p, i) => p.page === Math.floor((c.indexCount / 6000) * i)),
  );
  return {
    receiptId: v.receiptId,
    recipient: report.recipient,
    observedAt: report.observedAt,
    coverage: c,
    amounts: report.priceBands.bands.map((b) => ({
      ...b,
      next:
        b.residual > 0
          ? "CHECK_USE_CASE"
          : "NO_REPEAT_BEYOND_ONE_TOP_SENDER_IN_SAMPLE",
    })),
    limits: report.limitations,
  };
}
async function request(path, init = {}) {
  const r = await fetch(origin + path, {
    ...init,
    signal: AbortSignal.timeout(15000),
    redirect: "error",
  });
  requireMatch(r.status === (init.method === "POST" ? 402 : 200));
  return r;
}
async function main([mode, recipient, file, sig, keys]) {
  if (mode === "review") {
    const read = (p) => readFileSync(p, "utf8");
    return reviewSample(
      JSON.parse(read(file)),
      read(sig).trim(),
      JSON.parse(read(keys)),
      recipient,
    );
  }
  requireMatch(["leaders", "quote", "qa"].includes(mode));
  const listing = await (await request(endpoint + "/leaders")).json();
  if (mode === "leaders") return listing;
  requireMatch(
    address.test(recipient) &&
      listing.candidates.some((r) => r.recipient === recipient.toLowerCase()),
  );
  const body = { recipient: recipient.toLowerCase(), sampleBusy: true };
  const manifest = await (await request("/.well-known/evidenode.json")).json();
  requireMatch(
    manifest.demandRadar.busySample.reportType === "base-demand-sample",
  );
  const response = await request(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Evidenode-Source": mode === "qa" ? "release-check" : "busy-sample",
    },
    body: JSON.stringify(body),
  });
  const q = await response.json();
  requireMatch(
    isDeepStrictEqual(
      q,
      JSON.parse(
        Buffer.from(
          response.headers.get("payment-required"),
          "base64",
        ).toString("utf8"),
      ),
    ),
  );
  return {
    ...checkOffer("radar", q, manifest),
    body,
    next: "A quote does not guarantee sample availability. Require separate authorization. Never retry an uncertain payment.",
  };
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url)
  main(process.argv.slice(2))
    .then((r) => console.log(JSON.stringify(r, null, 2)))
    .catch(() => {
      console.error(
        "Stopped. Check the recipient, coverage and trusted source. Usage: busy.mjs leaders | quote ADDRESS | review ADDRESS REPORT SIGNATURE JWKS",
      );
      process.exitCode = 1;
    });
