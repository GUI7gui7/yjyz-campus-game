"""Build the standalone game and static website from the same source files."""
import base64
import hashlib
from pathlib import Path
import re
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

SOURCE = Path(__file__).resolve().parent
OUTPUT = SOURCE.parent / "outputs"
DIST = SOURCE.parent / "dist"
GAME = "阳江一中·校园日记.html"

# These files share a script scope. Keep the bootstrap (main) last.
MODULES = (
    "people", "rooms", "reading-room", "base", "library", "architecture",
    "buildings", "perimeter", "residences", "meal-halls", "arena", "west-courts",
    "streets", "grounds", "torch", "sim", "ui", "volley", "exam-bank", "term",
    "bonds", "photo-game", "festival", "course-picker", "takeout", "cosplayers",
    "plaza", "events", "homework", "senior", "campus-music", "homeroom",
    "lectures", "raise-hand", "listen", "bedtime", "youth", "mission-board",
    "feed-ducks", "main",
)


def read(name):
    return (SOURCE / name).read_text(encoding="utf-8-sig")


def replace_once(text, marker, value):
    if text.count(marker) != 1:
        raise ValueError(f"Expected exactly one {marker!r} in template")
    return text.replace(marker, value)


def build_game():
    library = "/*\n" + read("three-license.txt") + "\n*/\n" + read("three.min.js")
    code = "\n".join(read(name + ".js") for name in MODULES)
    music = base64.b64encode((SOURCE / "breeze.mp3").read_bytes()).decode("ascii")
    code = replace_once(code, "__CAMPUS_SONG__", "data:audio/mpeg;base64," + music)
    page = replace_once(read("page.html"), "</style>", read("additions.css") + "\n</style>")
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
    icon = read("favicon.svg")
    revision = hashlib.sha256((page + icon).encode()).hexdigest()[:12]
    worker = replace_once(read("campus-offline.js"), "__REV__", revision)
    return {"index.html": page, "campus-offline.js": worker, "favicon.svg": icon}


def main():
    page = build_game()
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
    print(f"Built {len(MODULES)} game modules into outputs/ and dist/")


if __name__ == "__main__":
    main()
