"""Run with python scripts/test-pages-deploy.py; no network or third-party modules."""
import hashlib
import json
import os
import pathlib
import runpy
import tempfile
import urllib.parse
import zipfile
from unittest.mock import patch

prepare = runpy.run_path(str(pathlib.Path(__file__).with_name("prepare-pages-deploy.py")))["prepare"]
publisher = runpy.run_path(str(pathlib.Path(__file__).with_name("publish-pages.py")))


def rejected(action, message):
    try:
        action()
    except ValueError as error:
        assert message in str(error), str(error)
    else:
        raise AssertionError(f"Expected rejection: {message}")


with tempfile.TemporaryDirectory() as directory:
    root = pathlib.Path(directory)
    source, state, site = (root / name for name in ("build", "state", "site"))
    source.mkdir()
    state.mkdir()
    (state / ".git").write_text("keep git metadata", encoding="utf-8")
    (source / "index.html").write_text("main v1", encoding="utf-8")
    (source / "old.js").write_text("old chunk", encoding="utf-8")
    (source / "company").mkdir()
    (source / "company/index.html").write_text("company main v1", encoding="utf-8")
    (source / "company/style.css").write_text("body{margin:0}", encoding="utf-8")
    (source / "mobile").mkdir()
    (source / "mobile/web.zip").write_bytes(b"old native bundle")
    layers = pathlib.Path("games/fixture/assets/journey/layers")
    (source / layers).mkdir(parents=True)
    drafts = [f"source-{name}.png" for name in ("cafe", "foreground", "meadow", "oldtown", "pagodas", "pier", "village")]
    for name in drafts:
        (source / layers / name).write_bytes(b"authoring draft")
    for name in ("oldtown.webp", "source-custom.png"):
        (source / layers / name).write_bytes(b"runtime asset")
    (source / "source-oldtown.png").write_bytes(b"unrelated image")
    rejected(lambda: prepare(source, state, site, "dev", "a" * 40), "Publish main first")
    rejected(lambda: prepare(source, state, site, "../main", "a" * 40), "main/dev/test")
    rejected(lambda: prepare(source, state, site, "main", "invalid"), "commit SHA")
    rejected(lambda: prepare(source, state, state / "site", "main", "a" * 40), "overlap")
    (source / "dev").mkdir()
    rejected(lambda: prepare(source, state, site, "main", "a" * 40), "reserved")
    (source / "dev").rmdir()
    prepare(source, state, site, "main", "a" * 40)
    production_zip = (site / "mobile/web.zip").read_bytes()

    retired_output = state / "dev/games/retired-fixture/index.html"
    for branch, letter in (("dev", "b"), ("test", "c"), ("dev", "d"), ("main", "e")):
        (source / "index.html").write_text(branch + letter, encoding="utf-8")
        (source / "company/index.html").write_text("company " + branch + letter, encoding="utf-8")
        (source / "old.js").unlink(missing_ok=True)
        (source / "new.js").write_text(letter, encoding="utf-8")
        if branch == "dev" and letter == "d":
            retired_output.parent.mkdir(parents=True)
            retired_output.write_text("retired game")
        prepare(source, state, site, branch, letter * 40)
        assert not retired_output.exists()
        assert not (site / "dev/games/retired-fixture").exists()
        if branch != "main":
            assert (site / "mobile/web.zip").read_bytes() == production_zip
            assert (site / "index.html").read_text() == "main v1"
            assert (site / "company/index.html").read_text() == "company main v1"
            assert (site / "old.js").exists()
        assert not (state / branch / "mobile").exists()
        assert not (state / branch / "old.js").exists()

    for branch, prefix, letter in (("main", "", "e"), ("dev", "dev", "d"), ("test", "test", "c")):
        output = site / prefix
        assert (output / "index.html").read_text() == branch + letter
        assert (output / "company/index.html").read_text() == "company " + branch + letter
        assert (output / "company/style.css").read_text() == "body{margin:0}"
        assert (output / "new.js").read_text() == letter
        assert json.loads((output / "deployment.json").read_text()) == {"branch": branch, "sha": letter * 40}
        assert all(not (output / layers / name).exists() for name in drafts)
        assert all((state / branch / layers / name).exists() for name in drafts)
        assert (output / layers / "oldtown.webp").read_bytes() == b"runtime asset"
        assert (output / layers / "source-custom.png").read_bytes() == b"runtime asset"
        assert (output / "source-oldtown.png").read_bytes() == b"unrelated image"
    assert (state / ".git").read_text() == "keep git metadata"
    assert not (site / ".git").exists()
    assert not (site / "old.js").exists()
    with zipfile.ZipFile(site / "mobile/web.zip") as archive:
        assert set(archive.namelist()) == {
            "index.html", "new.js", "deployment.json", "source-oldtown.png",
            "company/index.html", "company/style.css",
            (layers / "oldtown.webp").as_posix(), (layers / "source-custom.png").as_posix(),
        }
        assert archive.read("index.html") == b"maine"

    # Use the combined site's revision even when source branches share a commit.
    payloads = []
    statuses = iter(("deployment_in_progress", "succeed"))
    endpoint = "https://api.github.com/repos/example/arcade/pages/deployments"
    def response(url, token=None, payload=None):
        if url == "https://oidc.example/token":
            return {"value": "test-oidc"}
        if url == endpoint:
            payloads.append(payload)
            return {"id": "f" * 40, "page_url": "https://example.github.io/arcade/"}
        if url == endpoint + "/" + "f" * 40:
            return {"status": next(statuses)}
        assert token is None  # Never send credentials to the public site.
        name = urllib.parse.urlsplit(url).path.removeprefix("/arcade/")
        return json.loads((site / name).read_text(encoding="utf-8"))

    with patch.dict(os.environ, {
        "GITHUB_API_URL": "https://api.github.com", "GITHUB_REPOSITORY": "example/arcade",
        "GH_TOKEN": "test-token", "ACTIONS_ID_TOKEN_REQUEST_URL": "https://oidc.example/token",
        "ACTIONS_ID_TOKEN_REQUEST_TOKEN": "test-request", "GITHUB_OUTPUT": str(root / "outputs"),
    }), patch.dict(publisher["publish"].__globals__, {"request_json": response}), patch("time.sleep"):
        publisher["publish"]("123", "f" * 40, site)
    assert payloads == [{"artifact_id": 123, "pages_build_version": "f" * 40, "oidc_token": "test-oidc"}]
    assert (root / "outputs").read_text().strip() == "page_url=https://example.github.io/arcade/"
    with patch.dict(publisher["verify"].__globals__, {"request_json": lambda url: {"sha": "old"}}):
        try:
            publisher["verify"](site, "https://example.github.io/arcade/", timeout=0)
        except RuntimeError as error:
            assert "Stale Pages content" in str(error)
        else:
            raise AssertionError("A successful API response must not hide a stale live site")

    with patch.dict(prepare.__globals__, {"MAX_GIT_FILE_BYTES": 1}):
        rejected(lambda: prepare(source, state, site, "main", "f" * 40), "100 MiB")
    with patch.dict(prepare.__globals__, {"MAX_SITE_BYTES": 1}):
        rejected(lambda: prepare(source, state, site, "main", "f" * 40), "1 GiB")

# Only the deployed dev preview can share reviewed Creator modules.
# Saved branch snapshots, production's native updater and test stay independent.
with tempfile.TemporaryDirectory() as directory:
    root = pathlib.Path(directory)
    source, state, site = (root / name for name in ("build", "state", "site"))
    source.mkdir()
    (source / "index.html").write_bytes(b"arcade")
    engine = b"System.register([],function(){})"
    digest = hashlib.sha256(engine).hexdigest()
    script = "cocos-js/cc.12345.js"
    mapping = "src/import-map.abcde.json"
    imports = b'{"imports":{"cc":"./../cocos-js/cc.12345.js"}}'
    tag = b'<script src="src/import-map.abcde.json" type="systemjs-importmap" charset="utf-8"> </script>'
    for name in ("one", "two", "different", "scoped", "base"):
        game = source / "games" / name
        (game / "src").mkdir(parents=True)
        (game / "cocos-js").mkdir()
        (game / "index.html").write_bytes((b'<base href="/">' if name == "base" else b'') + tag)
        (game / mapping).write_bytes(imports if name != "scoped" else b'{"imports":{"cc":"./other.js"}}')
        (game / script).write_bytes(engine if name != "different" else b"another engine")

    with patch.dict(prepare.__globals__, {"DEV_CREATOR_ENGINES": (("abcde", "12345", digest),)}):
        prepare(source, state, site, "main", "a" * 40)
        production_zip = (site / "mobile/web.zip").read_bytes()
        prepare(source, state, site, "dev", "b" * 40)
        prepare(source, state, site, "test", "c" * 40)
        shared = site / "dev/shared-cocos" / digest
        assert (shared / script).read_bytes() == engine
        assert (site / "mobile/web.zip").read_bytes() == production_zip
        for name in ("one", "two"):
            folder = pathlib.Path("games") / name
            for base in (site, site / "test", state / "dev"):
                assert (base / folder / script).read_bytes() == engine
                assert (base / folder / "index.html").read_bytes() == tag
            entry = site / "dev" / folder / "index.html"
            maps = list((entry.parent / "src").glob("import-map.*.json"))
            assert len(maps) == 1 and maps[0].name != pathlib.Path(mapping).name
            assert entry.read_bytes() == tag.replace(mapping.encode(), f"src/{maps[0].name}".encode())
            paths = json.loads(maps[0].read_bytes())["imports"]
            assert (maps[0].parent / paths["cc"]).resolve() == (shared / script).resolve()
            # Every app's bundle is still resolved in its own directory.
            prefix = next(key for key in paths if key.endswith("/src/"))
            assert (maps[0].parent / prefix).resolve() == (shared / "src").resolve()
            assert (maps[0].parent / paths[prefix]).resolve() == entry.parent / "src"
            assert not (entry.parent / script).exists()
        for name in ("different", "scoped", "base"):
            folder = pathlib.Path("games") / name
            for file in ("index.html", mapping, script):
                assert (site / "dev" / folder / file).read_bytes() == (source / folder / file).read_bytes()
        (source / "games/two" / script).write_bytes(b"changed")
        prepare(source, state, site, "dev", "d" * 40)
        assert not shared.exists()
        assert (site / "dev/games/one" / script).read_bytes() == engine

# A pinned, self-contained ESM runtime can share bytes without changing
# any game's module URL or the original branch builds.
with tempfile.TemporaryDirectory() as directory:
    root = pathlib.Path(directory)
    source, state, site = (root / name for name in ("build", "state", "site"))
    source.mkdir()
    (source / "index.html").write_bytes(b"arcade")
    runtime = {"cc.js": b"export const game = {};", "LICENSE": b"license", "provenance.json": b"{}"}
    hashes = {key: hashlib.sha256(value).hexdigest() for key, value in runtime.items()}
    loader = b"import * as cc from './vendor/cocos/cc.js';"
    allowed = ("one", "two", "changed", "other-loader", "no-license", "other-proof")
    loaders = {name: ("start.mjs", hashlib.sha256(loader).hexdigest()) for name in allowed}
    vendor = pathlib.Path("vendor/cocos")
    for game in (*allowed, "unreviewed"):
        folder = source / "games" / game
        (folder / vendor).mkdir(parents=True)
        (folder / "start.mjs").write_bytes(loader)
        for file, content in runtime.items():
            (folder / vendor / file).write_bytes(content)
    (source / "games/changed" / vendor / "cc.js").write_bytes(b"export const game = 42;")
    (source / "games/other-loader/start.mjs").write_bytes(loader + b"loadScripts()")
    (source / "games/no-license" / vendor / "LICENSE").unlink()
    (source / "games/other-proof" / vendor / "provenance.json").write_bytes(b"null")

    with patch.dict(prepare.__globals__, {"DEV_WEB_RUNTIME": hashes, "DEV_WEB_LOADERS": loaders}):
        prepare(source, state, site, "main", "a" * 40)
        mobile = (site / "mobile/web.zip").read_bytes()
        prepare(source, state, site, "test", "b" * 40)
        prepare(source, state, site, "dev", "c" * 40)
        assert (site / "mobile/web.zip").read_bytes() == mobile
        shared = site / "dev/shared-cocos" / hashes["cc.js"]
        for name, content in runtime.items():
            assert (shared / name).read_bytes() == content
        for game in ("one", "two"):
            local = pathlib.Path("games") / game / vendor
            for prefix in (source, state / "dev", site, site / "test"):
                assert (prefix / local / "cc.js").read_bytes() == runtime["cc.js"]
            module = site / "dev" / local / "cc.js"
            url = module.read_text(encoding="utf-8").split('"')[1]
            assert module.read_bytes() == f'export * from "{url}";\n'.encode()
            assert (module.parent / url).resolve() == shared / "cc.js"
            assert (module.parent / "LICENSE").read_bytes() == runtime["LICENSE"]
        for game in (*allowed[2:], "unreviewed"):
            script = pathlib.Path("games") / game / vendor / "cc.js"
            assert (site / "dev" / script).read_bytes() == (source / script).read_bytes()
        (source / "games/two/start.mjs").unlink()
        prepare(source, state, site, "dev", "d" * 40)
        assert not shared.exists()
        assert (site / "dev/games/one" / vendor / "cc.js").read_bytes() == runtime["cc.js"]

# Native clients read the production model paths. Only the new dev Web
# scene can omit its extra copies, even when a different branch publishes.
with tempfile.TemporaryDirectory() as directory:
    source, state, site = (pathlib.Path(directory) / name for name in ("build", "state", "site"))
    game = pathlib.Path("games/travel-bund")
    models = ("world/world.json", "world/city.glb", "life/street-life.glb")
    assets = ("index.html", "assets/index.js", "roll/visitors.jpg", "city-data.json", "world/credits.txt")
    for name in (*models, *assets):
        path = source / game / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(b"published")
    (source / "index.html").write_bytes(b"shell")
    for branch in ("main", "dev", "test"):
        prepare(source, state, site, branch, "a" * 40)
    for name in models:
        assert not (site / "dev" / game / name).exists()
        for root in (source, site, site / "test", state / "main", state / "test", state / "dev"):
            assert (root / game / name).read_bytes() == b"published"
    for name in assets:
        assert (site / "dev" / game / name).read_bytes() == b"published"
    with zipfile.ZipFile(site / "mobile/web.zip") as archive:
        for name in models:
            assert archive.read((game / name).as_posix()) == b"published"

    for path, value in (
        (state / "main" / game / "world/city.glb", b"different"),
        (state / "main" / game / "life/street-life.glb", None),
        (source / game / "assets/index.js", b'fetch("world/world.json")'),
        (source / game / "roll/visitors.jpg", None),
    ):
        if value is None:
            path.unlink()
        else:
            path.write_bytes(value)
        prepare(source, state, site, "dev", "b" * 40)
        for name in models:
            assert (site / "dev" / game / name).read_bytes() == b"published"
        path.write_bytes(b"published")

# Select remote banks by the signed index order, not by sorted file names.
# A publish to another branch must continue to use dev's saved commit.
with tempfile.TemporaryDirectory() as directory, patch.dict(
    prepare.__globals__, {"DEV_LOCAL_VOICE_BANKS": 1}
):
    root = pathlib.Path(directory)
    source, state, site = (root / name for name in ("build", "state", "site"))
    game = pathlib.Path("games/letters-words2")
    banks = game / "assets/voice-banks"
    (source / game / "voyage").mkdir(parents=True)
    (source / banks).mkdir(parents=True)
    (source / "index.html").write_bytes(b"arcade")
    entry = game / "index.html"
    (source / entry).write_bytes(b"<head></head>")
    (source / game / "voyage/reading-bank.js").write_bytes(b"ciyu-dev-banks")
    index = []
    for raw in (b"common", b"rare"):
        digest = hashlib.sha256(raw).hexdigest()
        (source / banks / (digest + ".bin")).write_bytes(raw)
        index.append([digest, [[raw.decode(), len(raw)]]])
    common, rare = (banks / (digest + ".bin") for digest, _ in index)
    manifest = source / game / "voyage/web-banks.js"
    manifest.write_text("export default " + json.dumps(index) + ";", encoding="utf-8")
    prepare(source, state, site, "main", "a" * 40)
    prepare(source, state, site, "dev", "b" * 40)
    prepare(source, state, site, "test", "c" * 40)
    assert ('content="' + 'b' * 40 + ':1"').encode() in (site / "dev" / entry).read_bytes()
    assert (site / "dev" / common).read_bytes() == b"common"
    assert not (site / "dev" / rare).exists()
    for target in (source, state / "dev", site, site / "test"):
        assert (target / rare).read_bytes() == b"rare"
        assert (target / entry).read_bytes() == b"<head></head>"
    with zipfile.ZipFile(site / "mobile/web.zip") as archive:
        assert archive.read(rare.as_posix()) == b"rare"
    (source / rare).write_bytes(b"oops")
    rejected(lambda: prepare(source, state, site, "dev", "d" * 40), "voice bank content")
    assert (site / "dev" / rare).exists()
    assert (site / "dev" / entry).read_bytes() == b"<head></head>"

print("Pages bootstrap, isolation, deployment revision, live verification, native bundle and size checks passed")
