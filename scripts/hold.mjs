// Node 22+. No wallet, redirects, authorization headers or payments.
import { readFile } from "node:fs/promises";
import { verifyUpgrade } from "./verify-upgrade.mjs";
try {
  if (process.argv.length > 3) throw Error();
  let input;
  if (process.argv[2]) input = await readFile(process.argv[2], "utf8");
  else {
    const res = await fetch("https://www.evidenode.com/v1/demos/usdc-upgrade", {
      redirect: "error",
      credentials: "omit",
      signal: AbortSignal.timeout(12000),
    });
    if (res.status !== 200) throw Error();
    input = await res.text();
  }
  if (input.length > 32768) throw Error();
  console.log(JSON.stringify(await verifyUpgrade(JSON.parse(input))));
} catch {
  console.error("Unverified historical example. Stop without payment.");
  process.exitCode = 1;
}
