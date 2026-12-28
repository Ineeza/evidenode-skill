// Fixed historical fixture only. Pin the complete signed record and its local
// observation key independently of the downloaded response. No issuer trust.
export const expectedId =
  "2e4526395f177c0761e8477b3e45e37452441b3d4f069f0ca87983770a487a1c";
const spki = "MCowBQYDK2VwAyEAAjNw01DbrxpNVOB4z3vnUaOZ/suYunaEbQ5H9B8t10E=";
const bytes = (s) =>
  Uint8Array.from(atob(s.replaceAll("-", "+").replaceAll("_", "/")), (c) =>
    c.charCodeAt(0),
  );
function canonical(v) {
  if (v === null || typeof v !== "object") return JSON.stringify(v);
  if (Array.isArray(v)) return "[" + v.map(canonical).join(",") + "]";
  return (
    "{" +
    Object.keys(v)
      .sort()
      .map((k) => JSON.stringify(k) + ":" + canonical(v[k]))
      .join(",") +
    "}"
  );
}
const encode = (v) => new TextEncoder().encode(canonical(v));
function check(ok) {
  if (!ok) throw Error("Historical USDC replay failed. Stop without payment.");
}
export async function verifyUpgrade(record) {
  const digest = Array.from(
    new Uint8Array(await crypto.subtle.digest("SHA-256", encode(record))),
    (v) => v.toString(16).padStart(2, "0"),
  ).join("");
  check(digest === expectedId);
  const key = await crypto.subtle.importKey(
    "spki",
    bytes(spki),
    "Ed25519",
    false,
    ["verify"],
  );
  const { body, signature } = record;
  check(
    await crypto.subtle.verify("Ed25519", key, bytes(signature), encode(body)),
  );
  const [before, after] = [body.previous, body.current].map((snapshot) => {
    const [a, b] = snapshot.reads;
    check(
      a.url !== b.url &&
        a.chainId === "0x2105" &&
        b.chainId === a.chainId &&
        canonical(a.block) === canonical(b.block) &&
        canonical(a.values) === canonical(b.values),
    );
    const values = {};
    for (const field of ["implementation", "admin"]) {
      const { storage, call } = a.values[field];
      check(storage === call && /^0x0{24}[\da-f]{40}$/.test(call));
      values[field] = "0x" + call.slice(-40);
    }
    return { ...a.block, values };
  });
  check(
    before.number === 7894749 &&
      after.number === 7894750 &&
      after.parentHash === before.hash,
  );
  const [e, f] = body.events;
  check(
    canonical(e) === canonical(f) &&
      e.address === body.address &&
      e.blockHash === after.hash &&
      e.status === "0x1" &&
      e.data === body.current.reads[0].values.implementation.storage,
  );
  const changes = Object.keys(before.values)
    .filter((field) => before.values[field] !== after.values[field])
    .map((field) => ({
      field,
      from: before.values[field],
      to: after.values[field],
    }));
  check(
    changes.length > 0 &&
      body.decision.policy === "base-usdc-proxy-control/1" &&
      body.decision.action === "HOLD" &&
      body.decision.executionAuthorized === false &&
      canonical(changes) === canonical(body.decision.changes),
  );
  return {
    verified: true,
    historical: true,
    issuer: "local-observer",
    recordDigest: digest,
    chainId: 8453,
    address: body.address,
    blocks: [before.number, after.number],
    rpc: "matched",
    upgradeTransaction: e.tx,
    policy: body.decision.policy,
    changes,
    action: "HOLD",
    executionAuthorized: false,
  };
}
