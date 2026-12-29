// Node 22. Offline only. Use a locally trusted JWKS and an independently chosen subject.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { verifyReport } from "./verify-report.mjs";
import { matchesReference, planObservation } from "./evidence-plan.mjs";

function check(ok) {
  if (!ok) throw Error("Inconsistent or missing evidence");
}

function verified(file, keys, kind) {
  check(
    file.format === "evidenode-signed/1" &&
      file.kind === kind &&
      file.report?.issuer === "https://www.evidenode.com",
  );
  return verifyReport(file.report, file.signature, keys, kind);
}

export function reviewReference(file, keys, reference, address) {
  const { kid, receiptId } = verified(file, keys, "report");
  const r = file.report;
  check(matchesReference(file.kind, r, reference, address));
  return {
    result: "REFERENCE_MATCH",
    issuer: r.issuer,
    receiptId,
    kid,
    address: r.subject.address,
    blockNumber: r.blockNumber,
    blockTimestamp: r.blockTimestamp,
    observedAt: r.observedAt,
    scope:
      "Report content only. Check the enclosing receipt, payment and current state separately.",
  };
}

function residual(period) {
  for (const n of [
    period.volumeAtomic,
    period.largestPayerAtomic,
    period.excludingLargestAtomic,
  ])
    check(typeof n === "string" && /^\d+$/.test(n));
  const amount = BigInt(period.excludingLargestAtomic);
  check(
    amount + BigInt(period.largestPayerAtomic) === BigInt(period.volumeAtomic),
  );
  return amount;
}

// Research screen only. The largest sender can differ between periods.
export function screenRadar(file, keys, recipient) {
  const { receiptId } = verified(file, keys, "demand-radar");
  const r = file.report;
  check(
    r.chainId === 8453 &&
      r.asset === "USDC" &&
      r.decimals === 6 &&
      r.rulesetVersion === "1.0" &&
      r.source === "x402scan" &&
      typeof recipient === "string" &&
      /^0x[0-9a-f]{40}$/i.test(recipient) &&
      r.recipient.toLowerCase() === recipient.toLowerCase() &&
      Date.parse(r.windowEnd) - Date.parse(r.splitAt) === 86400000 &&
      Date.parse(r.splitAt) - Date.parse(r.windowStart) === 6 * 86400000 &&
      Number.isSafeInteger(r.returningAddresses) &&
      r.returningAddresses >= 0 &&
      r.returningAddresses <=
        Math.min(r.last24h.payingAddresses, r.previous6d.payingAddresses),
  );
  const recent = residual(r.last24h),
    prior = residual(r.previous6d);
  const result =
    prior === 0n
      ? "INCONCLUSIVE"
      : recent * 6n > prior && r.returningAddresses > 0
        ? "INVESTIGATE"
        : "DEPRIORITIZE";
  return {
    result,
    receiptId,
    recipient: r.recipient,
    windowStart: r.windowStart,
    splitAt: r.splitAt,
    windowEnd: r.windowEnd,
    last24hExcludingLargestAtomic: String(recent),
    previous6dExcludingLargestAtomic: String(prior),
    returningAddresses: r.returningAddresses,
    priceBands:
      r.priceBands?.bands.map((b) => ({
        ...b,
        next:
          b.catalogMatches == null
            ? "CATALOG_UNKNOWN"
            : b.catalogMatches > 1
              ? "SHARED_PRICE"
              : b.catalogMatches === 0
                ? "NO_LISTING"
                : b.residual >= 2
                  ? "CHECK_USE_CASE"
                  : "OBSERVE",
      })) ?? null,
    scope:
      "Historical research only. Returning addresses include top senders. Profit and customer identity are unknown.",
  };
}

// Compare two independently verified windows. No acquisition or network calls.
export function compareRadar(earlier, later, keys, recipient) {
  const before = screenRadar(earlier, keys, recipient);
  const after = screenRadar(later, keys, recipient);
  const gap = Date.parse(after.windowStart) - Date.parse(before.windowEnd);
  check(gap >= 0 && before.receiptId !== after.receiptId);
  const weekly = (file) => {
    const r = file.report;
    check(
      r.last7d &&
        BigInt(r.last7d.volumeAtomic) ===
          BigInt(r.previous6d.volumeAtomic) + BigInt(r.last24h.volumeAtomic),
    );
    return residual(r.last7d);
  };
  const old = weekly(earlier),
    current = weekly(later);
  const result =
    old === 0n
      ? "INCONCLUSIVE"
      : current > old && after.returningAddresses > 0
        ? "INVESTIGATE"
        : "DEPRIORITIZE";
  return {
    result,
    recipient,
    earlier: before.receiptId,
    later: after.receiptId,
    gapMs: gap,
    earlierResidualAtomic: String(old),
    laterResidualAtomic: String(current),
    changeAtomic: String(current - old),
    laterReturningAddresses: after.returningAddresses,
    commonBands:
      before.priceBands && after.priceBands
        ? after.priceBands.flatMap((b) => {
            const old = before.priceBands.find(
              (x) => x.amountAtomic === b.amountAtomic,
            );
            if (!old) return [];
            return [
              {
                amountAtomic: b.amountAtomic,
                earlierResidual: old.residual,
                laterResidual: b.residual,
                earlierMatches: old.catalogMatches,
                laterMatches: b.catalogMatches,
                investigate:
                  old.next === "CHECK_USE_CASE" && b.next === "CHECK_USE_CASE",
              },
            ];
          })
        : null,
    scope:
      "Each week excludes its own largest sender. Returning addresses refer to the later 24h versus its prior six days and may include the largest sender. No cross-week identity, product sales, profit or causation is established.",
  };
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  try {
    const [mode, ...args] = process.argv.slice(2);
    const read = (name) => {
      const text = readFileSync(name, "utf8");
      check(text.length <= 4194304);
      // Count member separators outside strings. JSON.parse drops duplicate keys.
      let count = 0;
      const parsed = JSON.parse(text, (_key, value) => {
        if (value && typeof value === "object" && !Array.isArray(value))
          count += Object.keys(value).length;
        return value;
      });
      let quoted = false;
      for (let i = 0; i < text.length; i++) {
        if (quoted && text[i] === "\\") i++;
        else if (text[i] === '"') quoted = !quoted;
        else if (!quoted && text[i] === ":") count--;
      }
      check(count === 0);
      return parsed;
    };
    let out;
    if (mode === "plan" && args.length === 2)
      out = planObservation(args[0], args[1]);
    else if (mode === "reference" && args.length === 4)
      out = reviewReference(
        read(args[0]),
        read(args[1]),
        read(args[2]),
        args[3],
      );
    else if (mode === "compare" && args.length === 4)
      out = compareRadar(read(args[0]), read(args[1]), read(args[2]), args[3]);
    else if (mode === "radar" && args.length === 3)
      out = screenRadar(read(args[0]), read(args[1]), args[2]);
    else throw Error();
    console.log(JSON.stringify(out, null, 2));
    if (out.action === "HOLD" || out.result === "INCONCLUSIVE")
      process.exitCode = 2;
  } catch {
    console.error(
      "HOLD. Check arguments, original files, trusted keys and expected subject. Do not retry a purchase.",
    );
    process.exitCode = 1;
  }
}
