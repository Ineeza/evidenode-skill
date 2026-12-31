// Node 22+. Offline only. The caller pins the keys, address and kind independently.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { verifyReport } from "./verify-report.mjs";
import { summarizeControls } from "./control-summary.mjs";
export function card(bundle, jwks, expected, kind) {
  const { report: r, signature } = bundle;
  if (
    !["sample", "report"].includes(kind) ||
    bundle.kind !== kind ||
    bundle.format !== "evidenode-signed/1"
  )
    throw Error("Wrong bundle");
  verifyReport(r, signature, jwks, kind);
  return summarizeControls(r, expected, kind);
}
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
export function html(c) {
  const sample = c.kind === "sample";
  const row = (name, values) =>
    '<div class="row"><dt>' +
    name +
    "</dt><dd>" +
    (values.length ? values.map(esc).join("<br>") : "Unresolved") +
    "</dd></div>";
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="referrer" content="no-referrer">
 <title>Base token controls · Evidenode</title><style>
 *{box-sizing:border-box}body{margin:0;background:#091112;color:#edf8f4;font:16px/1.5 system-ui,sans-serif}
 main{max-width:780px;padding:clamp(16px,4vw,36px);margin:3vh auto}header,.bar{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
 header b{font-size:24px;letter-spacing:-1px;color:#7af1c6}small,dt,footer{color:#a7bfbc}small,dt{font-size:12px;text-transform:uppercase;letter-spacing:.09em}
 section{background:#102021;border:1px solid #264a44;border-radius:20px;margin-top:24px;padding:clamp(16px,4vw,32px)}
 h1{font-size:clamp(29px,5vw,43px);line-height:1.12;letter-spacing:-.04em;margin:19px 0}
 .tag{color:#ffd090;font:600 13px ui-monospace,monospace;text-transform:uppercase}
 dl{margin:24px 0}.row{display:grid;grid-template-columns:145px 1fr;border-top:1px solid #2b4240;gap:6px;padding:13px 0}
 dd,code{font:14px/1.5 ui-monospace,monospace;overflow-wrap:anywhere;min-width:0;margin:0}dd{color:#9df7d4}
 a{color:#8ceecb}.cta{padding:12px 17px;border-radius:10px;background:#84f0ca;color:#0c1a17;font-weight:650;text-decoration:none}
 footer{margin:18px 0;font-size:13px}details{margin-top:12px}summary{cursor:pointer}code{display:block;margin:10px 0}
 @media(max-width:630px){.row{grid-template-columns:1fr}dd,code{font-size:12px}.cta{width:100%;text-align:center}}
 </style><main><header><b>◈ Evidenode</b><small>Base · ${sample ? "Historical sample" : "Historical snapshot"}</small></header>
 <section><div class="bar"><small>Block ${esc(c.block)} · ${esc(c.blockTime.slice(0, 19).replace("T", " "))} UTC</small><span class="tag">${esc(c.status.replaceAll("_", " "))}</span></div>
 <h1>${esc(c.line)}</h1><p>${esc(c.next)}</p>
 <dl>${row("Token contract", [c.address])}${row("Proxy admin", c.admins)}${row("Implementation", c.implementations)}${row("Owner call", c.owner ? [c.owner] : [])}</dl>
 ${c.uncertain.length ? "<p>Review: " + c.uncertain.map(esc).join(", ") + "</p>" : ""}
 <div class="bar"><a class="cta" href="https://www.evidenode.com/token-card#analyze">Check a Base token · 0.02 USDC →</a><a href="https://www.evidenode.com/watch">Compare two reports free</a></div>
 </section><footer>${esc(c.limits)}<p>This local summary is unsigned. Verify the original signed JSON before relying on it. ${sample && c.address.toLowerCase() === "0x833589fcd6edb6e08f4c7c32d4f71b54bda02913" ? '<a href="https://www.evidenode.com/v1/bundles/usdc">Get the USDC sample</a> · ' : ""}<a href="https://www.evidenode.com/verify">Verify a report</a></p>
 <details><summary>Evidence reference</summary>Issuer <code>${esc(c.issuer)}</code>Receipt ID <code>${esc(c.receiptId)}</code>Block hash <code>${esc(c.blockHash)}</code></details></footer></main></html>`;
}
if (
  process.argv[1] &&
  pathToFileURL(process.argv[1]).href === import.meta.url
) {
  try {
    const [file, keyfile, id, kind = "report", format = "json"] =
      process.argv.slice(2);
    if (!["json", "html"].includes(format)) throw Error();
    const read = (p) => {
      const data = readFileSync(p);
      if (data.length > 4194304) throw Error();
      const text = new TextDecoder("utf-8", { fatal: true }).decode(data);
      let count = 0;
      const parsed = JSON.parse(text, (_k, v) => {
        if (v && typeof v === "object" && !Array.isArray(v))
          count += Object.keys(v).length;
        return v;
      });
      let inString = false;
      for (let i = 0; i < text.length; i++) {
        if (inString && text[i] === "\\") i++;
        else if (text[i] === '"') inString = !inString;
        else if (!inString && text[i] === ":") count--;
      }
      if (count !== 0) throw Error();
      return parsed;
    };
    const result = card(read(file), read(keyfile), id, kind);
    console.log(
      format === "html" ? html(result) : JSON.stringify(result, null, 2),
    );
  } catch {
    console.error(
      "Stopped. Verify bundle, pinned issuer keys, expected Base address and kind. Usage: node token-card.mjs BUNDLE JWKS ADDRESS [report|sample] [json|html]",
    );
    process.exitCode = 1;
  }
}
