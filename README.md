# Evidenode for agents

What did a trading agent observe before a swap? Keep the Base block number, contract observations and raw RPC evidence alongside the agent's decision. A report covers ERC-20 metadata, bytecode, owner() and common proxy patterns. It cannot certify a token or simulate a trade.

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

## Going live

A current report costs **0.02 USDC on Base Mainnet** through x402. Use a compatible payment client with explicit approval. A stored report is public and retrievable for 30 days from the last purchase. Save your copy. If the wallet raises a warning, stop and investigate. If delivery is uncertain after signing, reconcile the payment before taking any further action.

[Agent guide](https://www.evidenode.com/agents) · [API](https://www.evidenode.com/openapi.json) · [Response schema](https://www.evidenode.com/schemas/token-evidence.json) · [Contact](mailto:t@ineeza.com)
