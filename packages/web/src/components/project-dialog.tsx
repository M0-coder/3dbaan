"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Cloud,
  Download,
  FolderOpen,
  HardDrive,
  RefreshCw,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useSupabaseAccount } from "@/hooks/use-supabase-account";
import {
  createProjectDocument,
  type ProjectDocument,
  type ProjectEditorState,
} from "@/lib/project-document";
import {
  deleteCloudProject,
  listCloudProjects,
  saveCloudProject,
  type CloudProject,
} from "@/lib/cloud-project-store";
import {
  deleteLocalProject,
  downloadProjectDocument,
  importLocalProject,
  listLocalProjects,
  ProjectStorageError,
  storeLocalProjectDocument,
} from "@/lib/project-store";

interface ProjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentState: ProjectEditorState;
  onLoad: (state: ProjectEditorState) => void;
}

function formatUpdatedAt(value: string): string {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function ProjectDialog({
  open,
  onOpenChange,
  currentState,
  onLoad,
}: ProjectDialogProps) {
  const account = useSupabaseAccount();
  const [projects, setProjects] = useState<ProjectDocument[]>([]);
  const [cloudProjects, setCloudProjects] = useState<CloudProject[]>([]);
  const [projectName, setProjectName] = useState("Untitled project");
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [activeCloudRevision, setActiveCloudRevision] = useState<number | null>(null);
  const [cloudBusy, setCloudBusy] = useState(false);
  const [status, setStatus] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const accountUserId = account.user?.id ?? null;

  useEffect(() => {
    const frameId = requestAnimationFrame(() => {
      setActiveCloudRevision(null);
    });
    return () => cancelAnimationFrame(frameId);
  }, [accountUserId]);

  const refreshProjects = () => setProjects(listLocalProjects());

  const reportError = useCallback((error: unknown) => {
    const message =
      error instanceof ProjectStorageError || error instanceof Error
        ? error.message
        : "The project operation failed.";
    setStatus(message);
  }, []);

  const refreshCloudProjects = useCallback(async () => {
    if (!account.user) {
      setCloudProjects([]);
      return;
    }

    setCloudBusy(true);
    try {
      setCloudProjects(await listCloudProjects());
    } catch (error) {
      reportError(error);
    } finally {
      setCloudBusy(false);
    }
  }, [account.user, reportError]);

  useEffect(() => {
    if (!open) return;
    const frameId = requestAnimationFrame(() => {
      setProjects(listLocalProjects());
      setStatus("");
      if (account.user) void refreshCloudProjects();
      else setCloudProjects([]);
    });
    return () => cancelAnimationFrame(frameId);
  }, [open, account.user, refreshCloudProjects]);

  const findActiveDocument = (): ProjectDocument | undefined =>
    projects.find((project) => project.id === activeProjectId) ??
    cloudProjects.find((entry) => entry.project.id === activeProjectId)?.project;

  const handleSave = (saveAsCopy = false) => {
    try {
      const existing = saveAsCopy ? undefined : findActiveDocument();
      const saved = createProjectDocument(
        projectName,
        currentState,
        existing ? { id: existing.id, createdAt: existing.createdAt } : undefined,
      );
      storeLocalProjectDocument(saved);
      setActiveProjectId(saved.id);
      setProjectName(saved.name);
      const cloudMatch = cloudProjects.find((entry) => entry.project.id === saved.id);
      setActiveCloudRevision(cloudMatch?.revision ?? null);
      refreshProjects();
      setStatus(`Saved “${saved.name}” in this browser.`);
    } catch (error) {
      reportError(error);
    }
  };

  const handleCloudSave = async () => {
    if (!account.user) {
      setStatus("Sign in before saving a cloud project.");
      return;
    }

    setCloudBusy(true);
    setStatus("");
    try {
      const existing = findActiveDocument();
      const project = createProjectDocument(
        projectName,
        currentState,
        existing ? { id: existing.id, createdAt: existing.createdAt } : undefined,
      );
      const saved = await saveCloudProject(project, activeCloudRevision);

      let localStatus = "";
      try {
        storeLocalProjectDocument(saved.project);
        refreshProjects();
      } catch (error) {
        localStatus = ` ${error instanceof Error ? error.message : "The local copy could not be updated."}`;
      }

      setActiveProjectId(saved.project.id);
      setActiveCloudRevision(saved.revision);
      setProjectName(saved.project.name);
      await refreshCloudProjects();
      setStatus(`Saved “${saved.project.name}” to the cloud at revision ${saved.revision}.${localStatus}`);
    } catch (error) {
      reportError(error);
    } finally {
      setCloudBusy(false);
    }
  };

  const handleLoad = (project: ProjectDocument) => {
    setActiveProjectId(project.id);
    setProjectName(project.name);
    const cloudMatch = cloudProjects.find((entry) => entry.project.id === project.id);
    setActiveCloudRevision(cloudMatch?.revision ?? null);
    onLoad(project.editor);
    onOpenChange(false);
  };

  const handleLoadCloud = (entry: CloudProject) => {
    setActiveProjectId(entry.project.id);
    setActiveCloudRevision(entry.revision);
    setProjectName(entry.project.name);
    onLoad(entry.project.editor);
    onOpenChange(false);
  };

  const handleDelete = (project: ProjectDocument) => {
    try {
      deleteLocalProject(project.id);
      if (activeProjectId === project.id) {
        setActiveProjectId(null);
        setActiveCloudRevision(null);
        setProjectName("Untitled project");
      }
      refreshProjects();
      setStatus(`Deleted “${project.name}” from this browser.`);
    } catch (error) {
      reportError(error);
    }
  };

  const handleDeleteCloud = async (entry: CloudProject) => {
    setCloudBusy(true);
    setStatus("");
    try {
      await deleteCloudProject(entry.project.id);
      if (activeProjectId === entry.project.id) setActiveCloudRevision(null);
      await refreshCloudProjects();
      setStatus(`Deleted “${entry.project.name}” from the cloud.`);
    } catch (error) {
      reportError(error);
    } finally {
      setCloudBusy(false);
    }
  };

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    try {
      const imported = importLocalProject(await file.text());
      setActiveProjectId(imported.id);
      setActiveCloudRevision(null);
      setProjectName(imported.name);
      onLoad(imported.editor);
      onOpenChange(false);
    } catch (error) {
      reportError(error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl bg-card/90 backdrop-blur-xl border-white/[0.08] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FolderOpen className="h-4 w-4" />
            Projects
          </DialogTitle>
          <p className="text-sm text-muted-foreground">
            Browser projects work offline. Signed-in accounts can also synchronize projects through Supabase.
          </p>
        </DialogHeader>

        <div className="space-y-5">
          <div className="rounded-lg border border-white/[0.06] bg-background/40 p-3 space-y-3">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <HardDrive className="h-3.5 w-3.5" />
              {activeProjectId ? "Updating the active project" : "Saving a new project"}
            </div>
            <div className="flex gap-2 max-sm:flex-col">
              <Input
                value={projectName}
                onChange={(event) => setProjectName(event.target.value)}
                maxLength={80}
                aria-label="Project name"
                placeholder="Project name"
              />
              <Button onClick={() => handleSave(false)} disabled={!projectName.trim()}>
                <Save className="h-4 w-4" />
                {activeProjectId ? "Save local" : "Save current"}
              </Button>
              {activeProjectId && (
                <Button variant="outline" onClick={() => handleSave(true)}>
                  Save copy
                </Button>
              )}
              {account.user && (
                <Button onClick={handleCloudSave} disabled={cloudBusy || !projectName.trim()}>
                  <Cloud className="h-4 w-4" />
                  Save cloud
                </Button>
              )}
            </div>
          </div>

          <section className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <HardDrive className="h-4 w-4" />
                <h2 className="text-sm font-medium">This browser</h2>
              </div>
              <span className="text-xs text-muted-foreground">{projects.length}/30</span>
            </div>
            <div className="max-h-[30vh] overflow-y-auto rounded-lg border border-white/[0.06] divide-y divide-white/[0.06]">
              {projects.length === 0 ? (
                <div className="p-6 text-center text-sm text-muted-foreground">
                  No local projects yet.
                </div>
              ) : (
                projects.map((project) => (
                  <div key={project.id} className="flex items-center gap-3 p-3">
                    <button
                      type="button"
                      onClick={() => handleLoad(project)}
                      className="min-w-0 flex-1 text-left rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <div className="truncate text-sm font-medium">{project.name}</div>
                      <div className="text-xs text-muted-foreground">
                        Updated {formatUpdatedAt(project.updatedAt)}
                      </div>
                    </button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => downloadProjectDocument(project)}
                      title="Export project"
                      aria-label={`Export ${project.name}`}
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(project)}
                      title="Delete local project"
                      aria-label={`Delete local ${project.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Cloud className="h-4 w-4" />
                <h2 className="text-sm font-medium">Cloud</h2>
              </div>
              {account.user && (
                <Button variant="ghost" size="sm" onClick={refreshCloudProjects} disabled={cloudBusy}>
                  <RefreshCw className={`h-3.5 w-3.5 ${cloudBusy ? "animate-spin" : ""}`} />
                  Refresh
                </Button>
              )}
            </div>

            {!account.configured ? (
              <div className="rounded-lg border border-white/[0.06] p-4 text-sm text-muted-foreground">
                Cloud synchronization is disabled until Supabase environment variables are configured.
              </div>
            ) : account.loading ? (
              <div className="rounded-lg border border-white/[0.06] p-4 text-sm text-muted-foreground">
                Checking account session…
              </div>
            ) : !account.user ? (
              <div className="rounded-lg border border-white/[0.06] p-4 text-sm text-muted-foreground">
                Sign in with the account button to use cloud projects.
              </div>
            ) : (
              <div className="max-h-[30vh] overflow-y-auto rounded-lg border border-white/[0.06] divide-y divide-white/[0.06]">
                {cloudProjects.length === 0 ? (
                  <div className="p-6 text-center text-sm text-muted-foreground">
                    No cloud projects yet.
                  </div>
                ) : (
                  cloudProjects.map((entry) => (
                    <div key={entry.project.id} className="flex items-center gap-3 p-3">
                      <button
                        type="button"
                        onClick={() => handleLoadCloud(entry)}
                        className="min-w-0 flex-1 text-left rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <div className="truncate text-sm font-medium">{entry.project.name}</div>
                        <div className="text-xs text-muted-foreground">
                          Revision {entry.revision} · Updated {formatUpdatedAt(entry.project.updatedAt)}
                        </div>
                      </button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => downloadProjectDocument(entry.project)}
                        title="Export cloud project"
                        aria-label={`Export cloud ${entry.project.name}`}
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteCloud(entry)}
                        disabled={cloudBusy}
                        title="Delete cloud project"
                        aria-label={`Delete cloud ${entry.project.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))
                )}
              </div>
            )}
          </section>

          {status && (
            <p role="status" className="text-xs text-muted-foreground">
              {status}
            </p>
          )}
        </div>

        <DialogFooter className="sm:justify-between gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,.3dbaan.json,application/json"
            className="hidden"
            onChange={handleImport}
          />
          <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
            <Upload className="h-4 w-4" />
            Import project
          </Button>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
