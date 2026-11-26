"""Package the Firefox edition as dist/omnibar-firefox.zip from the shared dock files."""

from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
SHARED = ("sidebar.css", "sidebar.js", "theme.js", "icons", "fonts", "LICENSE")
OWN = ("manifest.json", "background.js", "firefox.js")
TAG = '<script src="sidebar.js"></script>'

html = (ROOT / "sidebar.html").read_text(encoding="utf-8")
if TAG not in html:
    raise SystemExit(f"sidebar.html no longer contains {TAG}")

target = ROOT / "dist" / "omnibar-firefox.zip"
target.parent.mkdir(exist_ok=True)
with ZipFile(target, "w", ZIP_DEFLATED) as archive:
    for base, names in ((ROOT, SHARED), (HERE, OWN)):
        for name in names:
            path = base / name
            for file in sorted(path.rglob("*")) if path.is_dir() else [path]:
                if file.is_file():
                    archive.write(file, file.relative_to(base).as_posix())
    archive.writestr("sidebar.html", html.replace(TAG, f'{TAG}\n  <script src="firefox.js"></script>'))
print(f"Built {target}")
