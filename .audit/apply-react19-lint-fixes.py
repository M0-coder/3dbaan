from pathlib import Path


def replace_exact(path: str, old: str, new: str, count: int = 1) -> None:
    file = Path(path)
    text = file.read_text(encoding="utf-8")
    actual = text.count(old)
    if actual != count:
        raise SystemExit(
            f"{path}: expected {count} exact match(es), found {actual}"
        )
    file.write_text(text.replace(old, new, count), encoding="utf-8")


replace_exact(
    "packages/web/src/components/controls-panel.tsx",
    '''  useEffect(() => {
    const generated: Record<string, string> = {};
    texturePresets.forEach((preset) => {
      generated[preset.name] = preset.generate();
    });
    setPreviews(generated);
  }, []);''',
    '''  useEffect(() => {
    const frameId = requestAnimationFrame(() => {
      const generated: Record<string, string> = {};
      texturePresets.forEach((preset) => {
        generated[preset.name] = preset.generate();
      });
      setPreviews(generated);
    });

    return () => cancelAnimationFrame(frameId);
  }, []);''',
)

replace_exact(
    "packages/web/src/components/export-bar.tsx",
    '''  const autoStopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);''',
    '''  const autoStopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [hasAutoStopTimer, setHasAutoStopTimer] = useState(false);''',
)
replace_exact(
    "packages/web/src/components/export-bar.tsx",
    '''    if (autoStopTimerRef.current) {
      clearTimeout(autoStopTimerRef.current);
      autoStopTimerRef.current = null;
    }
    mediaRecorderRef.current?.stop();''',
    '''    if (autoStopTimerRef.current) {
      clearTimeout(autoStopTimerRef.current);
      autoStopTimerRef.current = null;
    }
    setHasAutoStopTimer(false);
    mediaRecorderRef.current?.stop();''',
)
replace_exact(
    "packages/web/src/components/export-bar.tsx",
    '''        if (autoStopMs) {
          autoStopTimerRef.current = setTimeout(() => {
            stopRecording();
          }, autoStopMs);
        }''',
    '''        if (autoStopMs) {
          setHasAutoStopTimer(true);
          autoStopTimerRef.current = setTimeout(() => {
            stopRecording();
          }, autoStopMs);
        } else {
          setHasAutoStopTimer(false);
        }''',
)
replace_exact(
    "packages/web/src/components/export-bar.tsx",
    '''            {autoStopTimerRef.current && cycleSec && videoCycles''',
    '''            {hasAutoStopTimer && cycleSec && videoCycles''',
)

replace_exact(
    "packages/web/src/components/freedback/index.tsx",
    '''import React, { useState, useEffect } from 'react';''',
    '''import React, { useState } from 'react';''',
)
replace_exact(
    "packages/web/src/components/freedback/index.tsx",
    '''  const [isOpen, setIsOpen] = useState(false);

  // Sync external open prop to internal state
  useEffect(() => {
    if (open !== undefined) setIsOpen(open);
  }, [open]);
  const [step, setStep] = useState<Step>(1);
  const [sentiment, setSentiment] = useState<Sentiment | null>(null);
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sync external open state
  useEffect(() => {
    if (open !== undefined) {
      setIsOpen(open);
    }
  }, [open]);''',
    '''  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const isOpen = open ?? uncontrolledOpen;
  const handleOpenChange = (nextOpen: boolean) => {
    if (open === undefined) {
      setUncontrolledOpen(nextOpen);
    }
    onOpenChange?.(nextOpen);
  };
  const [step, setStep] = useState<Step>(1);
  const [sentiment, setSentiment] = useState<Sentiment | null>(null);
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);''',
)
replace_exact(
    "packages/web/src/components/freedback/index.tsx",
    '''                setIsOpen(true);
                onOpenChange?.(true);''',
    '''                handleOpenChange(true);''',
)
replace_exact(
    "packages/web/src/components/freedback/index.tsx",
    '''          <Dialog open={isOpen} onOpenChange={(v) => { setIsOpen(v); onOpenChange?.(v); }}>''',
    '''          <Dialog open={isOpen} onOpenChange={handleOpenChange}>''',
)

replace_exact(
    "packages/web/src/components/input-panel.tsx",
    '''  useEffect(() => {
    if (window.innerWidth < 768) setExpanded(false);
  }, []);''',
    '''  useEffect(() => {
    const frameId = requestAnimationFrame(() => {
      if (window.innerWidth < 768) setExpanded(false);
    });

    return () => cancelAnimationFrame(frameId);
  }, []);''',
)
replace_exact(
    "packages/web/src/components/input-panel.tsx",
    '''  useEffect(() => {
    if (droppedFile) {
      setUploadedFileName(droppedFile.name);
      setUploadedSvgContent(droppedFile.content);
      setExpanded(true);
    }
  }, [droppedFile]);''',
    '''  useEffect(() => {
    if (!droppedFile) return;

    const frameId = requestAnimationFrame(() => {
      setUploadedFileName(droppedFile.name);
      setUploadedSvgContent(droppedFile.content);
      setExpanded(true);
    });

    return () => cancelAnimationFrame(frameId);
  }, [droppedFile]);''',
)

replace_exact(
    "packages/web/src/components/text-input.tsx",
    '''  const [loadedFont, setLoadedFont] = useState<opentype.Font | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fontDef = FONTS.find((f) => f.name === fontName);
    if (!fontDef) return;
    // Check cache synchronously first — no loading flash if already preloaded
    const cached = fontCache.get(fontDef.name);
    if (cached) {
      setLoadedFont(cached);
      setLoading(false);
      return;
    }
    setLoading(true);
    loadFont(fontDef.name, fontDef.url)
      .then((font) => {
        setLoadedFont(font);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Font load failed:", err);
        setLoading(false);
      });
  }, [fontName]);''',
    '''  const [fontState, setFontState] = useState<{
    name: string;
    font: opentype.Font | null;
    loading: boolean;
  }>({ name: "", font: null, loading: true });
  const loadedFont = fontState.name === fontName ? fontState.font : null;
  const loading = fontState.name !== fontName || fontState.loading;

  useEffect(() => {
    const fontDef = FONTS.find((f) => f.name === fontName);
    if (!fontDef) return;

    let cancelled = false;
    const cached = fontCache.get(fontDef.name);
    const fontPromise = cached
      ? Promise.resolve(cached)
      : loadFont(fontDef.name, fontDef.url);

    fontPromise
      .then((font) => {
        if (!cancelled) {
          setFontState({ name: fontDef.name, font, loading: false });
        }
      })
      .catch((err) => {
        console.error("Font load failed:", err);
        if (!cancelled) {
          setFontState({ name: fontDef.name, font: null, loading: false });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [fontName]);''',
)

print("Applied exact React 19 lint fixes.")
