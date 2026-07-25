"use client";

import { useEffect, useRef, useState } from "react";
import {
  Download,
  FolderOpen,
  HardDrive,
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
import type { ProjectDocument, ProjectEditorState } from "@/lib/project-document";
import {
  deleteLocalProject,
  downloadProjectDocument,
  importLocalProject,
  listLocalProjects,
  ProjectStorageError,
  saveLocalProject,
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
  const [projects, setProjects] = useState<ProjectDocument[]>([]);
  const [projectName, setProjectName] = useState("Untitled project");
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [status, setStatus] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const frameId = requestAnimationFrame(() => {
      setProjects(listLocalProjects());
      setStatus("");
    });
    return () => cancelAnimationFrame(frameId);
  }, [open]);

  const refreshProjects = () => setProjects(listLocalProjects());

  const reportError = (error: unknown) => {
    const message =
      error instanceof ProjectStorageError || error instanceof Error
        ? error.message
        : "The project operation failed.";
    setStatus(message);
  };

  const handleSave = (saveAsCopy = false) => {
    try {
      const saved = saveLocalProject(
        projectName,
        currentState,
        saveAsCopy ? undefined : activeProjectId ?? undefined,
      );
      setActiveProjectId(saved.id);
      setProjectName(saved.name);
      refreshProjects();
      setStatus(`Saved “${saved.name}” in this browser.`);
    } catch (error) {
      reportError(error);
    }
  };

  const handleLoad = (project: ProjectDocument) => {
    setActiveProjectId(project.id);
    setProjectName(project.name);
    onLoad(project.editor);
    onOpenChange(false);
  };

  const handleDelete = (project: ProjectDocument) => {
    try {
      deleteLocalProject(project.id);
      if (activeProjectId === project.id) {
        setActiveProjectId(null);
        setProjectName("Untitled project");
      }
      refreshProjects();
      setStatus(`Deleted “${project.name}” from this browser.`);
    } catch (error) {
      reportError(error);
    }
  };

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    try {
      const imported = importLocalProject(await file.text());
      setActiveProjectId(imported.id);
      setProjectName(imported.name);
      refreshProjects();
      setStatus(`Imported “${imported.name}”.`);
    } catch (error) {
      reportError(error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl bg-card/90 backdrop-blur-xl border-white/[0.08]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FolderOpen className="h-4 w-4" />
            Projects
          </DialogTitle>
          <p className="text-sm text-muted-foreground">
            Projects are stored only in this browser. Export a project file to move it
            between devices or keep a backup.
          </p>
        </DialogHeader>

        <div className="space-y-4">
          <div className="rounded-lg border border-white/[0.06] bg-background/40 p-3 space-y-3">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <HardDrive className="h-3.5 w-3.5" />
              {activeProjectId ? "Updating a loaded local project" : "Saving a new local project"}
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
                {activeProjectId ? "Save changes" : "Save current"}
              </Button>
              {activeProjectId && (
                <Button variant="outline" onClick={() => handleSave(true)}>
                  Save copy
                </Button>
              )}
            </div>
          </div>

          <div className="max-h-[42vh] overflow-y-auto rounded-lg border border-white/[0.06] divide-y divide-white/[0.06]">
            {projects.length === 0 ? (
              <div className="p-8 text-center text-sm text-muted-foreground">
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
                    title="Delete project"
                    aria-label={`Delete ${project.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))
            )}
          </div>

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
