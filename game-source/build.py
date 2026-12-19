"""Build the standalone game and static website from the same source files."""
import base64
import hashlib
import json
import re
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

SOURCE = Path(__file__).resolve().parent
OUTPUT = SOURCE.parent / "outputs"
DIST = SOURCE.parent / "dist"
GAME = "阳江一中·校园日记.html"
PORTRAITS = ("classmates.webp", "boys.webp", "girls.webp", "brother.png", "extras.webp", "guozhu.webp")


def read(name):
    return (SOURCE / name).read_text(encoding="utf-8-sig")


def load_modules():
    # The route tests load the same simulation scripts without the browser UI.
    groups = json.loads(read("modules.json"))
    modules = groups["simulation"] + groups["client"]
    if not modules or modules[-1] != "core/main.js":
        raise ValueError("core/main.js must be the last script in modules.json")
    if len(modules) != len(set(modules)):
        raise ValueError("Duplicate script in modules.json")
    root = SOURCE / "src"
    files = {p.relative_to(root).as_posix() for p in root.rglob("*.js")}
    unlisted = sorted(files.difference(modules))
    missing = sorted(set(modules).difference(files))
    if unlisted or missing:
        raise ValueError(f"Check modules.json: unlisted={unlisted}, missing files={missing}")
    return modules


def replace_once(text, marker, value):
    if text.count(marker) != 1:
        raise ValueError(f"Expected exactly one {marker!r} in template")
    return text.replace(marker, value)


def build_game(modules):
    library = "/*\n" + read("vendor/three/LICENSE.txt") + "\n*/\n" + read("vendor/three/three.min.js")
    code = "\n".join(read(Path("src") / name) for name in modules)
    styles = "\n".join(read("web/" + name) for name in ("features.css", "diary.css", "novel.css"))
    page = replace_once(read("web/page.html"), "</style>", styles + "\n</style>")
    return page, library, code, (SOURCE / "assets/breeze.mp3").read_bytes()


def build_standalone(page, library, code, music):
    song = "data:audio/mpeg;base64," + base64.b64encode(music).decode("ascii")
    code = replace_once(code, "__CAMPUS_SONG__", song)
    for index, name in enumerate(PORTRAITS):
        image = (SOURCE / "assets" / name).read_bytes()
        mime = "image/" + Path(name).suffix[1:]
        code = replace_once(code, f"__PORTRAIT_{index}__", f"data:{mime};base64," + base64.b64encode(image).decode())
    # The offline copy keeps the title screen too, so a player who opens the
    # downloaded file sees the same entry point as the website.
    shell = "<script>\n" + read("web/startup.js") + "\n" + read("web/start-screen.js") + "\n</script>"
    page = replace_once(page, "/*LIB*/", library)
    # The template already wraps the marker in a script tag, so the shell
    # needs its own block and the game code takes the original one.
    return replace_once(page, "<script>/*GAME*/</script>", shell + "\n<script>" + code + "</script>")


def asset_url(name, data):
    return "./" + name + "?v=" + hashlib.sha256(data).hexdigest()[:16]


def integrity(data):
    return "sha256-" + base64.b64encode(hashlib.sha256(data).digest()).decode("ascii")


def build_site(page, library, code, music):
    # Both scripts download in parallel. Defer preserves the classic script order.
    code = replace_once(code, "__CAMPUS_SONG__", asset_url("breeze.mp3", music))
    files = {"breeze.mp3": music, "favicon.svg": read("assets/favicon.svg").encode()}
    for index, name in enumerate(PORTRAITS):
        files[name] = (SOURCE / "assets" / name).read_bytes()
        code = replace_once(code, f"__PORTRAIT_{index}__", asset_url(name, files[name]))
    scripts = {}
    for marker, name, source in [("LIB", "three.js", library), ("GAME", "campus.js", code)]:
        data = files[name] = source.encode()
        url = asset_url(name, data)
        scripts[url] = integrity(data)
        tag = f'<script defer src="{url}" integrity="{scripts[url]}"></script>'
        if marker == "LIB":
            # The shell carries the loading panel, the title screen and the
            # retry path, so a failed bundle still leaves the player a screen
            # with a way out instead of a permanent "loading" message.
            tag = ("<script>\n" + read("web/startup.js") + "\n</script>\n"
                   "<script>\n" + read("web/start-screen.js") + "\n</script>\n" + tag)
        page = replace_once(page, f"<script>/*{marker}*/</script>", tag)
    head = '<head><meta charset="utf-8">'
    page = replace_once(
        page, head, head + '<meta name="theme-color" content="#136864">'
        '<link rel="icon" href="./favicon.svg"><meta name="apple-mobile-web-app-capable" content="yes">'
    )
    files["index.html"] = page.encode()
    # Install only a complete, matching game. The music is optional.
    manifest = {"./": integrity(files["index.html"]), **scripts, "./favicon.svg": integrity(files["favicon.svg"])}
    photo = files["brother.png"]
    manifest[asset_url("brother.png", photo)] = integrity(photo)
    worker = replace_once(read("web/campus-offline.js"), "__MANIFEST__", json.dumps(manifest))
    revision = hashlib.sha256(worker.encode()).hexdigest()[:16]
    files["campus-offline.js"] = replace_once(worker, "__REV__", revision).encode()
    for name, data in files.items():
        if name not in ("breeze.mp3", *PORTRAITS) and re.search(
                rb'wxid_|xwechat_files|weixin://|wxpay://|id="campusAuthorCode"|'
                rb'/orders/|data:image/[^;]{1,20};base64,[a-z0-9+/]{50}', data, re.I):
            raise ValueError(f"Check {name} for private or embedded payment material")
    return files


def main():
    modules = load_modules()
    game = build_game(modules)
    page = build_standalone(*game)
    site = build_site(*game)
    OUTPUT.mkdir(exist_ok=True)
    DIST.mkdir(exist_ok=True)
    # Match the existing Windows download on every build platform.
    (OUTPUT / GAME).write_bytes(page.replace("\n", "\r\n").encode("utf-8"))
    with ZipFile(OUTPUT / "校园日记·静态网站部署包.zip", "w") as archive:
        for name, data in site.items():
            (DIST / name).write_bytes(data)
            entry = ZipInfo(name, (2000, 1, 1, 0, 0, 0))
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            archive.writestr(entry, data, compress_type=ZIP_DEFLATED, compresslevel=9)
    print(f"Built {len(modules)} game modules into outputs/ and dist/")


if __name__ == "__main__":
    main()
