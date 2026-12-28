// Node 22. Offline example. The caller retains the original signed file.
// A receipt writer records a reference before signing its own receipt.
// No wallet, key lookup, evidence verification or verdict change.
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

export function withEvidenceReference(unsignedReceipt, reference) {
  if (
    !unsignedReceipt ||
    typeof unsignedReceipt !== "object" ||
    Array.isArray(unsignedReceipt) ||
    ["signature", "proof", "evidence"].some((k) => k in unsignedReceipt)
  )
    throw Error("Start with an unsigned receipt without evidence");
  const { issuer, receiptId } = reference ?? {};
  if (
    issuer !== "https://www.evidenode.com" ||
    typeof receiptId !== "string" ||
    !/^ev_[a-f0-9]{64}$/.test(receiptId)
  )
    throw Error("Expected an Evidenode origin and content ID");
  return {
    ...unsignedReceipt,
    evidence: {
      issuer,
      receiptId,
      source: "caller_supplied",
      verifiedByRecipient: false,
    },
  };
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  try {
    if (process.argv.length !== 3) throw Error();
    const file = JSON.parse(await readFile(process.argv[2], "utf8"));
    if (
      file.format !== "evidenode-signed/1" ||
      !["sample", "report"].includes(file.kind)
    )
      throw Error();
    const example = withEvidenceReference(
      { example: true, decision: "HOLD" },
      file.report,
    );
    console.log(JSON.stringify(example, null, 2));
  } catch {
    console.error(
      "Expected a current signed Token Evidence bundle. Usage: node receipt-reference.mjs usdc.json",
    );
    process.exitCode = 1;
  }
}
