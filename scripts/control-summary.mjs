const address = /^0x[0-9a-f]{40}$/i;
// Use only after verifyBundle / verifyReport has authenticated the full source.
export function summarizeControls(
  r,
  expected,
  kind,
  issuer = "https://www.evidenode.com",
) {
  if (
    r.issuer !== issuer ||
    !["sample", "report"].includes(kind) ||
    r.chain?.chainId !== 8453 ||
    r.subject?.type !== "erc20_contract" ||
    !address.test(expected) ||
    r.subject.address.toLowerCase() !== expected.toLowerCase() ||
    !r.blockTimestamp ||
    !Number.isFinite(Date.parse(r.blockTimestamp)) ||
    !/^0x[0-9a-f]{64}$/.test(r.blockHash) ||
    !/^\d+$/.test(r.blockNumber) ||
    !r.control
  )
    throw Error("Check scope or missing evidence");
  const { owner, implementations, admins } = r.control;
  if (
    ![...implementations, ...admins, ...(owner === null ? [] : [owner])].every(
      (v) => address.test(v),
    )
  )
    throw Error("Unsupported address");
  const uncertain = r.findings
    .filter((f) => f.status === "unknown" || f.status === "fail")
    .map((f) => f.id);
  const consensus =
    r.findings.find((f) => f.id === "rpc_consensus")?.evidence?.[0]?.value
      ?.status ?? "unknown";
  const line =
    consensus === "disputed"
      ? "RPC providers disagree. Pause for review."
      : uncertain.length || r.assessment.status === "insufficient_data"
        ? "Some checks are inconclusive."
        : admins.length && implementations.length
          ? "Proxy admin and implementation detected."
          : implementations.length
            ? "An implementation address was observed."
            : admins.length
              ? "An admin address was observed."
              : "Control checks need review.";
  return {
    kind,
    issuer: r.issuer,
    receiptId: r.receiptId,
    chainId: 8453,
    address: r.subject.address,
    block: r.blockNumber,
    blockHash: r.blockHash,
    blockTime: r.blockTimestamp,
    status: r.assessment.status,
    line,
    owner,
    admins,
    implementations,
    uncertain,
    consensus,
    signedSummary: false,
    verifiedSourceSignature: true,
    next:
      consensus === "disputed"
        ? "Do not rely on these readings until the discrepancy is resolved."
        : "Compare the observed addresses with your approved record. Review any mismatch or missing value before proceeding.",
    limits:
      "One historical block. The observations cannot establish effective control, token safety or permission to trade.",
  };
}
