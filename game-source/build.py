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
    music = base64.b64encode((SOURCE / "assets/breeze.mp3").read_bytes()).decode("ascii")
    code = replace_once(code, "__CAMPUS_SONG__", "data:audio/mpeg;base64," + music)
    page = replace_once(read("web/page.html"), "</style>", read("web/features.css") + "\n</style>")
    page = replace_once(page, "/*LIB*/", library)
    return replace_once(page, "/*GAME*/", code)


def build_site(page):
    if re.search(r'wxid_|xwechat_files|weixin://|wxpay://|id="campusAuthorCode"|'
                 r'/orders/|data:image/[^;]{1,20};base64,[a-z0-9+/]{50}', page, re.I):
        raise ValueError("Check the public build for private or embedded payment material")
    head = '<head><meta charset="utf-8">'
    page = replace_once(
        page, head, head + '<meta name="theme-color" content="#136864">'
        '<link rel="icon" href="./favicon.svg"><meta name="apple-mobile-web-app-capable" content="yes">'
    )
    page = replace_once(page, "</body>", """<script>
if (window.isSecureContext && location.protocol !== 'file:' && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./campus-offline.js',{scope:'./'}).catch(()=>{});
  },{once:true});
}
</script></body>""")
    icon = read("assets/favicon.svg")
    revision = hashlib.sha256((page + icon).encode()).hexdigest()[:12]
    worker = replace_once(read("web/campus-offline.js"), "__REV__", revision)
    return {"index.html": page, "campus-offline.js": worker, "favicon.svg": icon}


def main():
    modules = load_modules()
    page = build_game(modules)
    site = build_site(page)
    OUTPUT.mkdir(exist_ok=True)
    DIST.mkdir(exist_ok=True)
    # Match the existing Windows download on every build platform.
    (OUTPUT / GAME).write_bytes(page.replace("\n", "\r\n").encode("utf-8"))
    with ZipFile(OUTPUT / "校园日记·静态网站部署包.zip", "w") as archive:
        for name, text in site.items():
            data = text.encode("utf-8")
            (DIST / name).write_bytes(data)
            entry = ZipInfo(name, (2000, 1, 1, 0, 0, 0))
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            archive.writestr(entry, data, compress_type=ZIP_DEFLATED, compresslevel=9)
    print(f"Built {len(modules)} game modules into outputs/ and dist/")


if __name__ == "__main__":
    main()
