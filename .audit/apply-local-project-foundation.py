from pathlib import Path


def replace_exact(path: str, old: str, new: str, count: int = 1) -> None:
    file = Path(path)
    text = file.read_text(encoding="utf-8")
    actual = text.count(old)
    if actual != count:
        raise SystemExit(f"{path}: expected {count} exact match(es), found {actual}")
    file.write_text(text.replace(old, new, count), encoding="utf-8")


replace_exact(
    "packages/web/src/components/pixel-editor.tsx",
    '''import { Button } from "@/components/ui/button";
import { Eraser, Paintbrush, RotateCcw } from "lucide-react";

interface PixelEditorProps {
  onSvgChange: (svg: string) => void;
}''',
    '''import { Button } from "@/components/ui/button";
import { Eraser, Paintbrush, RotateCcw } from "lucide-react";
import type { PixelGrid } from "@/lib/project-document";

interface PixelEditorProps {
  onSvgChange: (svg: string) => void;
  initialPixels?: PixelGrid | null;
  onPixelsChange?: (pixels: PixelGrid) => void;
}''',
)

replace_exact(
    "packages/web/src/components/pixel-editor.tsx",
    '''function createDefaultGrid(): boolean[][] {''',
    '''function createDefaultGrid(): PixelGrid {''',
)

replace_exact(
    "packages/web/src/components/pixel-editor.tsx",
    '''  return grid;
}

export function PixelEditor({ onSvgChange }: PixelEditorProps) {
  const [gridSize] = useState(16);
  const [pixels, setPixels] = useState<boolean[][]>(() => createDefaultGrid());''',
    '''  return grid;
}

function createInitialGrid(initialPixels?: PixelGrid | null): PixelGrid {
  if (
    initialPixels?.length === 16 &&
    initialPixels.every(
      (row) => row.length === 16 && row.every((cell) => typeof cell === "boolean"),
    )
  ) {
    return initialPixels.map((row) => [...row]);
  }
  return createDefaultGrid();
}

export function PixelEditor({
  onSvgChange,
  initialPixels,
  onPixelsChange,
}: PixelEditorProps) {
  const [gridSize] = useState(16);
  const [pixels, setPixels] = useState<PixelGrid>(() => createInitialGrid(initialPixels));''',
)

replace_exact(
    "packages/web/src/components/pixel-editor.tsx",
    '''  useEffect(() => {
    const svg = pixelsToSvg(pixels, gridSize);
    onSvgChange(svg);
  }, [pixels, gridSize, onSvgChange]);''',
    '''  useEffect(() => {
    const svg = pixelsToSvg(pixels, gridSize);
    onSvgChange(svg);
    onPixelsChange?.(pixels.map((row) => [...row]));
  }, [pixels, gridSize, onSvgChange, onPixelsChange]);''',
)

replace_exact(
    "packages/web/src/components/input-panel.tsx",
    '''import { PixelEditor } from "@/components/pixel-editor";
import { TextInput } from "@/components/text-input";''',
    '''import { PixelEditor } from "@/components/pixel-editor";
import { TextInput } from "@/components/text-input";
import type { PixelGrid, ProjectInputTab } from "@/lib/project-document";''',
)

replace_exact(
    "packages/web/src/components/input-panel.tsx",
    '''interface InputPanelProps {
  inputTab: string;
  onInputTabChange: (tab: string) => void;
  customSvg: string;
  onCustomSvgChange: (v: string) => void;
  onFileSvgChange: (svg: string) => void;
  onPixelSvgChange: (svg: string) => void;
  onTextSvgChange: (svg: string) => void;
  onTextChange?: (text: string) => void;
  onFontChange?: (font: string) => void;
  initialText?: string;
  initialFont?: string;
  droppedFile?: { name: string; content: string } | null;
}

const tabs = [''',
    '''interface InputPanelProps {
  inputTab: ProjectInputTab;
  onInputTabChange: (tab: ProjectInputTab) => void;
  customSvg: string;
  onCustomSvgChange: (v: string) => void;
  onFileSvgChange: (svg: string) => void;
  onPixelSvgChange: (svg: string) => void;
  onTextSvgChange: (svg: string) => void;
  onTextChange?: (text: string) => void;
  onFontChange?: (font: string) => void;
  initialText?: string;
  initialFont?: string;
  initialPixels?: PixelGrid | null;
  onPixelsChange?: (pixels: PixelGrid) => void;
  droppedFile?: { name: string; content: string } | null;
}

const tabs: Array<{
  value: ProjectInputTab;
  icon: typeof Pencil;
  label: string;
}> = [''',
)

replace_exact(
    "packages/web/src/components/input-panel.tsx",
    '''  initialText,
  initialFont,
  droppedFile,
}: InputPanelProps) {''',
    '''  initialText,
  initialFont,
  initialPixels,
  onPixelsChange,
  droppedFile,
}: InputPanelProps) {''',
)

replace_exact(
    "packages/web/src/components/input-panel.tsx",
    '''              <PixelEditor onSvgChange={onPixelSvgChange} />''',
    '''              <PixelEditor
                onSvgChange={onPixelSvgChange}
                initialPixels={initialPixels}
                onPixelsChange={onPixelsChange}
              />''',
)

replace_exact(
    "packages/web/src/app/page.tsx",
    '''import { Settings2, CodeXml, MessageCircle, Download } from "lucide-react";''',
    '''import { Settings2, CodeXml, MessageCircle, Download, FolderOpen } from "lucide-react";''',
)

replace_exact(
    "packages/web/src/app/page.tsx",
    '''import { GitHubStarBadge } from "@/components/github-star-badge";''',
    '''import { GitHubStarBadge } from "@/components/github-star-badge";
import { ProjectDialog } from "@/components/project-dialog";''',
)

replace_exact(
    "packages/web/src/app/page.tsx",
    '''import { DEFAULT_EXPORT_BASENAME, PRODUCT_DEMO_TEXT } from "@/lib/brand";''',
    '''import { DEFAULT_EXPORT_BASENAME, PRODUCT_DEMO_TEXT } from "@/lib/brand";
import type {
  PixelGrid,
  ProjectEditorState,
  ProjectInputTab,
} from "@/lib/project-document";''',
)

replace_exact(
    "packages/web/src/app/page.tsx",
    '''  const [pixelSvg, setPixelSvg] = useState("");
  const [textSvg, setTextSvg] = useState("");
  const [inputTab, setInputTab] = useState("draw");''',
    '''  const [pixelSvg, setPixelSvg] = useState("");
  const [pixelGrid, setPixelGrid] = useState<PixelGrid | null>(null);
  const [textSvg, setTextSvg] = useState("");
  const [lastActiveSvg, setLastActiveSvg] = useState("");
  const [inputTab, setInputTab] = useState<ProjectInputTab>("draw");''',
)

replace_exact(
    "packages/web/src/app/page.tsx",
    '''  const [feedbackOpen, setFeedbackOpen] = useState(false);''',
    '''  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [projectsOpen, setProjectsOpen] = useState(false);
  const [inputPanelKey, setInputPanelKey] = useState(0);''',
)

replace_exact(
    "packages/web/src/app/page.tsx",
    '''  const handleTextSvgChange = useCallback((svg: string) => {
    setTextSvg(svg);
  }, []);

  // Show SVG from the active tab.''',
    '''  const handleTextSvgChange = useCallback((svg: string) => {
    setTextSvg(svg);
  }, []);

  const handleProjectLoad = useCallback((project: ProjectEditorState) => {
    setCustomSvg(project.customSvg);
    setFileSvg(project.fileSvg);
    setPixelSvg(project.pixelSvg);
    setPixelGrid(project.pixelGrid);
    setTextSvg(project.textSvg);
    setLastActiveSvg(project.lastActiveSvg);
    setInputTab(project.inputTab);
    setDepth(project.depth);
    setSmoothness(project.smoothness);
    setColor(project.color);
    setBgColor(project.bgColor);
    setTextureUrl(project.textureUrl);
    setTextureSettings({ ...project.textureSettings });
    setMaterialSettings({ ...project.materialSettings });
    setCursorOrbit(project.cursorOrbit);
    setOrbitStrength(project.orbitStrength);
    setResetOnIdle(project.resetOnIdle);
    setResetDelay(project.resetDelay);
    setRotationX(project.rotationX);
    setRotationY(project.rotationY);
    setZoom(project.zoom);
    setAnimate(project.animate);
    setAnimateSpeed(project.animateSpeed);
    setAnimateReverse(project.animateReverse);
    setLightSettings({ ...project.lightSettings });
    setCurrentText(project.currentText);
    setCurrentFont(project.currentFont);
    setDroppedFile(
      project.fileSvg
        ? { name: "saved-project.svg", content: project.fileSvg }
        : null,
    );
    setControlsOpen(false);
    setTopPanel("toolbar");
    setInputPanelKey((key) => key + 1);
    setResetKey((key) => key + 1);
  }, []);

  // Show SVG from the active tab.''',
)

replace_exact(
    "packages/web/src/app/page.tsx",
    '''  const svgByTab: Record<string, string> = {''',
    '''  const svgByTab: Record<ProjectInputTab, string> = {''',
)

replace_exact(
    "packages/web/src/app/page.tsx",
    '''  const [lastActiveSvg, setLastActiveSvg] = useState("");
  if (tabSvg && tabSvg !== lastActiveSvg) {''',
    '''  if (tabSvg && tabSvg !== lastActiveSvg) {''',
)

replace_exact(
    "packages/web/src/app/page.tsx",
    '''  const activeSvg = tabSvg || lastActiveSvg;

  return (''',
    '''  const activeSvg = tabSvg || lastActiveSvg;
  const projectState: ProjectEditorState = {
    customSvg,
    fileSvg,
    pixelSvg,
    pixelGrid,
    textSvg,
    lastActiveSvg: activeSvg,
    inputTab,
    depth,
    smoothness,
    color,
    bgColor,
    textureUrl,
    textureSettings,
    materialSettings,
    cursorOrbit,
    orbitStrength,
    resetOnIdle,
    resetDelay,
    rotationX,
    rotationY,
    zoom,
    animate,
    animateSpeed,
    animateReverse,
    lightSettings,
    currentText,
    currentFont,
  };

  return (''',
)

replace_exact(
    "packages/web/src/app/page.tsx",
    '''          <InputPanel
            inputTab={inputTab}''',
    '''          <InputPanel
            key={inputPanelKey}
            inputTab={inputTab}''',
)

replace_exact(
    "packages/web/src/app/page.tsx",
    '''            initialText={currentText}
            initialFont={currentFont}
            droppedFile={droppedFile}''',
    '''            initialText={currentText}
            initialFont={currentFont}
            initialPixels={pixelGrid}
            onPixelsChange={setPixelGrid}
            droppedFile={droppedFile}''',
)

replace_exact(
    "packages/web/src/app/page.tsx",
    '''      <div className={`pointer-events-auto absolute top-5 right-5 flex gap-2 ${topPanel === "settings" ? "z-[60]" : "z-[8]"}`}>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setFeedbackOpen(true)}''',
    '''      <div className={`pointer-events-auto absolute top-5 right-5 flex gap-2 ${topPanel === "settings" ? "z-[60]" : "z-[8]"}`}>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setProjectsOpen(true)}
              className="rounded-full bg-card/70 backdrop-blur-xl border border-white/[0.06] shadow-[0_8px_32px_oklch(0_0_0/0.4)] h-10 w-10"
            >
              <FolderOpen className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom">Projects</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setFeedbackOpen(true)}''',
)

replace_exact(
    "packages/web/src/app/page.tsx",
    '''      {/* Feedback widget */}
      <Freedback storage="email" open={feedbackOpen} onOpenChange={setFeedbackOpen} hideButton />''',
    '''      {/* Local project manager */}
      <ProjectDialog
        open={projectsOpen}
        onOpenChange={setProjectsOpen}
        currentState={projectState}
        onLoad={handleProjectLoad}
      />

      {/* Feedback widget */}
      <Freedback storage="email" open={feedbackOpen} onOpenChange={setFeedbackOpen} hideButton />''',
)

print("Applied exact local project foundation.")
