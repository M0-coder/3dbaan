import { readFile } from "node:fs/promises";
import path from "node:path";

const [
  ,
  ,
  metricsArg = "artifacts/build-metrics.json",
  budgetsArg = "config/performance-budgets.json",
] = process.argv;

const metrics = JSON.parse(await readFile(path.resolve(metricsArg), "utf8"));
const policy = JSON.parse(await readFile(path.resolve(budgetsArg), "utf8"));

function readMetric(source, metricPath) {
  return metricPath.split(".").reduce((value, key) => value?.[key], source);
}

const results = policy.budgets.map((budget) => {
  const actualBytes = readMetric(metrics, budget.metric);
  if (!Number.isFinite(actualBytes)) {
    return {
      ...budget,
      actualBytes: null,
      passed: false,
      reason: `Metric ${budget.metric} is missing or not numeric.`,
    };
  }

  return {
    ...budget,
    actualBytes,
    remainingBytes: budget.maxBytes - actualBytes,
    passed: actualBytes <= budget.maxBytes,
  };
});

const violations = results.filter((result) => !result.passed);
console.log(
  JSON.stringify(
    {
      schemaVersion: 1,
      baselineCommit: policy.baselineCommit,
      results,
      violations,
    },
    null,
    2
  )
);

if (violations.length > 0) {
  process.exitCode = 1;
}
