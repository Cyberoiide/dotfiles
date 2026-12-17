#!/usr/bin/env python3
"""Create a clay episode with local renderers, or change only its style pin."""
import argparse
import json
from pathlib import Path
import shutil
import tempfile

ASSETS = Path(__file__).resolve().parent / "assets/clay"
KIT = Path.home() / "videos/shorts/confessions/_kit"
PIN = "clay-style.json"
ALIASES = {
    "V1": ("v1", "classic", "old", "original", "old clay style", "old clay animation style", "original clay style", "old clay"),
    "V2": ("v2", "d", "deadpan", "new", "new clay style", "new clay animation style", "d / deadpan"),
}
BASE = ("package.json", "package-lock.json", "tsconfig.json", "eslint.config.mjs",
        "remotion.config.ts", ".gitignore", "src/index.ts", "scripts")


def resolve(request):
    name = " ".join(request.casefold().split())
    for version, aliases in ALIASES.items():
        if name in aliases:
            return version
    raise ValueError(f"Unknown clay style {request!r}. Available versions: {', '.join(ALIASES)}")


def select(project, request):
    version = resolve(request)
    pin = project / PIN
    if pin.is_symlink() or not pin.is_file():
        raise ValueError("This episode has no local style pin. Leave it intact and start a new copy.")
    current = json.loads(pin.read_text())
    if (not isinstance(current, dict) or not isinstance(current.get("version"), str)
            or current["version"] not in ALIASES or not isinstance(current.get("available"), list)
            or current["version"] not in current["available"]):
        raise ValueError("Unrecognized clay style pin. Check this project's skill release.")
    if version not in current["available"]:
        raise ValueError(f"{version} is not installed in this episode.")
    if current["version"] != version:
        current["version"] = version
        with tempfile.NamedTemporaryFile(mode="w", dir=project, delete=False) as out:
            json.dump(current, out, indent=2)
            out.write("\n")
        Path(out.name).replace(pin)
    return version


def create(project, request, kit=KIT):
    version = resolve(request)
    if project.exists() or project.is_symlink():
        raise FileExistsError(f"Destination exists: {project}. Use 'use' on a pinned project.")
    if project.resolve().is_relative_to(kit.resolve()):
        raise ValueError("Keep the template separate from episodes.")
    project.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=project.parent) as tmp:
        stage = Path(tmp)
        for name in BASE:
            src, dst = kit / name, stage / name
            dst.parent.mkdir(parents=True, exist_ok=True)
            if name == "scripts":
                shutil.copytree(src, dst, ignore=shutil.ignore_patterns("__pycache__", "*.pyc"))
            else:
                shutil.copy2(src, dst)
        for name in ("public", "out"):
            (stage / name).mkdir()
        # Copy the released renderers, never the moving kit's current character.
        shutil.copytree(ASSETS / "v1", stage / "src", dirs_exist_ok=True)
        shutil.copytree(ASSETS / "v2", stage / "src/v2")
        shutil.copy2(ASSETS / "Story.tsx", stage / "src/Story.tsx")
        (stage / PIN).write_text(json.dumps({"version": version, "available": list(ALIASES)}, indent=2) + "\n")
        stage.rename(project)
    return version


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("operation", choices=("new", "use"))
    parser.add_argument("style", help="V1 / classic / old, or V2 / D / deadpan")
    parser.add_argument("project", type=Path)
    args = parser.parse_args()
    try:
        version = (create if args.operation == "new" else select)(args.project, args.style)
    except (OSError, ValueError) as error:
        parser.error(str(error))
    print(f"{args.project}: clay {version}")
