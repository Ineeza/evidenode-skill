# Evidenode for agents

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

[Free API coverage](https://www.evidenode.com/trust) · [Signed historical example](https://www.evidenode.com/v1/trust/sample) · [TypeScript, Python and curl tutorial](https://github.com/Ineeza/evidenode-skill/blob/main/TRUST.md)

Demand Radar also includes seven rolling daily buckets, weekly concentration and payment size percentiles. Index coverage is limited. Sender addresses cannot establish the number of people or agents.

Run `node scripts/quotes.mjs` with Node 22 to verify both new offers without signing. See [payment checks](SKILL.md) and [input and result schemas](https://www.evidenode.com/openapi.json). Watch, Base USDC Watch, HOLD and Replay are free with existing evidence. Only new observations and reports are charged.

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
