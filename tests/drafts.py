"""Run the full browser suite in an isolated build without changing the Pages site."""

import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

with tempfile.TemporaryDirectory() as directory:
    preview = Path(directory)
    for folder in ("web", "lessons", "labs", "publishing"):
        shutil.copytree(
            folder, preview / folder, ignore=shutil.ignore_patterns("*.local.*")
        )
    for name in ("about.html", "package.json"):
        shutil.copy(name, preview / name)
    (preview / "node_modules").symlink_to(
        Path("node_modules").resolve(), target_is_directory=True
    )
    ids = sorted(p.name[:2] for p in Path("lessons").glob("[0-9][0-9]-*.js"))
    (preview / "published.json").write_text(json.dumps(ids))
    subprocess.run(["node", "web/build.mjs"], cwd=preview, check=True)
    subprocess.run(
        [sys.executable, str(Path("tests/browser.py").resolve())],
        cwd=preview,
        check=True,
        env={**os.environ, "COURSE_URL": "", "ALL_LESSONS_PREVIEW": "1"},
    )
