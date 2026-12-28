// Node 22. Free comparisons only. Never supply wallet credentials or a payment header.
import { pathToFileURL } from "node:url";
export async function watch({ address, previousReceiptId, receiptId }) {
  const valid = (id) => typeof id === "string" && /^ev_[0-9a-f]{64}$/.test(id);
  if (
    typeof address !== "string" ||
    !/^0x[0-9a-f]{40}$/i.test(address) ||
    !valid(previousReceiptId) ||
    !valid(receiptId) ||
    receiptId === previousReceiptId
  )
    throw Error("Expected token address and two distinct receipt IDs");
  const res = await fetch("https://www.evidenode.com/v1/token-changes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ address, previousReceiptId, receiptId }),
    credentials: "omit",
    redirect: "error",
    signal: AbortSignal.timeout(12000),
  });
  if (res.status !== 200)
    throw Error(
      "Watch HTTP " +
        res.status +
        ". Stop and check saved evidence. Do not repurchase.",
    );
  const d = await res.json();
  if (
    d.format !== "evidenode-watch/1" ||
    d.previousReceiptId !== previousReceiptId ||
    d.receiptId !== receiptId ||
    d.address?.toLowerCase() !== address.toLowerCase() ||
    !Array.isArray(d.changes) ||
    !Array.isArray(d.reasons) ||
    typeof d.requiresReview !== "boolean" ||
    !["changed", "unchanged", "inconclusive"].includes(d.status) ||
    d.changed !==
      (d.status === "inconclusive" ? null : d.status === "changed") ||
    (!d.requiresReview &&
      (d.changed !== false ||
        d.changes.length ||
        d.reasons.length ||
        [d.previous, d.current].some(
          (s) => s.rpc !== "matched" || s.assessment !== "low_risk_signals",
        )))
  )
    throw Error("Unexpected Watch result");
  return d;
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  try {
    const [address, previousReceiptId, receiptId] = process.argv.slice(2);
    const result = await watch({ address, previousReceiptId, receiptId });
    console.log(JSON.stringify(result));
    if (result.requiresReview) process.exitCode = 2;
  } catch (e) {
    console.error("STOP:", e.message);
    process.exitCode = 1;
  }
}
