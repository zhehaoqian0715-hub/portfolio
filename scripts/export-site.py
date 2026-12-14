"""Build a static copy with absolute share URLs. Does not upload any files."""

import argparse
import re
import shutil
from pathlib import Path
from urllib.parse import urljoin, urlsplit


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("base_url", help="Public HTTPS URL including the site subdirectory, if any")
    parser.add_argument("destination", type=Path, help="New output directory")
    args = parser.parse_args()
    url = urlsplit(args.base_url)
    if (url.scheme != "https" or not url.hostname or url.username is not None
            or url.query or url.fragment or re.search(r'[\s<>"&\\]', args.base_url)):
        parser.error("Provide a clean HTTPS site address without credentials, query or fragment.")
    base = args.base_url.rstrip("/") + "/"
    site = Path(__file__).resolve().parents[1] / "site"
    dest = args.destination.resolve()
    if dest.exists() or site in dest.parents:
        parser.error("Choose a new directory outside the site source.")

    # Static social crawlers read the response before JavaScript runs.
    tags = re.compile(r'(<meta property="og:(?:url|image)" content=")([^"]+)(">)')
    pages = {}
    for file in site.glob("*.html"):
        markup, count = tags.subn(
            lambda m: m[1] + urljoin(base, m[2]) + m[3], file.read_text(encoding="utf-8")
        )
        if count != 2:
            parser.error(f"Check the share URL and image in {file.name}.")
        pages[file.name] = markup

    shutil.copytree(site, dest, ignore=shutil.ignore_patterns(".*", "retail-facade.jpg", "covers"))
    for name, markup in pages.items():
        (dest / name).write_text(markup, encoding="utf-8")
    print(f"Exported {len(pages)} pages to {dest}")


if __name__ == "__main__":
    main()
