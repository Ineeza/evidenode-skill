// Local planning only. Inputs describe the operator's policy and observations.
// No network, wallet, trade authorization or automatic retry.
export function planObservation(signal, need) {
  const result = (action, reason, priceAtomic = "0") => ({
    action,
    reason,
    priceAtomic,
    asset: "USDC",
    authorized: false,
    holdForReview: signal !== "unchanged" || action === "HOLD",
  });
  if (
    !["unchanged", "changed"].includes(signal) ||
    !["local", "saved", "fresh"].includes(need)
  )
    return result(
      "HOLD",
      "Investigate the missing or conflicting input. Reconcile any uncertain payment first.",
    );
  if (need === "saved")
    return result(
      "VERIFY_SAVED",
      "Verify the original signed file against the receipt. A new read cannot replace a past observation.",
    );
  if (need === "fresh")
    return result(
      "REQUEST_APPROVAL",
      "Ask for approval for one new observation. Keep both signed originals and compare them for free.",
      "20000",
    );
  return signal === "changed"
    ? result(
        "HOLD",
        "Review the local change. Only request a signed observation if someone needs independent evidence.",
      )
    : result(
        "LOCAL_ONLY",
        "Your own monitor covers this check. Skip the purchase.",
      );
}

// Check only after signature and content ID verification with independently trusted keys.
export function matchesReference(kind, report, reference, expectedAddress) {
  return (
    kind === "report" &&
    report?.issuer === "https://www.evidenode.com" &&
    reference?.issuer === report.issuer &&
    /^ev_[a-f0-9]{64}$/.test(reference.receiptId) &&
    reference.receiptId === report.receiptId &&
    report.chain?.chainId === 8453 &&
    typeof expectedAddress === "string" &&
    /^0x[0-9a-f]{40}$/i.test(expectedAddress) &&
    report.subject?.address?.toLowerCase() === expectedAddress.toLowerCase()
  );
}
