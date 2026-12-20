"""Add the directory to an existing Helm repository without rewriting its index."""
import json
from pathlib import Path
import shutil
import sys
from urllib.parse import urlsplit

import yaml


def build(site):
    index = yaml.safe_load((site / "index.yaml").read_text())
    # Helm writes newest versions first. Preserve that order, including prereleases.
    entries = index["entries"] or {}
    for name, releases in entries.items():
        if not releases:
            raise ValueError(f"No releases for {name}")
        for release in releases:
            url = urlsplit(release["urls"][0])
            if url.scheme not in ("", "https", "http"):
                raise ValueError(f"Invalid archive URL for {name}")
            if not url.scheme and not url.netloc and not (site / url.path).is_file():
                raise FileNotFoundError(url.path)
    shutil.copytree(Path(__file__).resolve().parents[1] / "directory", site, dirs_exist_ok=True)
    (site / "charts.json").write_text(json.dumps(entries, default=str))


if __name__ == "__main__":
    build(Path(sys.argv[1]))
