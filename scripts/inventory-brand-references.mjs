import { execFileSync } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const outputDirectory = path.join(root, "artifacts");
const textPatterns = [
  { name: "legacy-brand", regex: /3dsvg(?:\.design)?/gi },
  { name: "upstream-owner", regex: /renatoworks/gi },
  { name: "upstream-author", regex: /renato\s+costa/gi },
  { name: "upstream-email", regex: /renatocesarcp/gi },
  { name: "engine-component", regex: /SVG3D/g },
];

function trackedFiles() {
  return execFileSync("git", ["ls-files", "-z"], {
    cwd: root,
    encoding: "utf8",
  })
    .split("\0")
    .filter(Boolean)
    .sort();
}

function isBinary(buffer) {
  return buffer.includes(0);
}

function classify(filePath, line, matchName) {
  const normalized = filePath.toLowerCase();
  const loweredLine = line.toLowerCase();

  if (
    normalized === "license" ||
    normalized === "upstream.md" ||
    normalized.includes("third_party") ||
    normalized.includes("third-party") ||
    normalized.includes("notice")
  ) {
    return "legal-preserve";
  }

  if (
    matchName === "engine-component" ||
    normalized.endsWith("package.json") ||
    normalized.endsWith("package-lock.json") ||
    normalized.endsWith("next.config.ts") ||
    loweredLine.includes('from "3dsvg') ||
    loweredLine.includes("from '3dsvg") ||
    loweredLine.includes('transpilepackages: ["3dsvg"]')
  ) {
    return "technical-migration";
  }

  if (
    normalized === "readme.md" ||
    normalized.startsWith("packages/web/src/app/") ||
    normalized.startsWith("packages/web/public/") ||
    loweredLine.includes("download") ||
    loweredLine.includes("metadata") ||
    loweredLine.includes("title:") ||
    loweredLine.includes("description:") ||
    loweredLine.includes("http")
  ) {
    return "public-rebrand";
  }

  if (normalized.endsWith(".md") || normalized.endsWith(".txt")) {
    return "documentation-review";
  }

  return "manual-review";
}

const findings = [];
const filenameFindings = [];
const files = trackedFiles();
let binaryFilesSkipped = 0;

for (const filePath of files) {
  if (/3dsvg|svg3d|renatoworks/i.test(filePath)) {
    filenameFindings.push({ filePath, category: "filename-review" });
  }

  const absolutePath = path.join(root, filePath);
  const buffer = await readFile(absolutePath);
  if (isBinary(buffer)) {
    binaryFilesSkipped += 1;
    continue;
  }

  const lines = buffer.toString("utf8").split(/\r?\n/);
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    for (const pattern of textPatterns) {
      pattern.regex.lastIndex = 0;
      const matches = [...line.matchAll(pattern.regex)];
      for (const match of matches) {
        findings.push({
          filePath,
          lineNumber: index + 1,
          match: match[0],
          pattern: pattern.name,
          category: classify(filePath, line, pattern.name),
          line: line.trim(),
        });
      }
    }
  }
}

const countsByCategory = findings.reduce((counts, finding) => {
  counts[finding.category] = (counts[finding.category] ?? 0) + 1;
  return counts;
}, {});

const report = {
  schemaVersion: 1,
  generatedAt: new Date().toISOString(),
  scannedTrackedFiles: files.length,
  binaryFilesSkipped,
  totalTextFindings: findings.length,
  totalFilenameFindings: filenameFindings.length,
  countsByCategory,
  filenameFindings,
  findings,
};

const markdown = [
  "# 3dbaan brand-reference inventory",
  "",
  `- Tracked files scanned: ${report.scannedTrackedFiles}`,
  `- Binary files skipped: ${report.binaryFilesSkipped}`,
  `- Text findings: ${report.totalTextFindings}`,
  `- Filename findings: ${report.totalFilenameFindings}`,
  "",
  "## Categories",
  "",
  ...Object.entries(countsByCategory)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([category, count]) => `- ${category}: ${count}`),
  "",
  "## Findings",
  "",
  ...findings.map(
    (finding) =>
      `- **${finding.category}** \`${finding.filePath}:${finding.lineNumber}\` — \`${finding.match}\` — ${finding.line}`
  ),
  "",
  "## Filename findings",
  "",
  ...(filenameFindings.length > 0
    ? filenameFindings.map((finding) => `- \`${finding.filePath}\``)
    : ["- None"]),
  "",
].join("\n");

await mkdir(outputDirectory, { recursive: true });
await writeFile(
  path.join(outputDirectory, "brand-reference-inventory.json"),
  `${JSON.stringify(report, null, 2)}\n`,
  "utf8"
);
await writeFile(
  path.join(outputDirectory, "brand-reference-inventory.md"),
  markdown,
  "utf8"
);

console.log(JSON.stringify({
  scannedTrackedFiles: report.scannedTrackedFiles,
  binaryFilesSkipped: report.binaryFilesSkipped,
  totalTextFindings: report.totalTextFindings,
  totalFilenameFindings: report.totalFilenameFindings,
  countsByCategory: report.countsByCategory,
}, null, 2));
