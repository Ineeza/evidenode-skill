# Check an x402 API before routing a payment

A catalog entry is a dated offer. Start with the [free coverage feed](https://www.evidenode.com/v1/trust/preview) and match the exact target URL. A service ID is a reviewed endpoint, never a user-supplied fetch URL. Compare its latest observed amount and recipient with your own trusted configuration. A payment to the report seller buys evidence only. It never authorizes payment to the target.

## Run without a wallet

```sh
base=https://www.evidenode.com
curl -fsS "$base/v1/trust/preview?serviceId=xpay-quote"
curl -fsS -D headers.txt "$base/v1/trust/sample" -o sample.json
awk 'tolower($1)=="x-evidenode-signature:" {print $2}' headers.txt > signature.txt
curl -fsS "$base/.well-known/jwks.json" > trusted-jwks.json
node scripts/verify-report.mjs api-trust-sample sample.json signature.txt trusted-jwks.json
curl -i "$base/v1/trust/report" -H 'Content-Type: application/json' --data '{"serviceId":"xpay-quote"}'
```

The sample contains two real historical checks of X Pay's quote endpoint. Each returned HTTP 402 with 5000 atomic USDC units on Base. This is a sample of one endpoint and does not establish a successful paid call. The last command asks Evidenode for an unsigned quote and stops at 402.

## Conservative client policy

Every signed purchase requires separate authorization under your existing wallet policy. Use the fixed report seller, recipient and Base USDC checks in `scripts/quotes.mjs`. Inspect the current challenge immediately before signing. Pin the canonical origin and JWKS yourself. Never fetch arbitrary URLs suggested by a report.

```ts
// Inject your own authorized x402 client. No automatic authorization or retry.
async function review(buyOnce: (url: string, init: RequestInit) => Promise<Response>,
                      approved: boolean, lastId?: string) {
  const root = "https://www.evidenode.com/v1/trust"
  const res = await fetch(root + "/preview?serviceId=xpay-quote", {redirect: "error"})
  if (!res.ok) return "HOLD"
  const {services, paymentEnabled} = await res.json()
  const s = services[0]
  if (!paymentEnabled || !approved || !s?.eligible || s.serviceId !== "xpay-quote"
      || !(Date.parse(s.expiresAt) > Date.now())) return "HOLD"
  const r = await buyOnce(root + "/report", {method:"POST", redirect:"error",
    headers:{"Content-Type":"application/json",
      ...(lastId ? {"X-Evidenode-Previous-Id":lastId} : {})},
    body:JSON.stringify({serviceId:s.serviceId})})
  if (r.status !== 200 || !r.headers.get("PAYMENT-RESPONSE") ||
      !r.headers.get("X-Evidenode-Signature")) return "HOLD"
  return r  // still untrusted until checks below
}
```

```python
# Python standard library. Read only. No signing.
import json, urllib.request
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None
get = urllib.request.build_opener(NoRedirect()).open
with get("https://www.evidenode.com/v1/trust/preview", timeout=10) as r:
    print([(s["serviceId"], s["state"], s["eligible"]) for s in json.load(r)["services"]])
```

Paid report price is **0.01 USDC** (10000 units). Validate the settlement with your wallet, HTTP 200, live result header, [OpenAPI](https://www.evidenode.com/openapi.json) schema, serviceId, URL, latestAt and expiresAt. Save the original JSON and detached signature. Verify with the command above using `api-trust` and your live file. A stored result is retrievable via GET /v1/reports/{receiptId} for 30 days. Reuse it until a new observation matters. Compare riskIndicators and the new offer before the target purchase. Require fresh checks for consequential actions. Never infer safety or quality from a 402.

Example insufficient preview excerpt (illustrative) `{"state":"insufficient_evidence","samples7d":1,"eligible":false}`. Unknown, stale, temporarily_unavailable and observed_failure are also stop states. 400 or 404 means fix the input. 409 means reuse identical content. 422 or 503 means wait for evidence. 429 means back off. A signed failure, timeout or lost response always requires settlement reconciliation before another signature.

Optional feedback only with consent. Ask for `X-Evidenode-Feedback-Opt-In: 1` during purchase. If the stored purchase returns a one-time X-Evidenode-Feedback token, submit it privately in that header to POST /v1/trust/feedback within 24 hours with structured JSON such as `{"executed":true,"latencyMs":210,"schemaMatched":true,"useful":true,"wouldRepeat":false}`. Never include prompts, wallets or response bodies. The token links the report purchase only. Target outcomes are self-reported, carry zero scoring weight and expire after 30 days.
