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


# These standalone games use the same named-export ESM engine. The reviewed
# loaders request no relative script packages. A different loader or engine
# needs its own copy until its imports have been checked.
DEV_WEB_RUNTIME = {
    "cc.js": "fffa27f1b13fa7e9385f39d3d6bd6fd8fec8a820d86db7aae77e1133ba521495",
    "LICENSE": "e8799a9198184e8cc31e45e66521b1cca52f9099a932de7a56abb9d212311318",
    "provenance.json": "57cf4abc6a2c5f91c2dea96e49f5a828ab6a75aae1ffcd3bf22cd01c07617e6a",
}
DEV_WEB_LOADERS = {
    "ball-roguelite": ("vendor/cocos/bootstrap.mjs", "613189bb5ec89d9cadff0fccde5456ebf58b23b4eea5de6067c08c4cc6a42daa"),
    "flick-arena": ("src/cocos-runtime.mjs", "543bef17503ef469438b92c12335dea1826b17d41bec316972ddc9a9c91fc48b"),
    "porcelain-puzzle": ("vendor/cocos/bootstrap.mjs", "fda75505b3c9fec6e47b5cfc20521812b1aa793f5d7c53ef54250c00e0b6f4b1"),
    "waterline-station": ("vendor/cocos/bootstrap.mjs", "f2ffe66639676fb1a7f7b16ce28594640327c152f7d756f1557572a7df8e160b"),
}


def share_dev_web_runtime(dev):
    def matches(file, expected):
        return file.is_file() and hashlib.sha256(file.read_bytes()).hexdigest() == expected

    copies = []
    for game, (loader, expected) in DEV_WEB_LOADERS.items():
        root = dev / "games" / game
        folder = root / "vendor/cocos"
        if matches(root / loader, expected) and all(
            matches(folder / name, digest) for name, digest in DEV_WEB_RUNTIME.items()
        ):
            copies.append(folder)
    if len(copies) < 2:
        return

    digest = DEV_WEB_RUNTIME["cc.js"]
    shared = dev / "shared-cocos" / digest
    shared.mkdir(parents=True, exist_ok=False)
    for name in DEV_WEB_RUNTIME:
        shutil.copy2(copies[0] / name, shared / name)
    # Retain the module URL for cached bootstraps and direct runtime imports.
    bridge = f'export * from "../../../../shared-cocos/{digest}/cc.js";\n'.encode()
    for folder in copies:
        (folder / "cc.js").write_bytes(bridge)
    print(f"Pages dev: {len(copies)} games share the ESM engine ({digest})")


def omit_dev_bund_native_mirror(site):
    # prepare-standalone-games copies these old models for native previews.
    # Their asset base is /games/travel-bund/, even for a dev Web build.
    production = site / "games/travel-bund"
    preview = site / "dev/games/travel-bund"
    required = (
        "index.html", "roll/visitors.jpg", "city-data.json",
        "world/world.json", "life/street-life.glb",
    )
    if not all((preview / name).is_file() for name in required) or (preview / "draco").exists():
        return
    scripts = [p for p in files(preview) if p.suffix in (".js", ".mjs")]
    if not scripts or any(
        re.search(rb"\.glb\b|world\.json|\b(?:world|life)/", file.read_bytes(), re.I)
        for file in [preview / "index.html", *scripts]
    ):
        return

    # Keep the whole set if the production copy is missing or different.
    # Only the assembled preview is trimmed. Saved branch builds stay complete.
    models = [preview / "world/world.json", preview / "life/street-life.glb"]
    models.extend((preview / "world").glob("*.glb"))
    for model in models:
        original = production / model.relative_to(preview)
        if not model.is_file() or not original.is_file() or model.read_bytes() != original.read_bytes():
            return
    for model in models:
        model.unlink()
    print(f"Pages dev: omitted {len(models)} duplicate travel-bund native files")


DEV_LOCAL_VOICE_BANKS = 768


def share_dev_voice_banks(dev):
    # The game orders its content-addressed banks by study frequency. Retain
    # the hot set in dev, and all original files in the saved branch snapshot.
    game = dev / "games/letters-words2"
    reader = game / "voyage/reading-bank.js"
    if not reader.is_file() or b'ciyu-dev-banks' not in reader.read_bytes():
        return
    revision = json.loads((dev / "deployment.json").read_bytes())
    sha = revision["sha"]
    if revision["branch"] != "dev" or not re.fullmatch(r"[0-9a-f]{40}", sha):
        raise ValueError("Invalid dev voice bank revision")
    manifest = (game / "voyage/web-banks.js").read_text(encoding="utf-8")
    banks = json.loads(manifest.partition("export default ")[2].strip().removesuffix(";"))
    keep = DEV_LOCAL_VOICE_BANKS
    if len(banks) <= keep:
        return
    folder = game / "assets/voice-banks"
    verified = set()
    for digest, entries in banks:
        if not re.fullmatch(r"[0-9a-f]{64}", digest) or digest in verified:
            raise ValueError("Invalid dev voice bank name")
        data = (folder / (digest + ".bin")).read_bytes()
        if len(data) != sum(length for _, length in entries) or hashlib.sha256(data).hexdigest() != digest:
            raise ValueError("Invalid dev voice bank content")
        verified.add(digest)
    entry = game / "index.html"
    html = entry.read_bytes()
    if html.count(b"<head>") != 1 or b'ciyu-dev-banks' in html:
        raise ValueError("Unexpected dev voice bank entry")
    # Use the saved dev revision even when a later main/test push assembles
    # the site. The original offline kit and all signed modules stay intact.
    tag = f'<meta name="ciyu-dev-banks" content="{sha}:{keep}">'.encode()
    entry.write_bytes(html.replace(b"<head>", b"<head>" + tag))
    for digest, _ in banks[keep:]:
        (folder / (digest + ".bin")).unlink()
    print(f"Pages dev: {keep} local and {len(banks) - keep} on-demand voice banks")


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
    share_dev_web_runtime(site / "dev")
    omit_dev_bund_native_mirror(site)
    share_dev_voice_banks(site / "dev")
    size = sum(p.stat().st_size for p in files(site))
    if size > MAX_SITE_BYTES:
        raise ValueError(f"Combined Pages site exceeds 1 GiB: {size} bytes")
    print(f"Pages {branch}@{sha}: {size} bytes including all saved environments")


if __name__ == "__main__":
    prepare(*sys.argv[1:])
