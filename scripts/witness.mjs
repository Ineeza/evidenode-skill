// Offline helper. Only use a fresh, dedicated Ed25519 witness identity.
// This command never contacts a network or publishes an observation.
import {
  generateKeyPairSync,
  sign,
  verify,
  createPublicKey,
  createPrivateKey,
} from "node:crypto";
import { lstatSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
const purpose = "evidenode.com/public-x402-observation/v1";
const canonical = (s) => Buffer.from(JSON.stringify(s, Object.keys(s).sort()));
export function signPublic(key, serviceId, at, status, amount) {
  if (
    key.asymmetricKeyType !== "ed25519" ||
    !/^[-a-z0-9]{1,48}$/.test(serviceId) ||
    new Date(at).toISOString() !== at ||
    !Number.isInteger(status) ||
    status < 100 ||
    status > 599 ||
    (amount !== null &&
      (status !== 402 ||
        typeof amount !== "string" ||
        !/^[1-9][0-9]{0,20}$/.test(amount)))
  )
    throw Error();
  const statement = {
    purpose,
    publicForSevenDays: true,
    key: createPublicKey(key).export({ format: "jwk" }).x,
    serviceId,
    at,
    status,
    exactBaseUsdcAtomic: amount,
  };
  return {
    statement,
    signature: sign(null, canonical(statement), key).toString("base64url"),
  };
}
export function checkPublic({ statement: s, signature }, id) {
  if (
    s.purpose !== purpose ||
    s.serviceId !== id ||
    s.publicForSevenDays !== true ||
    Object.keys(s).sort().join() !==
      "at,exactBaseUsdcAtomic,key,publicForSevenDays,purpose,serviceId,status" ||
    typeof s.key !== "string" ||
    !/^[\w-]{43}$/.test(s.key) ||
    typeof signature !== "string" ||
    !/^[\w-]{86}$/.test(signature) ||
    typeof s.at !== "string" ||
    new Date(s.at).toISOString() !== s.at ||
    !Number.isInteger(s.status) ||
    s.status < 100 ||
    s.status > 599 ||
    (s.exactBaseUsdcAtomic !== null &&
      (s.status !== 402 ||
        typeof s.exactBaseUsdcAtomic !== "string" ||
        !/^[1-9][0-9]{0,20}$/.test(s.exactBaseUsdcAtomic)))
  )
    throw Error();
  const key = createPublicKey({
    key: { kty: "OKP", crv: "Ed25519", x: s.key },
    format: "jwk",
  });
  if (!verify(null, canonical(s), key, Buffer.from(signature, "base64url")))
    throw Error();
  return {
    signatureValid: true,
    identityVerified: false,
    observationVerified: false,
  };
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  try {
    const [action, file, id, at, code, amount, consent] = process.argv.slice(2);
    if (action === "init" && file && !id) {
      const key = generateKeyPairSync("ed25519").privateKey;
      writeFileSync(file, key.export({ type: "pkcs8", format: "pem" }), {
        mode: 0o600,
        flag: "wx",
      });
    } else if (action === "sign" && consent === "--public-seven-days") {
      const stat = lstatSync(file);
      if (!stat.isFile() || (stat.mode & 0o077) !== 0) throw Error();
      console.log(
        JSON.stringify(
          signPublic(
            createPrivateKey(readFileSync(file)),
            id,
            at,
            Number(code),
            amount === "unknown" ? null : amount,
          ),
        ),
      );
    } else if (action === "verify" && file && id) {
      console.log(
        JSON.stringify(checkPublic(JSON.parse(readFileSync(file, "utf8")), id)),
      );
    } else throw Error();
  } catch {
    console.error(
      "Witness operation failed. Use init PATH, sign PATH serviceId ISO_UTC_MS HTTP_STATUS ATOMIC_OR_unknown --public-seven-days, or verify PROOF_JSON serviceId. Nothing sent.",
    );
    process.exitCode = 1;
  }
}
