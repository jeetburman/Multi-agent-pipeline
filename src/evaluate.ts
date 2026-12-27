import { execFile } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import { setTimeout as sleep } from "node:timers/promises";
import { promisify } from "node:util";

type Finding = { file: string; line: number; explanation: string };

const run = promisify(execFile);
const versions = { single: "src/single.ts", multi: "src/index.ts" };
const expected: Record<string, Finding[]> = JSON.parse(await readFile("evals/expected.json", "utf8"));
const results = [];

for (const [diff, bugs] of Object.entries(expected)) {
  for (const [version, script] of Object.entries(versions)) {
    console.log(`Running ${version} on ${diff}...`);
    const started = Date.now();
    try {
      const { stdout } = await run(process.execPath, ["--import", "tsx", script, `evals/${diff}`], { timeout: 120_000 });
      const seconds = (Date.now() - started) / 1000;
      const json = stdout.match(/^\[(?:\]|[\s\S]*?^\])/m)?.[0];
      if (!json) throw new Error("No findings list in the output");
      const findings: Finding[] = JSON.parse(json);
      const hits = (bug: Finding, f: Finding) => f.file.endsWith(bug.file) && Math.abs(f.line - bug.line) <= 1;
      const caught = bugs.filter((bug) => findings.some((f) => hits(bug, f))).length;
      const extra = findings.filter((f) => !bugs.some((bug) => hits(bug, f))).length;
      const incomplete = stdout.includes("Skipped:");
      results.push({ diff, version, caught, planted: bugs.length, extra, seconds, incomplete, findings });
    } catch (error) {
      console.log(`  failed: ${(error as Error).message.split("\n")[0]}`);
    }
    await sleep(25_000); // stay under the free-tier rate limit
  }
}

await writeFile("evals/results.json", JSON.stringify(results, null, 2));

for (const version of Object.keys(versions)) {
  const done = results.filter((r) => r.version === version && !r.incomplete);
  const sum = (key: "caught" | "planted" | "extra" | "seconds") => done.reduce((total, r) => total + r[key], 0);
  console.log(
    `${version}: ${done.length} complete runs, caught ${sum("caught")}/${sum("planted")} bugs, ` +
      `${sum("extra")} extra findings, ${(sum("seconds") / (done.length || 1)).toFixed(1)}s per run`,
  );
}