"""Update local share tags, or export a static copy. Never uploads files."""

import argparse
import json
import re
import shutil
from pathlib import Path
from urllib.parse import urljoin, urlsplit

# TODO: Set the deployed HTTPS root here and run python3 scripts/export-site.py --update.
SITE_URL = "https://example.com/"
SITE = Path(__file__).resolve().parents[1] / "site"


def offline_markup(page, html, site=SITE):
    """Only portable exports need snapshots. Browsers block file:// JSON fetches."""
    names = {"index.html": ("photos", "places"), "photography.html": ("photos",)}
    blocks = []
    for name in names.get(page, ()):
        rows = json.loads((site / "data" / (name + ".json")).read_text(encoding="utf-8"))
        data = json.dumps(rows, separators=(",", ":"), ensure_ascii=False).replace("<", r"\u003c")
        blocks.append(f'<script id="offline-{name}" type="application/json">{data}</script>\n')
    return html.replace("</head>", "".join(blocks) + "</head>", 1)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("base_url", nargs="?", help="Public HTTPS root including any site subdirectory")
    parser.add_argument("destination", nargs="?", type=Path, help="New output directory")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--update", action="store_true", help="Update only share tags in site/ using SITE_URL")
    mode.add_argument("--offline", type=Path, metavar="DIRECTORY", help="Export a folder for local double-click use")
    args = parser.parse_args()
    if args.update or args.offline:
        if args.destination or args.base_url:
            parser.error("Use --update, --offline DIRECTORY, or BASE_URL DESTINATION.")
    elif not (args.destination and args.base_url):
        parser.error("Provide BASE_URL DESTINATION or choose --update or --offline DIRECTORY.")
    address = args.base_url or SITE_URL
    url = urlsplit(address)
    if (url.scheme != "https" or not url.hostname or url.username is not None
            or url.query or url.fragment or re.search(r'[\s<>"&\\]', address)):
        parser.error("Provide a clean HTTPS site address without credentials, query or fragment.")
    base = address.rstrip("/") + "/"
    dest = SITE if args.update else (args.offline or args.destination).resolve()
    if not args.update and (dest.exists() or SITE in dest.parents):
        parser.error("Choose a new directory outside the site source.")

    # Social crawlers must see real, absolute tags before any script runs.
    tags = re.compile(r'(<meta property="og:(url|image)" content=")([^"]+)(">)')
    pages = {}
    for file in SITE.glob("*.html"):
        def absolute(match):
            if match[2] == "image":
                path = urlsplit(match[3]).path
                asset = "assets/" + path.rsplit("assets/", 1)[-1]
                if not (SITE / asset).is_file():
                    parser.error(f"Check the share image in {file.name}.")
            else:
                asset = "" if file.name == "index.html" else file.name
            return match[1] + urljoin(base, asset) + match[4]

        html, count = tags.subn(absolute, file.read_text(encoding="utf-8"))
        if count != 2:
            parser.error(f"Check the share URL and image in {file.name}.")
        pages[file.name] = offline_markup(file.name, html) if args.offline else html

    if not args.update:
        shutil.copytree(SITE, dest, ignore=shutil.ignore_patterns(".*", "retail-facade.jpg", "covers"))
    for name, html in pages.items():
        (dest / name).write_text(html, encoding="utf-8")
    print(f"Prepared {len(pages)} pages in {dest}")


if __name__ == "__main__":
    main()
