import { pathToFileURL } from "node:url";
import { isDeepStrictEqual } from "node:util";
const origin = "https://www.evidenode.com";
const offers = {
  historical: {
    key: "historical",
    path: "/v1/trust/historical",
    amount: "50000",
    price: "0.05",
    example: {
      serviceId:"xpay-quote", at:"2026-12-29T23:00:00Z",
      pointSha256:"3150f7489f591f8d81631ed0613933a00dcd7d6e1a941f5995a82a273e6f7049"
    },
  },
  trust: {
    key: "apiTrust",
    path: "/v1/trust/report",
    amount: "10000",
    price: "0.01",
    example: { serviceId: "xpay-quote" },
  },
  preflight: {
    key: "protocolChange",
    path: "/v1/defi/protocol-change-evidence",
    amount: "50000",
    price: "0.05",
    example: {
      address: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
      beforeBlock: 52392177,
      afterBlock: 52392178,
    },
  },
  radar: {
    key: "demandRadar",
    path: "/v1/demand-radar",
    amount: "100000",
    price: "0.10",
    example: { recipient: "0xc7c64f7a5d6bdd0e777fd7c8b07befc0d57fc4ff" },
  },
};
export function checkOffer(product, q, manifest) {
  if (!Object.hasOwn(offers, product)) throw Error("Unknown product");
  const p = offers[product],
    endpoint = origin + p.path,
    info = manifest[p.key],
    r = q.accepts?.[0];
  if (!(
    info?.url === endpoint &&
    info.method === "POST" &&
    info.paid === true &&
    info.priceUsdc === p.price &&
    info.atomicAmount === p.amount &&
    q.x402Version === 2 &&
    q.resource?.url === endpoint &&
    Array.isArray(q.accepts) &&
    q.accepts.length === 1 &&
    r?.scheme === "exact" &&
    r.network === "eip155:8453" &&
    r.asset?.toLowerCase() === offers.preflight.example.address.toLowerCase() &&
    r.payTo?.toLowerCase() === "0x2ad4c97b7ed901f1d8d04b918d3c6456683791dd" &&
    r.amount === p.amount &&
    r.extra?.name === "USD Coin" &&
    r.extra.version === "2" &&
    r.maxTimeoutSeconds === 120
  ))
    throw Error("Offer mismatch");
  return { product, endpoint, priceUSDC: p.price, unsigned: true };
}
async function request(path, init = {}) {
  return fetch(origin + path, {
    ...init,
    redirect: "error",
    signal: AbortSignal.timeout(20000),
  });
}
async function main() {
  const meta = await request("/.well-known/evidenode.json");
  if (!meta.ok) throw Error("Manifest unavailable");
  const manifest = await meta.json();
  for (const [product, p] of Object.entries(offers)) {
    const res = await request(p.path, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Evidenode-Source": "skill" },
      body: JSON.stringify(p.example),
    });
    if (res.status !== 402) throw Error("Expected an unsigned quote");
    const q = JSON.parse(
      Buffer.from(res.headers.get("payment-required"), "base64").toString(
        "utf8",
      ),
    );
    if (!isDeepStrictEqual(q, await res.json()))
      throw Error("Challenge body mismatch");
    console.log(JSON.stringify(checkOffer(product, q, manifest)));
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  main().catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
