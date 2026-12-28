# A 402 is a quote. What should an agent keep?

When an API router signs a payment, the question it may need to answer later is simple. Did this endpoint ask for the amount and recipient we expected?

A directory entry can be old. A fresh request can show the current terms, but it cannot reconstruct yesterday's quote. Evidenode now records public x402 challenges on a small, reviewed catalog of Base USDC endpoints. The [coverage feed](https://www.evidenode.com/v1/trust/preview) is free and names each service, its last observed price, evidence coverage and freshness.

## One check, six different questions

1. Did an HTTP response arrive?
2. Did the endpoint return a supported x402 v2 offer?
3. Was a payment accepted by that API?
4. Did the paid response match its schema?
5. Was it useful?
6. Has another user independently reported an outcome?

The scheduled observer answers the first two. It never signs. A schema advertised in a challenge is only a declaration. Optional feedback is linked to an Evidenode report purchase and has no influence on the technical observations.

## A reproducible example

On 28 December 2026 two unsigned GETs to the public X Pay quote endpoint returned a matching Base USDC offer of 5000 atomic units. These checks cover one endpoint at two instants. Download the [historical sample](https://www.evidenode.com/v1/trust/sample) with its detached signature and follow the [verification tutorial](TRUST.md). The sample uses a distinct signature type. Its limited window cannot establish long-term reliability.

A signed **0.01 USDC** report contains the available sample history for up to seven days, nearest-rank response times, price changes, payee changes, schema digests and evidence gaps. Save it before the receipt expires. Check current payment terms directly against your own policy again before authorizing a target purchase.

## A separate question about demand

High volume at a recipient can be dominated by a single sender. [Demand Radar](https://www.evidenode.com/products#radar) shows volume excluding the largest sender, rolling daily buckets and payment-size percentiles for **0.10 USDC**. A recipient can serve many APIs and a sender can represent many agents, or just tests. No estimate of organic customers is implied.

If you operate a recurring API buyer, the useful test is whether a captured change would affect a real decision. Inspect [the current coverage](https://www.evidenode.com/trust) before spending anything.
