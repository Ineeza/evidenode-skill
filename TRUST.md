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

## Replay one x402 day

Use [the daily archive](https://www.evidenode.com/trust#archive) to reconstruct a pre-payment decision after an endpoint changes. Get serviceId from GET /v1/trust/preview. Query GET /v1/trust/archive?serviceId=xpay-quote&date=YYYY-MM-DD on https://www.evidenode.com with a UTC date in the last 90 calendar dates. Free and unsigned request. Never send credentials. No caller-supplied target URL. A 404 from the archive means there is no available record. Missing or incomplete data stays unknown.

Save the exact report object and X-Evidenode-Signature together. The page downloads {"report":...,"signature":"..."} for offline use. Pin the issuer and its /.well-known/jwks.json independently. With a reviewed copy of [the public Skill](https://github.com/Ineeza/evidenode-skill) run `node scripts/trust-day.mjs day.json trusted-jwks.json xpay-quote YYYY-MM-DD`. Optional last argument detail.json is an already purchased api-trust report and signature in the same envelope. A mismatch or incomplete overlap calls for review. Verification does not authorize payment.

The trust-day signature covers sampled status, events, last matched terms and SHA-256 commitments to the canonical full observations. through is the last probe time and observedAt the attestation time. daily_update is signed at an archive update. legacy_export is signed later from retained data. The current day can grow. Save an export for future use. A prior check may supply beforeLoss across UTC midnight. A missing quote, a 404 and a later matching 402 cannot prove downtime, permanent removal or successful purchase.

For a new decision use a fresh preview. The existing POST /v1/trust/report (0.01 USDC, explicit spend approval required) provides up to seven days of detailed checks when eligible. directory is a dated baseline. Optional directoryRead compares a CDP merchant page sampled near the probe against one supported exact Base USDC offer. Check price and recipient separately. Numeric limits apply to the observer and maxTimeoutSeconds is a payment window. Unobserved terms, settlement and delivery are unknown.
