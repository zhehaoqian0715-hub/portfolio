"""Refresh public URLs and discovery files, or export a static copy. Never uploads files."""

import argparse
import json
import re
import shutil
import xml.etree.ElementTree as ET
from datetime import datetime
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from zoneinfo import ZoneInfo

# Keep local social tags in sync with the live domain via --update.
SITE_URL = "https://zhehaoqian.space/"
SITE = Path(__file__).resolve().parents[1] / "site"
# Retain the old direct link without advertising this unlisted project.
UNLISTED = {"msba-planner.html"}


def page_url(base, file):
    # Sites redirects /index.html to / and /name.html to /name.
    if file.name == "index.html":
        return base
    return urljoin(base, file.stem if base == SITE_URL else file.name)


def write_discovery(dest, base, links):
    root = ET.Element("urlset", xmlns="http://www.sitemaps.org/schemas/sitemap/0.9")
    for link in sorted(links):
        ET.SubElement(ET.SubElement(root, "url"), "loc").text = link
    ET.indent(root)
    xml = ET.tostring(root, encoding="unicode")
    (dest / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n' + xml + "\n", encoding="utf-8")
    (dest / "robots.txt").write_text(
        f"User-agent: *\nAllow: /\n\nSitemap: {base}sitemap.xml\n", encoding="utf-8")


def offline_markup(page, html, site=SITE):
    """Only portable exports need snapshots. Browsers block file:// JSON fetches."""
    # A cross-origin preload rejects file://. Let the local stylesheets load the same fonts.
    html = re.sub(r'<link rel="preload" as="font"[^>]*>\n?', '', html)
    names = {"index.html": ("photos", "places", "cavaliers", "harden-honors"), "photography.html": ("photos",)}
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
    mode.add_argument("--update", action="store_true", help="Refresh URLs, sitemap and robots.txt in site/")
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
    links = []
    developed = datetime.now(ZoneInfo("America/Chicago")).date()
    for file in SITE.glob("*.html"):
        html = file.read_text(encoding="utf-8")
        if file.name == "index.html":
            # The footer dates the export. The postmark always shows the current month in Champaign.
            stamp = f'<time datetime="{developed}">{developed:%b} {developed.day}, {developed.year}</time>'
            html = re.sub(r'(?<=Last developed )<time [^>]+>[^<]*</time>', stamp, html)
        if file.name == "404.html":
            # A missing URL can be several directories deep. Always resolve from the site root.
            prefix = "" if args.offline else urlsplit(base).path
            if args.offline:
                html = html.replace('href="/"', 'href="index.html"')
            pages[file.name] = html.replace('="/', '="' + prefix).replace('url("/', 'url("' + prefix)
            continue
        canonical = page_url(base, file)
        if file.name not in UNLISTED:
            links.append(canonical)

        def absolute(match):
            if match[2] == "image":
                path = urlsplit(match[3]).path
                asset = "assets/" + path.rsplit("assets/", 1)[-1]
                if not (SITE / asset).is_file():
                    parser.error(f"Check the share image in {file.name}.")
                return match[1] + urljoin(base, asset) + match[4]
            return f'<link rel="canonical" href="{canonical}">\n' + match[1] + canonical + match[4]

        html = re.sub(r'<link rel="canonical" href="[^"]+">\n?', '', html)
        html, count = tags.subn(absolute, html)
        if count != 2:
            parser.error(f"Check the share URL and image in {file.name}.")
        image = re.search(r'property="og:image" content="([^"]+)"', html)[1]
        html = re.sub(r'<meta name="twitter:image" content="[^"]+">',
                      f'<meta name="twitter:image" content="{image}">', html)
        pages[file.name] = offline_markup(file.name, html) if args.offline else html

    if not args.update:
        shutil.copytree(SITE, dest, ignore=shutil.ignore_patterns(".*", "retail-facade.jpg", "covers"))
    for name, html in pages.items():
        target = dest / name
        if target.read_text(encoding="utf-8") != html:
            target.write_text(html, encoding="utf-8")
    if not args.offline:
        write_discovery(dest, base, links)
    print(f"Prepared {len(pages)} pages in {dest}")


if __name__ == "__main__":
    main()
