import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const [, , inputArg = "artifacts/npm-audit-production.json", outputArg = "artifacts/npm-audit-summary.json"] = process.argv;
const inputPath = path.resolve(inputArg);
const outputPath = path.resolve(outputArg);

const report = JSON.parse(await readFile(inputPath, "utf8"));
const vulnerabilities = report.metadata?.vulnerabilities ?? {};
const summary = {
  schemaVersion: 1,
  generatedAt: new Date().toISOString(),
  vulnerabilities: {
    info: Number(vulnerabilities.info ?? 0),
    low: Number(vulnerabilities.low ?? 0),
    moderate: Number(vulnerabilities.moderate ?? 0),
    high: Number(vulnerabilities.high ?? 0),
    critical: Number(vulnerabilities.critical ?? 0),
    total: Number(vulnerabilities.total ?? 0),
  },
  dependencies: report.metadata?.dependencies ?? null,
};

await writeFile(outputPath, `${JSON.stringify(summary, null, 2)}\n`, "utf8");
console.log(JSON.stringify(summary, null, 2));
