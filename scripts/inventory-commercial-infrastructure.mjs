import { execFileSync } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const outputDirectory = path.join(root, "artifacts");
const trackedFiles = execFileSync("git", ["ls-files", "-z"], {
  cwd: root,
  encoding: "utf8",
})
  .split("\0")
  .filter(Boolean)
  .sort();

const textExtensions = new Set([
  ".cjs",
  ".css",
  ".env",
  ".html",
  ".js",
  ".json",
  ".jsx",
  ".md",
  ".mjs",
  ".mts",
  ".sql",
  ".toml",
  ".ts",
  ".tsx",
  ".txt",
  ".yaml",
  ".yml",
]);

const specialTextFiles = new Set([
  ".gitignore",
  ".npmrc",
  "Dockerfile",
  "Procfile",
  "vercel.json",
]);

const categories = {
  authentication: [
    /\b(?:auth|authentication|session|sign[ -]?in|sign[ -]?up|login|logout)\b/i,
    /\b(?:clerk|auth0|next-auth|better-auth|lucia|supabase\.auth|firebase\.auth)\b/i,
  ],
  database: [
    /\b(?:postgres|postgresql|mysql|sqlite|mongodb|dynamodb|database)\b/i,
    /\b(?:prisma|drizzle|typeorm|sequelize|mongoose|neon|planetscale|turso)\b/i,
  ],
  payments: [
    /\b(?:stripe|paddle|paypal|mercado\s?pago|lemonsqueezy|checkout|subscription|billing|invoice|webhook)\b/i,
  ],
  persistence: [
    /\b(?:localStorage|sessionStorage|indexedDB|cookieStore)\b/,
    /\b(?:save project|saved project|project storage|autosave|persist)\b/i,
  ],
  storage: [
    /\b(?:supabase\.storage|firebase\.storage|s3|r2|blob storage|object storage|uploadthing)\b/i,
  ],
  email: [/\b(?:resend|sendgrid|postmark|mailgun|nodemailer|email)\b/i],
  deployment: [/\b(?:vercel|netlify|cloudflare|docker|deployment|production origin)\b/i],
};

const providerPackages = {
  authentication: [
    "@clerk/nextjs",
    "@auth/core",
    "next-auth",
    "better-auth",
    "@supabase/ssr",
    "@supabase/supabase-js",
    "firebase",
  ],
  database: [
    "prisma",
    "@prisma/client",
    "drizzle-orm",
    "postgres",
    "pg",
    "mongodb",
    "mongoose",
    "@neondatabase/serverless",
  ],
  payments: ["stripe", "@stripe/stripe-js", "@paddle/paddle-js", "@paypal/react-paypal-js"],
  storage: ["@vercel/blob", "@aws-sdk/client-s3", "uploadthing", "firebase", "@supabase/supabase-js"],
  email: ["resend", "nodemailer", "@sendgrid/mail", "postmark"],
};

function isTextFile(file) {
  const basename = path.basename(file);
  if (specialTextFiles.has(basename)) return true;
  if (basename.startsWith(".env")) return true;
  return textExtensions.has(path.extname(file).toLowerCase());
}

function lineNumberAt(text, index) {
  return text.slice(0, index).split("\n").length;
}

function addUnique(target, value, key = JSON.stringify) {
  const serialized = key(value);
  if (!target.some((entry) => key(entry) === serialized)) target.push(value);
}

const inventory = {
  generatedAt: new Date().toISOString(),
  trackedFileCount: trackedFiles.length,
  environmentFiles: [],
  environmentVariables: [],
  apiRoutes: [],
  serverActions: [],
  packageManifests: [],
  providerPackages: {},
  references: Object.fromEntries(Object.keys(categories).map((category) => [category, []])),
};

for (const file of trackedFiles) {
  const basename = path.basename(file);
  if (basename.startsWith(".env") || basename === "vercel.json") {
    inventory.environmentFiles.push(file);
  }

  if (/\/(?:app\/api\/.+\/route|pages\/api\/.+)\.(?:js|jsx|ts|tsx)$/.test(`/${file}`)) {
    inventory.apiRoutes.push(file);
  }

  if (!isTextFile(file)) continue;

  let text;
  try {
    text = await readFile(path.join(root, file), "utf8");
  } catch {
    continue;
  }

  if (text.length > 1_000_000) continue;

  const environmentPatterns = [
    /process\.env\.([A-Z][A-Z0-9_]*)/g,
    /process\.env\[["']([A-Z][A-Z0-9_]*)["']\]/g,
    /import\.meta\.env\.([A-Z][A-Z0-9_]*)/g,
  ];
  for (const regex of environmentPatterns) {
    for (const match of text.matchAll(regex)) {
      addUnique(
        inventory.environmentVariables,
        { name: match[1], file, line: lineNumberAt(text, match.index ?? 0) },
        (entry) => `${entry.name}:${entry.file}:${entry.line}`,
      );
    }
  }

  if (/^["']use server["'];?/m.test(text)) inventory.serverActions.push(file);

  for (const [category, patterns] of Object.entries(categories)) {
    const lines = text.split("\n");
    lines.forEach((line, index) => {
      if (!patterns.some((pattern) => pattern.test(line))) return;
      inventory.references[category].push({
        file,
        line: index + 1,
        excerpt: line.trim().slice(0, 240),
      });
    });
  }

  if (basename === "package.json") {
    try {
      const manifest = JSON.parse(text);
      const dependencies = {
        ...(manifest.dependencies ?? {}),
        ...(manifest.devDependencies ?? {}),
        ...(manifest.optionalDependencies ?? {}),
      };
      inventory.packageManifests.push({
        file,
        name: manifest.name ?? null,
        version: manifest.version ?? null,
        dependencies,
      });
    } catch {
      // The regular build will report malformed package manifests.
    }
  }
}

for (const [category, packages] of Object.entries(providerPackages)) {
  inventory.providerPackages[category] = [];
  for (const manifest of inventory.packageManifests) {
    for (const packageName of packages) {
      if (manifest.dependencies[packageName]) {
        inventory.providerPackages[category].push({
          package: packageName,
          version: manifest.dependencies[packageName],
          manifest: manifest.file,
        });
      }
    }
  }
}

inventory.environmentVariables.sort((a, b) =>
  `${a.name}:${a.file}:${a.line}`.localeCompare(`${b.name}:${b.file}:${b.line}`),
);
inventory.apiRoutes.sort();
inventory.serverActions.sort();
for (const references of Object.values(inventory.references)) {
  references.sort((a, b) => `${a.file}:${a.line}`.localeCompare(`${b.file}:${b.line}`));
}

const summary = {
  trackedFiles: inventory.trackedFileCount,
  environmentFiles: inventory.environmentFiles.length,
  environmentVariableReferences: inventory.environmentVariables.length,
  apiRoutes: inventory.apiRoutes.length,
  serverActions: inventory.serverActions.length,
  providerPackageCounts: Object.fromEntries(
    Object.entries(inventory.providerPackages).map(([category, entries]) => [category, entries.length]),
  ),
  referenceCounts: Object.fromEntries(
    Object.entries(inventory.references).map(([category, entries]) => [category, entries.length]),
  ),
};

await mkdir(outputDirectory, { recursive: true });
await writeFile(
  path.join(outputDirectory, "commercial-infrastructure-inventory.json"),
  `${JSON.stringify({ summary, inventory }, null, 2)}\n`,
  "utf8",
);

const markdown = [
  "# Commercial infrastructure inventory",
  "",
  `Generated: ${inventory.generatedAt}`,
  "",
  "## Summary",
  "",
  "```json",
  JSON.stringify(summary, null, 2),
  "```",
  "",
  "## Environment variables",
  "",
  ...(inventory.environmentVariables.length
    ? inventory.environmentVariables.map((entry) => `- \`${entry.name}\` — ${entry.file}:${entry.line}`)
    : ["- None detected."]),
  "",
  "## API routes",
  "",
  ...(inventory.apiRoutes.length ? inventory.apiRoutes.map((file) => `- ${file}`) : ["- None detected."]),
  "",
  "## Server actions",
  "",
  ...(inventory.serverActions.length ? inventory.serverActions.map((file) => `- ${file}`) : ["- None detected."]),
  "",
  "## Provider packages",
  "",
  ...Object.entries(inventory.providerPackages).flatMap(([category, entries]) => [
    `### ${category}`,
    "",
    ...(entries.length
      ? entries.map((entry) => `- \`${entry.package}\` ${entry.version} — ${entry.manifest}`)
      : ["- None detected."]),
    "",
  ]),
  "## Reference counts",
  "",
  ...Object.entries(summary.referenceCounts).map(([category, count]) => `- ${category}: ${count}`),
  "",
  "> This report records variable names and source locations only. It never reads or exports secret values.",
  "",
].join("\n");

await writeFile(
  path.join(outputDirectory, "commercial-infrastructure-inventory.md"),
  markdown,
  "utf8",
);

console.log(JSON.stringify(summary, null, 2));