import type { AnimationType, MaterialSettings } from "3dsvg";
import type { LightSettings } from "@/components/svg-to-3d-canvas";
import type { TextureSettings } from "@/lib/types";

export const PROJECT_DOCUMENT_KIND = "3dbaan-project" as const;
export const PROJECT_SCHEMA_VERSION = 1 as const;

export type ProjectInputTab = "draw" | "text" | "code" | "file";
export type PixelGrid = boolean[][];

export interface ProjectEditorState {
  customSvg: string;
  fileSvg: string;
  pixelSvg: string;
  pixelGrid: PixelGrid | null;
  textSvg: string;
  lastActiveSvg: string;
  inputTab: ProjectInputTab;
  depth: number;
  smoothness: number;
  color: string;
  bgColor: string;
  textureUrl: string | null;
  textureSettings: TextureSettings;
  materialSettings: MaterialSettings;
  cursorOrbit: boolean;
  orbitStrength: number;
  resetOnIdle: boolean;
  resetDelay: number;
  rotationX: number;
  rotationY: number;
  zoom: number;
  animate: AnimationType;
  animateSpeed: number;
  animateReverse: boolean;
  lightSettings: LightSettings;
  currentText: string;
  currentFont: string;
}

export interface ProjectDocument {
  kind: typeof PROJECT_DOCUMENT_KIND;
  schemaVersion: typeof PROJECT_SCHEMA_VERSION;
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  editor: ProjectEditorState;
}

const inputTabs = new Set<ProjectInputTab>(["draw", "text", "code", "file"]);
const animationTypes = new Set<AnimationType>([
  "none",
  "spin",
  "float",
  "pulse",
  "wobble",
  "spinFloat",
  "swing",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isIsoDate(value: unknown): value is string {
  return typeof value === "string" && !Number.isNaN(Date.parse(value));
}

function isTextureSettings(value: unknown): value is TextureSettings {
  if (!isRecord(value)) return false;
  return ["offsetX", "offsetY", "repeatX", "repeatY", "rotation"].every((key) =>
    isFiniteNumber(value[key]),
  );
}

function isLightSettings(value: unknown): value is LightSettings {
  if (!isRecord(value)) return false;
  return (
    isFiniteNumber(value.keyX) &&
    isFiniteNumber(value.keyY) &&
    isFiniteNumber(value.keyZ) &&
    isFiniteNumber(value.keyIntensity) &&
    isFiniteNumber(value.ambientIntensity) &&
    typeof value.shadowEnabled === "boolean"
  );
}

function isPixelGrid(value: unknown): value is PixelGrid {
  return (
    Array.isArray(value) &&
    value.length === 16 &&
    value.every(
      (row) =>
        Array.isArray(row) &&
        row.length === 16 &&
        row.every((cell) => typeof cell === "boolean"),
    )
  );
}

function isProjectEditorState(value: unknown): value is ProjectEditorState {
  if (!isRecord(value)) return false;
  const stringFields = [
    "customSvg",
    "fileSvg",
    "pixelSvg",
    "textSvg",
    "lastActiveSvg",
    "color",
    "bgColor",
    "currentText",
    "currentFont",
  ];
  const numberFields = [
    "depth",
    "smoothness",
    "orbitStrength",
    "resetDelay",
    "rotationX",
    "rotationY",
    "zoom",
    "animateSpeed",
  ];
  const booleanFields = ["cursorOrbit", "resetOnIdle", "animateReverse"];

  return (
    stringFields.every((key) => typeof value[key] === "string") &&
    numberFields.every((key) => isFiniteNumber(value[key])) &&
    booleanFields.every((key) => typeof value[key] === "boolean") &&
    typeof value.inputTab === "string" &&
    inputTabs.has(value.inputTab as ProjectInputTab) &&
    typeof value.animate === "string" &&
    animationTypes.has(value.animate as AnimationType) &&
    (value.textureUrl === null || typeof value.textureUrl === "string") &&
    (value.pixelGrid === null || isPixelGrid(value.pixelGrid)) &&
    isTextureSettings(value.textureSettings) &&
    isRecord(value.materialSettings) &&
    isLightSettings(value.lightSettings)
  );
}

export function isProjectDocument(value: unknown): value is ProjectDocument {
  if (!isRecord(value)) return false;
  return (
    value.kind === PROJECT_DOCUMENT_KIND &&
    value.schemaVersion === PROJECT_SCHEMA_VERSION &&
    typeof value.id === "string" &&
    value.id.length > 0 &&
    typeof value.name === "string" &&
    value.name.trim().length > 0 &&
    isIsoDate(value.createdAt) &&
    isIsoDate(value.updatedAt) &&
    isProjectEditorState(value.editor)
  );
}

function createProjectId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `project-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function normalizeName(name: string): string {
  const normalized = name.trim().replace(/\s+/g, " ").slice(0, 80);
  return normalized || "Untitled project";
}

function clonePixelGrid(grid: PixelGrid | null): PixelGrid | null {
  return grid ? grid.map((row) => [...row]) : null;
}

export function normalizeProjectEditorState(editor: ProjectEditorState): ProjectEditorState {
  return {
    ...editor,
    textureUrl: editor.textureUrl?.startsWith("blob:") ? null : editor.textureUrl,
    pixelGrid: clonePixelGrid(editor.pixelGrid),
    textureSettings: { ...editor.textureSettings },
    materialSettings: { ...editor.materialSettings },
    lightSettings: { ...editor.lightSettings },
  };
}

export function createProjectDocument(
  name: string,
  editor: ProjectEditorState,
  existing?: Pick<ProjectDocument, "id" | "createdAt">,
): ProjectDocument {
  const now = new Date().toISOString();
  return {
    kind: PROJECT_DOCUMENT_KIND,
    schemaVersion: PROJECT_SCHEMA_VERSION,
    id: existing?.id ?? createProjectId(),
    name: normalizeName(name),
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
    editor: normalizeProjectEditorState(editor),
  };
}

export function serializeProjectDocument(project: ProjectDocument): string {
  return `${JSON.stringify(project, null, 2)}\n`;
}

export function parseProjectDocument(serialized: string): ProjectDocument {
  let parsed: unknown;
  try {
    parsed = JSON.parse(serialized);
  } catch {
    throw new Error("The selected file is not valid JSON.");
  }

  if (!isProjectDocument(parsed)) {
    throw new Error("The selected file is not a supported 3dbaan project.");
  }

  return {
    ...parsed,
    editor: normalizeProjectEditorState(parsed.editor),
  };
}
