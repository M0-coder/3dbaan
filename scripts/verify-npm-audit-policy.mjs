import { readFile } from "node:fs/promises";
import path from "node:path";

const [, , reportArg = "artifacts/npm-audit-production.json", policyArg = "config/security-audit-policy.json"] = process.argv;
const report = JSON.parse(await readFile(path.resolve(reportArg), "utf8"));
const policy = JSON.parse(await readFile(path.resolve(policyArg), "utf8"));

const severityRank = new Map([
  ["info", 0],
  ["low", 1],
  ["moderate", 2],
  ["high", 3],
  ["critical", 4],
]);

const minimumRank = severityRank.get(policy.minimumSeverity);
if (minimumRank === undefined) {
  throw new Error(`Unsupported minimum severity: ${policy.minimumSeverity}`);
}

const allowed = new Map(
  (policy.allowedAdvisories ?? []).map((entry) => [
    entry.id.toUpperCase(),
    { ...entry, id: entry.id.toUpperCase() },
  ])
);
const advisories = new Map();

for (const vulnerability of Object.values(report.vulnerabilities ?? {})) {
  for (const via of vulnerability.via ?? []) {
    if (!via || typeof via !== "object") continue;
    const id = via.url?.match(/GHSA-[a-z0-9-]+/i)?.[0]?.toUpperCase();
    if (!id) continue;
    advisories.set(id, {
      id,
      package: via.name ?? vulnerability.name,
      severity: via.severity ?? vulnerability.severity,
      title: via.title ?? "Untitled advisory",
      url: via.url,
    });
  }
}

const today = new Date().toISOString().slice(0, 10);
const accepted = [];
const violations = [];

for (const advisory of advisories.values()) {
  const rank = severityRank.get(advisory.severity);
  if (rank === undefined || rank < minimumRank) continue;

  const exception = allowed.get(advisory.id);
  if (advisory.severity === "critical") {
    violations.push({ ...advisory, reason: "Critical advisories cannot be allowlisted." });
    continue;
  }
  if (!exception) {
    violations.push({ ...advisory, reason: "No active exception exists." });
    continue;
  }
  if (exception.expiresOn < today) {
    violations.push({ ...advisory, reason: `Exception expired on ${exception.expiresOn}.` });
    continue;
  }
  if (exception.package !== advisory.package) {
    violations.push({
      ...advisory,
      reason: `Exception package mismatch: expected ${exception.package}.`,
    });
    continue;
  }
  if (exception.severity !== advisory.severity) {
    violations.push({
      ...advisory,
      reason: `Exception severity mismatch: expected ${exception.severity}.`,
    });
    continue;
  }

  accepted.push({ ...advisory, expiresOn: exception.expiresOn });
}

console.log(JSON.stringify({ today, accepted, violations }, null, 2));

if (violations.length > 0) {
  process.exitCode = 1;
}
