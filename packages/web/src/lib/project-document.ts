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
const materialPresets = new Set<MaterialSettings["preset"]>([
  "default",
  "plastic",
  "metal",
  "glass",
  "rubber",
  "chrome",
  "gold",
  "clay",
  "emissive",
  "holographic",
]);
const hexColorPattern = /^#[0-9a-f]{6}$/i;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isNumberBetween(value: unknown, minimum: number, maximum: number): value is number {
  return isFiniteNumber(value) && value >= minimum && value <= maximum;
}

function isIsoDate(value: unknown): value is string {
  return typeof value === "string" && !Number.isNaN(Date.parse(value));
}

function isTextureSettings(value: unknown): value is TextureSettings {
  if (!isRecord(value)) return false;
  return (
    isNumberBetween(value.offsetX, -2, 2) &&
    isNumberBetween(value.offsetY, -2, 2) &&
    isNumberBetween(value.repeatX, 0.1, 5) &&
    isNumberBetween(value.repeatY, 0.1, 5) &&
    isNumberBetween(value.rotation, -Math.PI, Math.PI)
  );
}

function isMaterialSettings(value: unknown): value is MaterialSettings {
  if (!isRecord(value)) return false;
  return (
    typeof value.preset === "string" &&
    materialPresets.has(value.preset as MaterialSettings["preset"]) &&
    isNumberBetween(value.metalness, 0, 1) &&
    isNumberBetween(value.roughness, 0, 1) &&
    isNumberBetween(value.opacity, 0, 1) &&
    typeof value.transparent === "boolean" &&
    typeof value.wireframe === "boolean"
  );
}

function isLightSettings(value: unknown): value is LightSettings {
  if (!isRecord(value)) return false;
  return (
    isNumberBetween(value.keyX, -10, 10) &&
    isNumberBetween(value.keyY, -10, 10) &&
    isNumberBetween(value.keyZ, -10, 10) &&
    isNumberBetween(value.keyIntensity, 0, 5) &&
    isNumberBetween(value.ambientIntensity, 0, 2) &&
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
    "currentText",
    "currentFont",
  ];

  return (
    stringFields.every((key) => typeof value[key] === "string") &&
    typeof value.color === "string" &&
    hexColorPattern.test(value.color) &&
    typeof value.bgColor === "string" &&
    hexColorPattern.test(value.bgColor) &&
    isNumberBetween(value.depth, 0.5, 10) &&
    isNumberBetween(value.smoothness, 0, 1) &&
    isNumberBetween(value.orbitStrength, 0.01, 0.5) &&
    isNumberBetween(value.resetDelay, 0.5, 10) &&
    isNumberBetween(value.rotationX, -Math.PI * 2, Math.PI * 2) &&
    isNumberBetween(value.rotationY, -Math.PI * 2, Math.PI * 2) &&
    isNumberBetween(value.zoom, 2, 20) &&
    isNumberBetween(value.animateSpeed, 0.1, 5) &&
    typeof value.cursorOrbit === "boolean" &&
    typeof value.resetOnIdle === "boolean" &&
    typeof value.animateReverse === "boolean" &&
    typeof value.inputTab === "string" &&
    inputTabs.has(value.inputTab as ProjectInputTab) &&
    typeof value.animate === "string" &&
    animationTypes.has(value.animate as AnimationType) &&
    (value.textureUrl === null || typeof value.textureUrl === "string") &&
    (value.pixelGrid === null || isPixelGrid(value.pixelGrid)) &&
    isTextureSettings(value.textureSettings) &&
    isMaterialSettings(value.materialSettings) &&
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
    value.id.length <= 200 &&
    typeof value.name === "string" &&
    value.name.trim().length > 0 &&
    value.name.length <= 80 &&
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
