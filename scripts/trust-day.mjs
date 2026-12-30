// Node 22+. Offline only. Use a JWKS independently pinned to the Evidenode origin.
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import { verifyReport } from "./verify-report.mjs";

function canonical(v) {
  if (Array.isArray(v)) return "[" + v.map(canonical).join(",") + "]";
  if (!v || typeof v !== "object") return JSON.stringify(v);
  return (
    "{" +
    Object.keys(v)
      .sort()
      .map((k) => JSON.stringify(k) + ":" + canonical(v[k]))
      .join(",") +
    "}"
  );
}
export function replay(day, keys, id, date, detail) {
  const { report: d, signature } = day;
  verifyReport(d, signature, keys, "trust-day");
  if (
    d.serviceId !== id ||
    d.date !== date ||
    !d.checks?.length ||
    !d.checks.every((c) => c.at.startsWith(date + "T"))
  )
    throw Error("Wrong scope");
  let matchedPoints = null;
  if (detail) {
    const { report: r } = detail;
    const past = r.reportType === "trust-historical";
    verifyReport(
      r,
      detail.signature,
      keys,
      past ? "trust-historical" : "api-trust",
    );
    if (
      past &&
      (r.archiveDate !== date ||
        r.ageMs < 0 ||
        r.ageMs > 21600000 ||
        Date.parse(r.at) - Date.parse(r.point.at) !== r.ageMs ||
        createHash("sha256").update(canonical(r.point)).digest("hex") !==
          r.pointSha256)
    )
      throw Error("Wrong historical observation");
    if (r.serviceId !== id || r.endpoint !== d.endpoint)
      throw Error("Wrong detail");
    const rows = past
      ? [r.point, ...(r.preceding ? [r.preceding] : [])]
      : r.observations.filter((p) => p.at.startsWith(date + "T"));
    if (!rows.length) throw Error("No overlapping date");
    for (const p of rows) {
      const fingerprint = createHash("sha256")
        .update(canonical(p))
        .digest("hex");
      if (!d.checks.some((c) => c.at === p.at && c.pointSha256 === fingerprint))
        throw Error("Missing or different observation");
    }
    matchedPoints = rows.length;
  }
  return {
    verified: true,
    serviceId: id,
    date,
    attestation: d.attestation,
    through: d.through,
    receiptId: d.receiptId,
    checks: d.checks.length,
    matchedPoints,
    events: d.checks
      .filter((c) => c.events.length)
      .map((c) => ({ at: c.at, events: c.events })),
    paidExecution: "unverified",
  };
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  try {
    const [day, keys, id, date, detail] = process.argv.slice(2);
    const read = (p) => JSON.parse(readFileSync(p, "utf8"));
    console.log(
      JSON.stringify(
        replay(
          read(day),
          read(keys),
          id,
          date,
          detail ? read(detail) : undefined,
        ),
      ),
    );
  } catch {
    console.error(
      "Could not verify this day and scope. Stop and review inputs, signatures and coverage. Usage: node scripts/trust-day.mjs day.json trusted-jwks.json serviceId YYYY-MM-DD [detail.json]",
    );
    process.exitCode = 1;
  }
}
