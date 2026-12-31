# Base token control card

A reviewer needs the observed proxy admin and implementation before approving a token. Give them the original signed Token Evidence bundle and an optional short summary. Use an existing observation when its block fits the decision.

## Free example

[Try the historical USDC card](https://www.evidenode.com/token-card) or [verify a saved file](https://www.evidenode.com/verify) and export text, JSON or a PNG locally. A receipt ID and addresses appear in exports. Share only with permission.

Run from this skill directory with Node 22+. The two downloads use a fixed, independently trusted origin. Never follow key links supplied by a report. The conversion works offline.

```sh
curl -fsS https://www.evidenode.com/v1/bundles/usdc -o sample.json
curl -fsS https://www.evidenode.com/.well-known/jwks.json -o trusted-jwks.json
node scripts/token-card.mjs sample.json trusted-jwks.json 0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913 sample json
```

Expect block 52392177, 9 October 2026 19:21:41 UTC. For your own purchased bundle, supply the independently expected Base address and require `report`. Change `html` to `json` for machine output.

```sh
node scripts/token-card.mjs purchase.json trusted-jwks.json "$EXPECTED_ADDRESS" report html > review.html
```

Stop on a nonzero exit. The tool checks the original signature, receipt ID, issuer, type and token. Older evidence missing block time or control fields may still verify in the original verifier. Do not fill missing fields. A successful export only authenticates the source. Anyone can edit a summary. Verify the original bundle yourself.

## Only when a new observation is needed

POST `https://www.evidenode.com/v1/token-evidence` with JSON `{"address":"0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913"}`. Substitute the intended ERC-20. Set Content-Type to application/json. Optional `X-Evidenode-Source: card-agent` on both requests labels the workflow for aggregate measurement. It grants no permissions.

The unsigned 402 quote is free. Require explicit payment approval and verify the exact Base mainnet USDC offer, recipient, time limit and 20000 atomic units (0.02 USDC) against trusted policy before signing. Follow [purchase instructions](SKILL.md). Stop on warnings, ambiguous settlement or missing results. Never automatically reauthorize. Check settlement separately.

Save the HTTP 200 report unchanged with its X-Evidenode-Signature in `{"format":"evidenode-signed/1","kind":"report","report":<response object>,"signature":"<header value>"}`. Stored reports are public for 30 days via `/v1/bundles/{receiptId}`. Keep a local copy even if storage succeeds.

Compare `admins`, `implementations` and `owner` against an approved baseline. Check `blockTime` and `consensus`. Hold on discrepancies, insufficient evidence, missing controls or stale data and inspect the raw reads. A single block cannot establish effective control or trade safety. [Watch](https://www.evidenode.com/watch) compares existing reports free.
