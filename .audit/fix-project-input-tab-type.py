from pathlib import Path

path = Path("packages/web/src/components/input-panel.tsx")
text = path.read_text(encoding="utf-8")
old = '  const handleTabClick = (value: string) => {'
new = '  const handleTabClick = (value: ProjectInputTab) => {'
actual = text.count(old)
if actual != 1:
    raise SystemExit(f"{path}: expected 1 exact match, found {actual}")
path.write_text(text.replace(old, new, 1), encoding="utf-8")
print("Aligned input tab handler type.")
