"use client";

import {
  createProjectDocument,
  isProjectDocument,
  parseProjectDocument,
  serializeProjectDocument,
  type ProjectDocument,
  type ProjectEditorState,
} from "@/lib/project-document";

const STORAGE_KEY = "3dbaan.projects.v1";
const MAX_PROJECTS = 30;
const MAX_PROJECT_BYTES = 2_000_000;
const MAX_STORAGE_BYTES = 4_500_000;

export class ProjectStorageError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ProjectStorageError";
  }
}

function hasBrowserStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function byteLength(value: string): number {
  return new TextEncoder().encode(value).byteLength;
}

function sortProjects(projects: ProjectDocument[]): ProjectDocument[] {
  return [...projects].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

function readStoredProjects(): ProjectDocument[] {
  if (!hasBrowserStorage()) return [];

  const serialized = window.localStorage.getItem(STORAGE_KEY);
  if (!serialized) return [];

  try {
    const parsed: unknown = JSON.parse(serialized);
    if (!Array.isArray(parsed)) return [];
    return sortProjects(parsed.filter(isProjectDocument));
  } catch {
    return [];
  }
}

function writeStoredProjects(projects: ProjectDocument[]): void {
  if (!hasBrowserStorage()) {
    throw new ProjectStorageError("Browser storage is not available.");
  }

  const serialized = JSON.stringify(sortProjects(projects));
  if (byteLength(serialized) > MAX_STORAGE_BYTES) {
    throw new ProjectStorageError(
      "Local project storage is full. Export or delete older projects before saving another one.",
    );
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    throw new ProjectStorageError(
      "The browser could not save this project. Export it as a file to avoid losing your work.",
    );
  }
}

function assertProjectCapacity(projects: ProjectDocument[]): void {
  if (projects.length >= MAX_PROJECTS) {
    throw new ProjectStorageError(
      `This browser already contains the maximum of ${MAX_PROJECTS} projects. Export or delete one before creating another.`,
    );
  }
}

function assertProjectSize(project: ProjectDocument): void {
  if (byteLength(serializeProjectDocument(project)) > MAX_PROJECT_BYTES) {
    throw new ProjectStorageError(
      "This project is too large for browser storage. Export it as a project file instead.",
    );
  }
}

export function listLocalProjects(): ProjectDocument[] {
  return readStoredProjects();
}

export function storeLocalProjectDocument(project: ProjectDocument): ProjectDocument {
  if (!isProjectDocument(project)) {
    throw new ProjectStorageError("The project document is invalid.");
  }

  const projects = readStoredProjects();
  const exists = projects.some((entry) => entry.id === project.id);
  if (!exists) assertProjectCapacity(projects);
  assertProjectSize(project);

  const withoutCurrent = projects.filter((entry) => entry.id !== project.id);
  writeStoredProjects([project, ...withoutCurrent]);
  return project;
}

export function saveLocalProject(
  name: string,
  editor: ProjectEditorState,
  existingId?: string,
): ProjectDocument {
  const projects = readStoredProjects();
  const existing = existingId
    ? projects.find((project) => project.id === existingId)
    : undefined;

  if (!existing) assertProjectCapacity(projects);

  const project = createProjectDocument(name, editor, existing);
  assertProjectSize(project);

  const withoutCurrent = projects.filter((entry) => entry.id !== project.id);
  writeStoredProjects([project, ...withoutCurrent]);
  return project;
}

export function deleteLocalProject(projectId: string): void {
  writeStoredProjects(readStoredProjects().filter((project) => project.id !== projectId));
}

export function importLocalProject(serialized: string): ProjectDocument {
  if (byteLength(serialized) > MAX_PROJECT_BYTES) {
    throw new ProjectStorageError(
      "This project is too large to import into browser storage.",
    );
  }

  const projects = readStoredProjects();
  assertProjectCapacity(projects);

  const imported = parseProjectDocument(serialized);
  const conflicts = projects.some((project) => project.id === imported.id);
  const project = conflicts
    ? createProjectDocument(`${imported.name} copy`, imported.editor)
    : imported;

  return storeLocalProjectDocument(project);
}

export function downloadProjectDocument(project: ProjectDocument): void {
  const blob = new Blob([serializeProjectDocument(project)], {
    type: "application/json;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const safeName =
    project.name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "3dbaan-project";

  link.href = url;
  link.download = `${safeName}.3dbaan.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
