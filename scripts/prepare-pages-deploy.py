"""Keep branch builds in gh-pages, then assemble one Pages site (stdlib only)."""
import hashlib
import json
import pathlib
import re
import runpy
import shutil
import sys

BRANCHES = ("main", "dev", "test")
MAX_SITE_BYTES = 1024 ** 3
MAX_GIT_FILE_BYTES = 100 * 1024 ** 2
package_mobile = runpy.run_path(str(pathlib.Path(__file__).with_name("mobile-assets.py")))["package"]


def files(root):
    entries = list(root.rglob("*"))
    if any(p.is_symlink() or ".git" in p.relative_to(root).parts for p in entries):
        raise ValueError("Pages builds must not contain symlinks or Git metadata")
    return [p for p in entries if p.is_file()]


def unpublished_art(directory, names):
    # Exclude unused authoring layers from runtime bundles, including saved previews.
    parts = pathlib.Path(directory).parts
    if len(parts) >= 5 and parts[-5] == "games" and parts[-3:] == ("assets", "journey", "layers"):
        return {f"source-{name}.png" for name in ("cafe", "foreground", "meadow", "oldtown", "pagodas", "pier", "village")}
    return set()


# Only these Creator 3.8.8 System.register([]) modules and their dynamic
# imports have been checked. Never trust a short filename hash alone.
# (import-map id, engine id, SHA-256 of the complete engine)
DEV_CREATOR_ENGINES = (
    ("11da7", "26d84", "a998741f445714d35b27af4e6ea004a16bac5f7d617d17bca27dbb41ea4c6611"),
    ("420c2", "552b3", "21c7c5bbc9939d54edc4cc254998c64b736e149675ca2ae869f87b095a468639"),
    ("1c500", "4e18a", "9697c62855880d052ae71529a9a618b9e98f2b56654cf07f4be80463085fd8fc"),
)


def share_dev_engines(dev):
    # Change only the assembled dev site. Keep every standalone build
    # complete in gh-pages, including its original map and engine.
    for map_id, engine_id, digest in DEV_CREATOR_ENGINES:
        mapping = f"src/import-map.{map_id}.json"
        engine = f"cocos-js/cc.{engine_id}.js"
        imports = ('{"imports":{"cc":"./../' + engine + '"}}').encode()
        tag = f'<script src="{mapping}" type="systemjs-importmap" charset="utf-8">'.encode()
        matches = []
        for entry in sorted((dev / "games").glob("*/index.html")):
            game = entry.parent
            if not (game / mapping).is_file() or (game / mapping).read_bytes() != imports:
                continue
            html = entry.read_bytes()
            if html.count(tag) != 1 or b"<base" in html.lower() or engine.encode() in html:
                continue
            script = game / engine
            if script.is_file() and hashlib.sha256(script.read_bytes()).hexdigest() == digest:
                matches.append(entry)
        if len(matches) < 2:
            continue

        shared = dev / "shared-cocos" / digest
        shared.mkdir(parents=True, exist_ok=False)
        (shared / engine).parent.mkdir()
        shutil.copy2(matches[0].parent / engine, shared / engine)

        # The engine imports ../src/chunks relative to *its own* URL.
        # Resolve that prefix back to each game's src directory. Give the
        # new map a fresh URL so a cached pre-sharing map cannot win.
        prefix = f"./../../../shared-cocos/{digest}/"
        payload = json.dumps({"imports": {"cc": prefix + engine, prefix + "src/": "./"}}).encode()
        new_map = f"src/import-map.{hashlib.sha256(payload).hexdigest()[:16]}.json"
        for entry in matches:
            with (entry.parent / new_map).open("xb") as output:
                output.write(payload)
            new_tag = tag.replace(mapping.encode(), new_map.encode())
            entry.write_bytes(entry.read_bytes().replace(tag, new_tag))
            (entry.parent / mapping).unlink()
            (entry.parent / engine).unlink()
        print(f"Pages dev: {len(matches)} games share {engine} ({digest})")


def prepare(source, state, site, branch, sha):
    if branch not in BRANCHES or not re.fullmatch(r"[0-9a-f]{40}", sha):
        raise ValueError("Expected main/dev/test and a full commit SHA")
    source, state, site = (pathlib.Path(p).resolve() for p in (source, state, site))
    roots = (source, state, site)
    if any(a == b or a in b.parents or b in a.parents for i, a in enumerate(roots) for b in roots[i + 1:]):
        raise ValueError("Build, state and site directories must not overlap")
    if not (source / "index.html").is_file():
        raise ValueError("Missing build index.html")
    if any((source / name).exists() for name in ("dev", "test", "deployment.json")):
        raise ValueError("Build uses reserved environment paths")
    if branch != "main" and not (state / "main/index.html").is_file():
        raise ValueError("Publish main first to preserve the production site")
    build_files = files(source)
    for name in BRANCHES:
        if (state / name).is_symlink():
            raise ValueError("Environment directory must not be a symlink")
        if (state / name).exists():
            files(state / name)
            if not (state / name / "index.html").is_file():
                raise ValueError(f"Missing saved {name} index.html")
    if any(p.stat().st_size >= MAX_GIT_FILE_BYTES for p in build_files if p.relative_to(source).parts[0] != "mobile"):
        raise ValueError("A Pages build file exceeds Git's 100 MiB limit")

    target = state / branch
    if target.exists():
        shutil.rmtree(target)
    target.mkdir(parents=True)
    # The native updater follows production; never store its >100 MiB ZIP in Git.
    for entry in source.iterdir():
        if entry.name != "mobile":
            destination = target / entry.name
            shutil.copytree(entry, destination) if entry.is_dir() else shutil.copy2(entry, destination)
    (target / "deployment.json").write_text(
        json.dumps({"branch": branch, "sha": sha}) + "\n", encoding="utf-8"
    )

    if site.exists():
        shutil.rmtree(site)
    shutil.copytree(state / "main", site, ignore=unpublished_art)
    # Package before adding previews so Android keeps downloading only production.
    package_mobile(site)
    for name in ("dev", "test"):
        if (state / name).exists():
            shutil.copytree(state / name, site / name, ignore=unpublished_art)
    share_dev_engines(site / "dev")
    size = sum(p.stat().st_size for p in files(site))
    if size > MAX_SITE_BYTES:
        raise ValueError(f"Combined Pages site exceeds 1 GiB: {size} bytes")
    print(f"Pages {branch}@{sha}: {size} bytes including all saved environments")


if __name__ == "__main__":
    prepare(*sys.argv[1:])
