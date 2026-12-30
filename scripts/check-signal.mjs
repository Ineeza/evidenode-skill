// Node 22+. Read only. No signing key, wallet or payment headers.
import {verifyReport} from "./verify-report.mjs";
import {pathToFileURL} from "node:url";
const origin="https://www.evidenode.com";
const sha=/^[a-f0-9]{40}$/;
async function request(path,body) {
  const r=await fetch(origin+path,{
    method:body?"POST":"GET", redirect:"error", signal:AbortSignal.timeout(15000),
    headers:{"Content-Type":"application/json","X-Evidenode-Source":"skill"},
    body:body?JSON.stringify(body):undefined,
  });
  if(r.status!==200)throw Error("HTTP "+r.status+". Keep the previous cursor.");
  const text=await r.text();
  if(text.length>200000)throw Error("Unexpected size");
  return {data:JSON.parse(text),signature:r.headers.get("x-evidenode-signature")};
}
export async function checkSignal(model="gpt-5.6",since){
  if(!/^[a-zA-Z0-9:._-]{1,100}$/.test(model)|| (since!==undefined&&!sha.test(since)))throw Error("Use a supported model and optional 40-character revision.");
  const catalog=(await request("/v1/signal/catalog")).data;
  if(!catalog.fresh||catalog.sourceStatus!=="ok"||!catalog.models.some(m=>m.model===model&&m.current))throw Error("Unavailable or unsupported model.");
  const historical=await request("/v1/signal/sample");
  const keys=(await request("/.well-known/jwks.json")).data;
  if(historical.data.issuer!==origin)throw Error("Wrong issuer");
  const result=verifyReport(historical.data,historical.signature,keys,"signal-sample",origin);
  const c=(await request("/v1/signal/check",{model,since})).data;
  if(!result.verified||c.model!==model||c.payment_required!==false||
     !sha.test(c.snapshot_id)||c.snapshot_id!==catalog.snapshot_id||
     !(since?["changed","unchanged"]:["baseline_created"]).includes(c.status)||
     c.change_detected!==(since?c.status==="changed":null)||
     !Array.isArray(c.changed_fields)||c.changed_fields.some(k=>!["input","output","maxInput","maxOutput"].includes(k)))
    throw Error("Inconsistent check. Preserve prior cursor.");
  return {historicalSampleVerified:true,model,status:c.status,changedFields:c.changed_fields,
    snapshot_id:c.snapshot_id,signaturesOnLiveCheck:false,
    next:c.status==="changed"?"Review the provider's current tariff and terms.":"No budget action.",
    paymentAttempted:false};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  try{
    if(process.argv.length>4)throw Error();
    console.log(JSON.stringify(await checkSignal(...process.argv.slice(2))));
  }catch{
    console.error("Signal unknown. Preserve prior cursor. No payment attempted.");
    process.exitCode=1;
  }
}
