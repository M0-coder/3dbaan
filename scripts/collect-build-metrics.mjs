import { mkdir, readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const outputPath = path.join(root, "artifacts", "build-metrics.json");

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walk(absolute)));
    } else if (entry.isFile()) {
      const metadata = await stat(absolute);
      files.push({
        path: path.relative(root, absolute).replaceAll(path.sep, "/"),
        bytes: metadata.size,
      });
    }
  }

  return files;
}

async function filesIfPresent(directory) {
  try {
    return await walk(directory);
  } catch (error) {
    if (error && typeof error === "object" && error.code === "ENOENT") {
      return [];
    }
    throw error;
  }
}

function summarize(files) {
  const sorted = [...files].sort((a, b) => b.bytes - a.bytes);
  return {
    count: files.length,
    totalBytes: files.reduce((total, file) => total + file.bytes, 0),
    largest: sorted[0] ?? null,
  };
}

const engineFiles = await filesIfPresent(path.join(root, "packages", "engine", "dist"));
const webStaticFiles = await filesIfPresent(
  path.join(root, "packages", "web", ".next", "static")
);

const metrics = {
  schemaVersion: 1,
  generatedAt: new Date().toISOString(),
  nodeVersion: process.version,
  engine: {
    javascript: summarize(engineFiles.filter((file) => file.path.endsWith(".js"))),
    declarations: summarize(engineFiles.filter((file) => file.path.endsWith(".d.ts"))),
    all: summarize(engineFiles),
  },
  web: {
    javascript: summarize(
      webStaticFiles.filter(
        (file) => file.path.includes("/.next/static/chunks/") && file.path.endsWith(".js")
      )
    ),
    css: summarize(webStaticFiles.filter((file) => file.path.endsWith(".css"))),
    media: summarize(webStaticFiles.filter((file) => file.path.includes("/.next/static/media/"))),
    allStatic: summarize(webStaticFiles),
  },
};

await mkdir(path.dirname(outputPath), { recursive: true });
await writeFile(outputPath, `${JSON.stringify(metrics, null, 2)}\n`, "utf8");

console.log(JSON.stringify(metrics, null, 2));
