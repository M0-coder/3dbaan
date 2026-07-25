"use client";

import {
  isProjectDocument,
  serializeProjectDocument,
  type ProjectDocument,
} from "@/lib/project-document";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export interface CloudProject {
  project: ProjectDocument;
  revision: number;
}

export class CloudProjectError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CloudProjectError";
  }
}

export class CloudProjectConflictError extends CloudProjectError {
  constructor() {
    super("This cloud project changed on another device. Reload it before saving again.");
    this.name = "CloudProjectConflictError";
  }
}

interface CloudProjectRow {
  id: string;
  name: string;
  document: unknown;
  revision: number | string;
  created_at: string;
  updated_at: string;
}

async function requireAuthenticatedClient() {
  const client = createSupabaseBrowserClient();
  if (!client) {
    throw new CloudProjectError("Cloud projects are not configured for this deployment.");
  }

  const { data, error } = await client.auth.getUser();
  if (error) throw new CloudProjectError(error.message);
  if (!data.user) throw new CloudProjectError("Sign in before using cloud projects.");

  return { client, user: data.user };
}

function parseCloudProjectRow(value: unknown): CloudProject {
  if (!value || typeof value !== "object") {
    throw new CloudProjectError("The cloud returned an invalid project record.");
  }

  const row = value as CloudProjectRow;
  const revision = Number(row.revision);
  if (
    typeof row.id !== "string" ||
    typeof row.name !== "string" ||
    typeof row.created_at !== "string" ||
    typeof row.updated_at !== "string" ||
    !Number.isSafeInteger(revision) ||
    revision < 1 ||
    !isProjectDocument(row.document)
  ) {
    throw new CloudProjectError("The cloud returned an unsupported project record.");
  }

  return {
    revision,
    project: {
      ...row.document,
      id: row.id,
      name: row.name,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    },
  };
}

export async function listCloudProjects(): Promise<CloudProject[]> {
  const { client, user } = await requireAuthenticatedClient();
  const { data, error } = await client
    .from("projects")
    .select("id,name,document,revision,created_at,updated_at")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false })
    .limit(100);

  if (error) throw new CloudProjectError(error.message);
  return (data ?? []).map(parseCloudProjectRow);
}

export async function saveCloudProject(
  project: ProjectDocument,
  expectedRevision: number | null,
): Promise<CloudProject> {
  const { client } = await requireAuthenticatedClient();
  const document = JSON.parse(serializeProjectDocument(project)) as unknown;
  const { data, error } = await client.rpc("save_project", {
    p_project_id: project.id,
    p_expected_revision: expectedRevision ?? 0,
    p_name: project.name,
    p_document: document,
  });

  if (error) {
    if (error.code === "40001" || error.message.includes("project_conflict")) {
      throw new CloudProjectConflictError();
    }
    throw new CloudProjectError(error.message);
  }

  const row = Array.isArray(data) ? data[0] : data;
  return parseCloudProjectRow(row);
}

export async function deleteCloudProject(projectId: string): Promise<void> {
  const { client, user } = await requireAuthenticatedClient();
  const { error } = await client
    .from("projects")
    .delete()
    .eq("user_id", user.id)
    .eq("id", projectId);

  if (error) throw new CloudProjectError(error.message);
}
