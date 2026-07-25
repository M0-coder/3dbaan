from pathlib import Path


def replace_or_confirm(path: str, old: str, new: str) -> None:
    file = Path(path)
    text = file.read_text(encoding="utf-8")
    if new in text:
        if old in text:
            raise SystemExit(f"{path}: both old and new forms are present")
        return
    count = text.count(old)
    if count != 1:
        raise SystemExit(f"{path}: expected one exact old form, found {count}")
    file.write_text(text.replace(old, new, 1), encoding="utf-8")


replace_or_confirm(
    "packages/web/src/app/page.tsx",
    'import { ProjectDialog } from "@/components/project-dialog";',
    'import { ProjectDialog } from "@/components/project-dialog";\nimport { AccountDialog } from "@/components/account-dialog";',
)

replace_or_confirm(
    "packages/web/src/app/page.tsx",
    '''      <div className={`pointer-events-auto absolute top-5 right-5 flex gap-2 ${topPanel === "settings" ? "z-[60]" : "z-[8]"}`}>
        <Tooltip>''',
    '''      <div className={`pointer-events-auto absolute top-5 right-5 flex gap-2 ${topPanel === "settings" ? "z-[60]" : "z-[8]"}`}>
        <AccountDialog />
        <Tooltip>''',
)

replace_or_confirm(
    "packages/web/src/components/account-dialog.tsx",
    '        redirectTo: `${window.location.origin}/auth/update-password`,',
    '        redirectTo: `${window.location.origin}/auth/callback?next=/auth/update-password`,',
)

replace_or_confirm(
    "packages/web/src/components/project-dialog.tsx",
    '''  ProjectStorageError,
  saveLocalProject,
  storeLocalProjectDocument,''',
    '''  ProjectStorageError,
  storeLocalProjectDocument,''',
)

replace_or_confirm(
    "packages/web/src/components/project-dialog.tsx",
    '''  const reportError = (error: unknown) => {
    const message =
      error instanceof ProjectStorageError || error instanceof Error
        ? error.message
        : "The project operation failed.";
    setStatus(message);
  };''',
    '''  const reportError = useCallback((error: unknown) => {
    const message =
      error instanceof ProjectStorageError || error instanceof Error
        ? error.message
        : "The project operation failed.";
    setStatus(message);
  }, []);''',
)

replace_or_confirm(
    "packages/web/src/components/project-dialog.tsx",
    '  }, [account.user]);',
    '  }, [account.user, reportError]);',
)

replace_or_confirm(
    "packages/web/src/components/project-dialog.tsx",
    '''  const fileInputRef = useRef<HTMLInputElement>(null);

  const refreshProjects = () => setProjects(listLocalProjects());''',
    '''  const fileInputRef = useRef<HTMLInputElement>(null);
  const accountUserId = account.user?.id ?? null;

  useEffect(() => {
    const frameId = requestAnimationFrame(() => {
      setActiveCloudRevision(null);
    });
    return () => cancelAnimationFrame(frameId);
  }, [accountUserId]);

  const refreshProjects = () => setProjects(listLocalProjects());''',
)

replace_or_confirm(
    "packages/web/src/components/project-dialog.tsx",
    '''  const handleSave = (saveAsCopy = false) => {
    try {
      const saved = saveLocalProject(
        projectName,
        currentState,
        saveAsCopy ? undefined : activeProjectId ?? undefined,
      );
      setActiveProjectId(saved.id);
      setProjectName(saved.name);
      const cloudMatch = cloudProjects.find((entry) => entry.project.id === saved.id);
      setActiveCloudRevision(cloudMatch?.revision ?? null);
      refreshProjects();
      setStatus(`Saved “${saved.name}” in this browser.`);
    } catch (error) {
      reportError(error);
    }
  };''',
    '''  const handleSave = (saveAsCopy = false) => {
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
  };''',
)

print("Cloud account integration patches are synchronized.")
