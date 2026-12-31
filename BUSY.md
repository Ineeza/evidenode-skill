# Demand Radar for high-activity x402 payees

[Open a real example](https://www.evidenode.com/market#busy) · Base USDC · 0.10 USDC per signed sample. Free ranking, quote and offline review. Use this when a high transaction count makes you consider building a similar service.

## Choose a candidate before spending

From the Skill directory with Node 22+:

```sh
node scripts/busy.mjs leaders
# Use one address from the latest list, after checking the intended public recipient.
node scripts/busy.mjs quote "$RECIPIENT"
```

GET https://www.evidenode.com/v1/demand-radar/leaders returns public payees with at least 12,000 indexed Base transfers in the first 100 by seven-day count on x402scan. Ranking is cached for up to five minutes. It can change. If a candidate disappears or the source fails, stop. The unsigned 402 alone does not check eligibility. The quote command sends a workflow label for aggregate measurement.

## Buy once, only with approval

For a research decision that still needs new evidence, pass this exact input to your x402 buyer with an independently checked public address. Never include a private key, transaction history or credentials in the JSON.

```http
POST https://www.evidenode.com/v1/demand-radar
Content-Type: application/json
X-Evidenode-Source: busy-sample

{"recipient":"0x589a2314a2e05f45e40c4823da3ba58d421db3d8","sampleBusy":true}
```

The example was eligible on 2026-12-31. Recheck before use. Verify the 402 offer against trusted policy using scripts/quotes.mjs. Require Base mainnet, exact, native USDC, the approved Evidenode seller, 100000 atomic units and 120 seconds. Check approval for this specific request before signing. Keep sampleBusy true on the paid request. Optionally add compareCatalog true to send the same public payee to CDP for counts of current listing rows per price. An incomplete requested catalog prevents fulfillment.

Check HTTP 200, successful PAYMENT-RESPONSE, expected settlement network and transaction separately from the evidence signature. Save the original JSON as report.json and X-Evidenode-Signature as signature.txt. A stored report is public via Content-Location for 30 days. Storage can fail even when payment succeeds. Never reauthorize automatically on missing results, errors or uncertain settlement. Reconcile first.

## Review offline

Obtain the trusted keys independently. Use the updated verifier from this Skill.

```sh
curl -fsS https://www.evidenode.com/.well-known/jwks.json -o trusted-jwks.json
node scripts/busy.mjs review "$RECIPIENT" report.json signature.txt trusted-jwks.json
```

Require reportType base-demand-sample, rulesetVersion sample-1.0, signature kind demand-radar. Stop on any mismatch. The ordinary request without sampleBusy still requires a complete index scan of at most 6,000 rows. Never feed samples into complete-window comparisons.

Each sample uses six nonrandom 1,000-row pages, newest first. For k = 0 through 5 the zero-based page is floor((indexCount / 6000) × k). The ranking and transfer pages are separate rolling reads. Inspect coverage.pages for actual boundaries. Missing activity, index lag and activity bursts can bias the sample. Inconsistent, duplicate, incomplete or timed-out slices stop analysis before settlement. Fewer than two observed UTC dates of qualifying activity also stops analysis.

For the ten most frequent positive USDC amounts excluding self transfers, returning and threeDates count senders seen on at least two or three UTC dates. residual removes one most frequent sender, preferring a returning sender on a tie. residualTransfers counts rows left at that amount. CHECK_USE_CASE means at least one multi-date sender remained. Look for an independent use case before investing. Zero in a sample leaves the rest unknown. Catalog matches cannot establish which route was used. Never infer customers, delivered products, weekly totals, retention rates or profit. Compare later, non-overlapping samples only when they would change a decision.
