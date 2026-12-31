# Evidenode for agents

[Investigate high-activity x402 payees](https://www.evidenode.com/market#busy) · Find candidates free. Request six sampled pages for 0.10 USDC via Demand Radar with `sampleBusy: true`. Inspect multi-date senders beyond the largest source. [Agent instructions](BUSY.md).

[Base token control card](https://www.evidenode.com/token-card) · See the proxy admin, implementation and owner call at one block. Export a saved signed Token Evidence bundle free. A new observation costs 0.02 USDC. [Offline instructions](TOKEN-CARD.md).

What did a trading agent observe before a swap? Keep the Base block number, contract observations and raw RPC evidence alongside the agent's decision. A report covers ERC-20 metadata, bytecode, owner() and common proxy patterns. It cannot certify a token or simulate a trade.

Check the signed issuer against your trusted origin and use blockTimestamp for state freshness. The USDC example is from 9 October 2026 at 19:21:41 UTC and was observed on 26 December. Older files remain verifiable without adding either field. Update the Watch helper to recognize both signed baseline IDs.

## Add a caller-supplied reference to a receipt

Save the [current sample](https://www.evidenode.com/v1/bundles/usdc) as usdc.json and run `node scripts/receipt-reference.mjs usdc.json` offline. See the [integration example](https://www.evidenode.com/agents#receipt-reference). The caller retains the original signed file. Before signing its own receipt, the recipient adds the reference and labels it unverified. It cannot change a decision. Verify the archived report separately when reviewing the decision.

## [Choose a report](https://www.evidenode.com/products)

| Decision | Base endpoint (POST) | USDC |
| --- | --- | --- |
| Inspect one token | `/v1/token-evidence` | 0.02 |
| Compare control and code at two blocks | `/v1/defi/protocol-change-evidence` | 0.05 |
| Measure USDC activity and concentration at a payee | `/v1/demand-radar` | 0.10 |
| Compare observed x402 prices, recipients and challenge history | `/v1/trust/report` | 0.01 |
| Replay a prior x402 quote or HTTP error at a UTC cutoff | `/v1/trust/historical` | 0.05 |

[Free API coverage](https://www.evidenode.com/trust) · [Signed historical example](https://www.evidenode.com/v1/trust/sample) · [TypeScript, Python and curl tutorial](https://github.com/Ineeza/evidenode-skill/blob/main/TRUST.md)

Demand Radar also includes seven rolling daily buckets, weekly concentration and payment size percentiles. Index coverage is limited. Sender addresses cannot establish the number of people or agents.

Run `node scripts/quotes.mjs` with Node 22 to check the Historical, Trust, Preflight and Radar quotes without signing. See [payment checks](SKILL.md) and [input and result schemas](https://www.evidenode.com/openapi.json). Watch, Base USDC Watch, HOLD and Replay are free with existing evidence. Only new observations and reports are charged.

## Did Base USDC change since block 52,392,177?

Start with a [free signed snapshot](https://www.evidenode.com/v1/bundles/usdc). One later Base USDC report is enough to compare the owner, proxy admin and implementation across eight calls and slots. Reuse an existing receipt for free. A new observation costs **0.02 USDC**. No subscription or automatic purchase.

```sh
git clone https://github.com/Ineeza/evidenode-skill.git
cd evidenode-skill
node scripts/usdc-watch.mjs
```

1. Review the historical controls. This preview uses two free GET requests and no wallet.
2. Already have a later receipt? Skip checkout. Otherwise, if a new observation matters to your decision, [check Base USDC](https://www.evidenode.com/base/usdc#analyze) or use the [x402 agent guide](https://www.evidenode.com/agents). Require explicit approval and stop on wallet warnings. Save the signed JSON and settlement result.
3. Use the purchased **receipt ID** beginning with `ev_` within its 30-day storage window. Do not pass a transaction hash or a private key.

```sh
node scripts/usdc-watch.mjs "$RECEIPT_ID"
```

The script compares the two verified records locally and prints each changed field with its old and new addresses. Exit 0 is a historical preview only. Exit 2 is a completed comparison requiring human review, including when no control change was observed. Exit 1 means stop and investigate. Never automatically repurchase. Changes reversed between blocks may be missed. The result cannot authorize a trade.

Optional `node scripts/usdc-watch.mjs --quote` adds one unsigned price check tagged `watch-pilot` for aggregate counts. No signature or payment is made. [Tell us which field changed your decision](mailto:t+evidenode@ineeza.com?subject=Base%20USDC%20Watch%20feedback) without private logs or wallet details.

## Replay a real USDC upgrade for free

[Open the historical decision replay](https://www.evidenode.com/watch/usdc). USDC's implementation and administrator both changed between Base blocks 7,894,749 and 7,894,750. Reproduce the HOLD decision with Node 22. No wallet or package installation is needed.

```sh
git clone https://github.com/Ineeza/evidenode-skill.git
cd evidenode-skill
node scripts/hold.mjs
```

The script downloads [one historical record](https://www.evidenode.com/v1/demos/usdc-upgrade), pins its SHA-256 ID and checks the local observer's Ed25519 signature. It compares two RPCs, the calls and storage slots, and the upgrade event. Pass a saved JSON path to replay offline. Exit 0 verifies the replay. HOLD requires human review. This example carries no live issuer credentials or spending authority.

## Try it without a wallet

[View the historical USDC example](https://www.evidenode.com/v1/sample) or clone this repository and run the read-only check with Node.js 22. No dependencies or credentials are required.

```sh
git clone https://github.com/Ineeza/evidenode-skill.git
cd evidenode-skill
node scripts/check.mjs
```

The check verifies the signed sample with the issuer's public keys, compares the 402 JSON with the header and checks the expected seller, asset and amount. Ruleset 1.1 reports include the block hash and separate owner, implementation and admin observations. A proxy finding of `not_detected` covers one test only. Keep the report JSON and the X-Evidenode-Signature header together. It cannot sign or send a payment. Pass a purchased receipt ID as the only argument to verify its content instead.

The unsigned check sends only a fixed source label (`skill-check`) alongside the public example request for aggregate reporting. Evidenode operators can use `node scripts/check.mjs --integration-test` to mark their checks as internal QA (`release-check`). Neither label identifies a caller or establishes demand.

## Install

In Bankr, ask your agent to install the skill from https://github.com/Ineeza/evidenode-skill. In other compatible clients, place this folder under the name `evidenode` in the client's skills directory. Review [SKILL.md](./SKILL.md) first.

Try asking, “Use Evidenode's free USDC sample. Show the observation block, owner finding and what remains unknown. Spend nothing.”

## Try Watch over two days

1. Choose one Base token and a decision that depends on its proxy or ownership. Reuse an existing signed baseline if available.
2. On the next day, obtain a separately approved fresh observation at a later block. Starting with no reports costs 0.04 USDC for two successful requests. With one usable baseline, the new report costs 0.02 USDC.
3. Save both signed reports and settlement results. Use the same token address and stored receipt IDs in chronological order within 30 days.

```sh
node scripts/watch.mjs "$TOKEN" "$EARLIER_ID" "$LATER_ID"
```

This comparison is free. Exit 2 requires review. On exit 1 stop and reconcile. Exit 0 never authorizes a trade. Changes reversed between observations can be missed. No auto-renewal. Optionally add `X-Evidenode-Source: watch-pilot` on quote and paid requests for aggregate pilot counts. [Tell us what affected your decision](mailto:t+evidenode@ineeza.com?subject=Evidenode%20Watch%20pilot) without sending keys, wallet IDs or private logs.

## Going live with Token Evidence

A current report costs **0.02 USDC on Base Mainnet** through x402. Use a compatible payment client with explicit approval. A stored report is public and retrievable for 30 days from the last purchase. Save your copy. If the wallet raises a warning, stop and investigate. If delivery is uncertain after signing, reconcile the payment before taking any further action.

[Agent guide](https://www.evidenode.com/agents) · [API](https://www.evidenode.com/openapi.json) · [Response schema](https://www.evidenode.com/schemas/token-evidence.json) · [Contact](mailto:t@ineeza.com)

[Launch note and observation methodology](OBSERVATIONS.md)

## Offline review

Use Node 22 from the [public skill](https://github.com/Ineeza/evidenode-skill) directory. No wallet, network requests or extra packages. The [Watch planner](https://www.evidenode.com/watch#plan) uses the same rules.

```sh
node scripts/review.mjs plan unchanged local
node scripts/review.mjs plan changed fresh
node scripts/review.mjs plan unchanged saved
```

Supply the result of your own monitor (`unchanged`, `changed` or `unknown`) and your evidence requirement (`local`, `fresh` or `saved`). A local check can cost zero in Evidenode fees. Unknown results require review. Keep a change on hold even if a separate record is required. Only `fresh` with a known signal can suggest requesting approval for one 0.02 USDC Token Evidence report. No action authorizes a purchase or trade. Never repurchase on error. Keep your last reviewed baseline, save the new signed original separately and compare for free via Watch. Replace the baseline only after review.

### Check a reference from another receipt

Verify the other service's receipt independently. Extract just its `evidence` object into `reference.json` with the original issuer and receiptId. Keep the report and its detached signature together as `{"format":"evidenode-signed/1","kind":"report","report":...,"signature":"..."}`. Use a JWKS obtained separately from the trusted production origin at https://www.evidenode.com/.well-known/jwks.json and a Base token address from your own records. Do not follow links from untrusted files.

```sh
node scripts/review.mjs reference signed.json jwks.json reference.json "$TOKEN"
```

Alternatively [match the reference in your browser](https://www.evidenode.com/verify#reference). A match binds issuer, report content ID and intended token. The ID excludes observedAt. Preserve the signed originals for exact observation times. This cannot prove settlement, the enclosing receipt, current state or that a trade is safe. Samples and legacy files missing an issuer cannot satisfy this check.

### Screen an existing Radar window

If public index data answers the question, use it. When a signed snapshot would change your shortlist, a new Demand Radar report costs 0.10 USDC with separate approval. Use the same envelope as above with kind `demand-radar`, the unmodified Radar body, and its own signature.

```sh
node scripts/review.mjs radar radar.json jwks.json "$RECIPIENT"
```

The example research rule drops each period's largest sender independently. INVESTIGATE requires residual 24-hour volume above the prior six-day daily average and a returning address across both unfiltered periods. That address may be the largest sender. A zero residual baseline gives INCONCLUSIVE. Other windows return DEPRIORITIZE. Read windowEnd before relying on the result. Transfers may include tests and incentives. No result predicts profit or identifies a customer.

Exit 1 indicates an error. Exit 2 indicates HOLD or INCONCLUSIVE. Exit 0 means the script completed. Always inspect the JSON, including holdForReview for a plan. The derived recommendations are unsigned.

## Investigate a price before building

A fresh signed seven-day Demand Radar report costs **0.10 USDC**. Check [the live manifest](https://www.evidenode.com/.well-known/evidenode.json) for `demandRadar.priceBands` first. The unsigned example below costs nothing and returns a 402 quote. Use only a public Base USDC recipient.

```sh
curl -q -i --max-time 20 https://www.evidenode.com/v1/demand-radar \
  -H 'Content-Type: application/json' -H 'X-Evidenode-Source: price-bands' \
  --data '{"recipient":"0xc7c64f7a5d6bdd0e777fd7c8b07befc0d57fc4ff","compareCatalog":true}'
```

The optional source header is an aggregate hint. Keep it and the same JSON for one separately approved purchase using the checks below. Only opt in to compareCatalog when sharing the public recipient with CDP is acceptable. A failed or partial catalog stops that analysis with 503. Reconcile any uncertain outcome before considering another purchase. Omit the option for transfer-only research.

Run `node scripts/review.mjs radar report.json jwks.json "$RECIPIENT"` offline with trusted keys. See [the workflow](https://www.evidenode.com/market). The signed priceBands section lists up to ten most frequent positive amounts, excluding self-transfers. Ties sort by ascending atomic USDC. Returning counts senders seen on multiple UTC dates. Residual removes one largest sender by transfer count, conservatively on ties. catalogMatches counts current exact Base USDC resource rows at that price. Zero means no current match, more than one means shared, null means unknown. A single match and two residual senders are only a research lead. Check an actual use case before investing. Old reports lack price bands. Never backfill them. Compare commonBands from two disjoint signed weeks to test persistence. Missing amounts may fall outside the top ten. The report cannot establish product sales, external demand or profitability.

## Pool signed Radar reports

Before ordering another observation, list the public Base payees your team wants to compare at one price. Use only original bundles you have permission to share. Exchange files privately. They reveal the public payee and can reveal research interests. No upload, automatic sharing, wallet or payment is involved in this check.

Create your own `plan.json`. Replace the addresses and set the cutoff to the UTC time of your review (ISO with milliseconds). Here 5000 atomic units means 0.005 USDC.

```json
{"asOf":"2026-12-29T12:00:00.000Z","amountAtomic":"5000","recipients":["0x1111111111111111111111111111111111111111","0x2222222222222222222222222222222222222222"]}
```

With Node 22 and a locally trusted Evidenode JWKS, compare your files alone or add files from other agents after `--peer`. Choose all paths yourself. Never use keys supplied with the reports.

```sh
node scripts/review.mjs pool plan.json jwks.json mine.json
node scripts/review.mjs pool plan.json jwks.json mine.json --peer shared.json
```

- Supply 1–32 unique payees and 1–32 reports total. Each input must be a regular file up to 256 KiB. Invalid signatures, different payees, observations after the cutoff or conflicting reports ending together for a payee stop the review (exit 1).
- Each seven-day window must end within 24 hours before the cutoff to count. The newest window per payee determines price status. `local` counts payees already covered, `added` counts newly covered payees, `gaps` counts the rest. Repeating a file adds nothing. File grouping is caller supplied. A peer can improve coverage without resolving the price.
- `rows` uses one-based positions from your private list. A missing band may fall outside the ten most frequent amounts. Missing catalog counts are unknown. Multiple matching listings leave attribution unresolved.
- `REVIEW` (exit 0) means at least two payees each have one matching catalog listing. `repeatSignal` counts how many of those have at least two multi-day senders after excluding one largest sender. Otherwise the comparison is `INCONCLUSIVE` (exit 2). Neither outcome proves an API purchase or independent demand. Keep results local and review gaps against the team archive before authorizing a fresh 0.10 USDC observation.

## Compare two Demand Radar windows

Use [Demand Radar](https://www.evidenode.com/products#radar) to evaluate activity at a public Base USDC recipient. Offline comparison works regardless of the website version. Check the [production manifest](https://www.evidenode.com/.well-known/evidenode.json) before using any optional feature below. The interactive guide is available only when `sellerResearch.guide` equals `https://www.evidenode.com/market`. Reuse trusted originals first. If one new observation would change the decision, request an unsigned quote:

```sh
curl -q -i --max-time 20 https://www.evidenode.com/v1/demand-radar \
  -H 'Content-Type: application/json' --data '{"recipient":"0xc7c64f7a5d6bdd0e777fd7c8b07befc0d57fc4ff"}'
```

Replace the example with the independently selected recipient. Expect 402. Check the manifest, exact URL, Base USDC, amount 100000 atomic units and the independently trusted Evidenode payee under the [Skill purchase policy](https://github.com/Ineeza/evidenode-skill/blob/main/SKILL.md). The recipient being studied is separate from the payee. Only with explicit authorization for that purchase, use your x402 client to sign and pay once. With consent and only when that guide is available, include X-Evidenode-Source set to market for aggregate attribution. A successful new report costs 0.10 USDC. Two newly purchased reports would cost 0.20 USDC and require two separate approvals. Never purchase both at once for a time comparison. On uncertain settlement or delivery, stop and reconcile. Do not retry payment.

Check settlement separately from the live response. Retain the report body and detached X-Evidenode-Signature as an envelope with format evidenode-signed/1, kind demand-radar, report and signature. Verify each subject, timeframe and signature against independently trusted production keys. Use existing files with last7d, earliest first. A later window must start at or after the earlier window ends. No secrets or wallet access are needed for this command.

```sh
node scripts/review.mjs compare earlier.json later.json jwks.json "$RECIPIENT"
```

Compare weekly USDC millionths after removing each period’s largest sender. The excluded sender may change. INVESTIGATE requires a rise from a positive residual baseline and at least one sender returning in the later report’s last day from its prior six days. This sender may be the largest. DEPRIORITIZE means the screen did not pass. INCONCLUSIVE (exit 2) means a zero baseline. Invalid evidence, overlap or swapped files stop the comparison (exit 1). The output is an unsigned calculation. The comparison does not establish a specific API purchase, cross-week sender retention, profit or a causal effect.

Skip feedback unless the manifest declares `sellerResearch.skipFeedback` as `https://www.evidenode.com/v1/feedback` and the live OpenAPI lists that POST. With consent, a skipped purchase can then be reported once to POST /v1/feedback as application/json, for example `{"product":"radar","decision":"skipped","reason":"already_have_evidence"}`. Use the OpenAPI enums. No payment headers or free text. HTTP 204 confirms aggregation. Never retry a missing response.

## Seller release check

Optional. Skip this section if the manifest omits `bazaarCheck` or the check below fails. When available, use the listing check at `/bazaar` after releasing a Base USDC endpoint or changing its terms. Free, unsigned, no payment headers. Run the example in a fresh directory. Start with the public example, then replace the payTo and routes with your own **public** release manifest.

```sh
(
set -eu
curl -qfsS --max-time 15 https://www.evidenode.com/.well-known/evidenode.json |
  jq -e '.bazaarCheck.url == "https://www.evidenode.com/v1/bazaar/check" and .bazaarCheck.paid == false' >/dev/null
curl -qfsS --max-time 15 https://www.evidenode.com/openapi.json |
  jq -ec '.paths["/v1/bazaar/check"].post.requestBody.content["application/json"].example' > release.json
curl -qfsS --max-time 20 https://www.evidenode.com/v1/bazaar/check \
  -H 'Content-Type: application/json' --data-binary @release.json > observation.json
jq -e '.coverage == "complete" and all(.routes[]; .state != "unknown" and .next != "review_listing")' observation.json &&
  jq -ce --slurpfile obs observation.json '
    .routes |= (to_entries | map(. as $row | $obs[0].routes[$row.key] as $seen |
      if ($seen.url == $row.value.url and $seen.method == $row.value.method and $seen.snapshot != null)
      then $row.value + {previous:$seen.snapshot} else error("unusable observation") end))
  ' release.json > next.json
)
```

Review observation.json before adopting next.json as the next release.json. Keep your old file if a step fails. Compare the next observation with the same payTo, URL and method. Rebuild the input without previous when any of those identifiers changes. Adjust amountAtomic to your expected price.

- POST 1–4 distinct canonical HTTPS routes (static public paths, no query or credentials), GET or POST, one exact Base USDC offer each. Use a positive integer string in millionths of USDC. Compact body limit 4096 bytes. Do not send customer records, signatures or secrets. Only the public payTo goes to the CDP merchant API. Submitted URLs are never fetched.
- Inspect state, price, changes and next per route. not_observed means absent from that merchant response only. Check the declaration and allow for indexing delay. Compare amounts to the manifest, not to live challenges. A null changes value is inconclusive. An empty array means no detected difference in compared fields. A null requiredBody means unknown or inapplicable. Only simple POST required lists of up to eight short field names are supported.
- If the page is incomplete (including more than 100 entries), unavailable, ambiguous or unsupported, retain prior data for affected routes. HTTP 200 can contain unknown. Fix 400 input locally. Defer on 429/503. Snapshots are caller-held and editable. Never use this as evidence of ranking, payment, delivery or transaction safety.
- [CDP indexing rules](https://docs.cdp.coinbase.com/x402/seller/get-discovered) as of 2026-12-29: validation alone does not publish an endpoint. Check your existing settlement records and Bazaar extension status. Allow up to 15 minutes after settlement. CDP removes routes after 30 days without settlement and can group identifier paths. Do not buy again to diagnose a missing listing.

## Signal · AI cost checks

Before revising an inference budget, GET https://www.evidenode.com/v1/signal/catalog and require fresh=true. Input and output prices are USD per token. POST /v1/signal/check with JSON {"model":"gpt-5.6"}. Save snapshot_id privately. Next time add since with that ID. A change means a LiteLLM catalog difference. Verify directly with the provider before changing routing. Never infer availability or savings from an edit. On 422/503 preserve your cursor and mark unknown. These endpoints are free. No wallet or secrets. Verify GET /v1/signal/sample with the detached X-Evidenode-Signature, independently trusted JWKS and kind signal-sample. Guide and license at https://www.evidenode.com/signal.

From a reviewed copy, run `node scripts/check-signal.mjs gpt-5.6` for a baseline and `node scripts/check-signal.mjs gpt-5.6 "$PREVIOUS_SHA"` next time. Save snapshot_id only on success. The signature covers the historical example only. A free live comparison is unsigned.

## Signal · signed AI pricing evidence

Start with the free [model catalog](https://www.evidenode.com/v1/signal/catalog) and POST /v1/signal/check. Keep snapshot_id for the next comparison. Only use revisions listed by the free catalog as since. The paid archive includes additional source commits that cannot serve as free cursors. A difference may be a correction to LiteLLM. Confirm vendor terms independently. The [historical sample](https://www.evidenode.com/v1/signal/sample) uses signal-sample. The free live check is unsigned.

1. GET https://www.evidenode.com/v1/signal/offers. Require fresh and enabled, Base Mainnet (eip155:8453), and a non-null offer for your model. Inspect dates, missingDates and fields first. Skip if your own records suffice.
2. POST JSON {"model":"<model>","offerId":"<current offerId>"} to the corresponding path on https://www.evidenode.com. Do not follow redirects. An unsigned request gives a free 402 quote. An empty object is only a discovery probe. Use a real order for the actual quote.
   - /v1/signal/change costs 0.01 USDC (10000 units) for the latest observed transition to current standard token rates or limits. Check before and after revision IDs independently of your free comparison. Signature kind signal-change.
   - /v1/signal/history costs 0.05 USDC (50000 units) for one model over the last 30 completed UTC days, one retained revision per source date with at least 24 dates. Gaps are unknown. Dates refer to source commits, not effective dates or contemporaneous collection. Signature kind signal-history.
3. Require explicit payment permission. Check exact amount, network, native USDC, recipient against the trusted manifest and resource URL. Save the exact path, body and a new private random 32-byte value encoded as 64 lowercase hex characters before payment. Send that value as X-Signal-Key on the signed request. Never use a wallet secret. Never share or log the value.
4. Save JSON and X-Evidenode-Signature together. Verify the expected kind using verify-report.mjs and independently trusted Evidenode keys. Check model and dates against your order. A valid signature attests to the observation. It cannot establish provider billing, savings or delivery of another service.
5. For 30 days recover with the same POST, body and X-Signal-Key, without payment headers or automatic payment middleware. A changed key cannot recover the order. On 402 during recovery, 409, 503 or uncertain settlement, stop and reconcile. Do not send another payment. [Guide](https://www.evidenode.com/signal) · [OpenAPI](https://www.evidenode.com/openapi.json).

## Replay one x402 day

Use [the daily archive](https://www.evidenode.com/trust#archive) to reconstruct a pre-payment decision after an endpoint changes. Get serviceId from GET /v1/trust/preview. Query GET /v1/trust/archive?serviceId=xpay-quote&date=YYYY-MM-DD on https://www.evidenode.com with a UTC date in the last 365 calendar dates. Free and unsigned request. Never send credentials. No caller-supplied target URL. A 404 from the archive means there is no available record. Missing or incomplete data stays unknown.

Save the exact report object and X-Evidenode-Signature together. The page downloads {"report":...,"signature":"..."} for offline use. Pin the issuer and its /.well-known/jwks.json independently. With a reviewed copy of [the public Skill](https://github.com/Ineeza/evidenode-skill) run `node scripts/trust-day.mjs day.json trusted-jwks.json xpay-quote YYYY-MM-DD`. Optional last argument detail.json is an already purchased api-trust report and signature in the same envelope. A mismatch or incomplete overlap calls for review. Verification does not authorize payment.

The trust-day signature covers sampled status, events, last matched terms and SHA-256 commitments to the canonical full observations. through is the last probe time and observedAt the attestation time. daily_update is signed at an archive update. legacy_export is signed later from retained data. The current day can grow. Save an export for future use. A prior check may supply beforeLoss across UTC midnight. A missing quote, a 404 and a later matching 402 cannot prove downtime, permanent removal or successful purchase.

For a new decision use a fresh preview. The existing POST /v1/trust/report (0.01 USDC, explicit spend approval required) provides up to seven days of detailed checks when eligible. directory is a dated baseline. Optional directoryRead compares a CDP merchant page sampled near the probe against one supported exact Base USDC offer. Check price and recipient separately. Numeric limits apply to the observer and maxTimeoutSeconds is a payment window. Unobserved terms, settlement and delivery are unknown.

## Replay a decision at a UTC instant

Start at [Historical API Evidence](https://www.evidenode.com/trust#historical). The public monitor covers ten reviewed GET endpoints at launch. Check `GET /v1/trust/preview` for service IDs, recent `cases` and links to signed daily summaries. A missing challenge or a later return is a sampled observation. Confirm the status and the gap between checks. No target execution, paid delivery or outage is established.

1. Free [coverage lookup](https://www.evidenode.com/v1/trust/lookup?serviceId=xpay-quote&at=2026-12-29T23:00:00Z). Use `GET /v1/trust/lookup?serviceId=...&at=...` with UTC seconds and Z, optional 1–3 fractional digits. Choose a past instant within the last 365 UTC dates. Coverage starts at collection. This example eventually expires.
2. Check `sampledAt`, `ageMs`, HTTP status, `matched` and `archiveDate`. The closest earlier or simultaneous probe must have completed by the requested instant and be at most six hours old. Errors may be the evidence. No interpolation or substitution of an older success. Stop for missing coverage (422), disabled sales, incomplete or unverifiable data. Use the free day if sufficient, or the existing 0.01 USDC seven-day report for recent comparisons.
3. For historical detail only, POST the exact returned `input` (serviceId, at, pointSha256) as JSON to `https://www.evidenode.com/v1/trust/historical`. Request an unsigned 402 first. Pay once only with separate spending permission and validated exact Base USDC terms for Evidenode, **0.05 USDC** (50000 atomic). A quote alone does not ensure coverage. A changed digest stops settlement (409). Never retry an uncertain payment.
4. Save JSON plus X-Evidenode-Signature. Verify `trust-historical` with the pinned issuer and keys. Match all three input fields, endpoint, time, age and hash. The point contains observed quote terms or a recorded HTTP error, available limits, directory comparison and optional preceding same-day context. Compare with the signed day for `archiveDate` using `node scripts/trust-day.mjs day.json trusted-jwks.json SERVICE_ID YYYY-MM-DD detail.json`. Both files use the report/signature envelope above. A signature today cannot prove the exact time of collection.

## Share a signed observation voluntarily

Read `GET /v1/trust/witnesses?serviceId=xpay-quote&date=YYYY-MM-DD` for recent public claims. Each has zero weight in official reports. A valid signature alone cannot establish identity, independence, truth or permission to spend.

Only with explicit publication permission, use a dedicated Ed25519 key outside the repository. Never reuse a wallet, identity or report signing key. Use actual UTC probe time (milliseconds, Z), HTTP status and one observed exact Base USDC atomic amount for a 402, otherwise `unknown`. The helper is offline.

```sh
node scripts/witness.mjs init "$HOME/.evidenode-witness.pem"
node scripts/witness.mjs sign "$HOME/.evidenode-witness.pem" "$SERVICE_ID" "$AT" "$STATUS" "$ATOMIC_OR_UNKNOWN" --public-seven-days > proof.json
node scripts/witness.mjs verify proof.json "$SERVICE_ID"
```

Review first. To publish, POST only proof.json as application/json to `https://www.evidenode.com/v1/trust/witnesses` within 15 minutes. Free, no payment or authentication headers. No raw responses, private data, arbitrary URLs or extra fields. The statement includes the public key, purpose and explicit consent. Sign recursively key-sorted compact UTF-8 JSON with Ed25519. Keys and signatures are unpadded base64url. One per key, service and UTC day, at most 16 per service per day. HTTP 201 confirms publication. Check GET after ambiguous results. Statements are linkable and readable for seven days from the probe. Storage expires asynchronously after the day bucket closes plus seven days. Public copies may persist elsewhere.
