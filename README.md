# Zhehao (Theo) Qian

[Personal website](https://zhehaoqian.space/) · [Photography](https://zhehaoqian.space/photography) · [Selected work](https://zhehaoqian.space/#selected-work)

I’m studying Business Analytics at the University of Illinois Urbana-Champaign. This is where I keep photographs of friends and places, records I come back to, a basketball ticket, and projects I’ve worked on.

## Three places to start

- [Chicago Payments](https://zhehaoqian.space/chicago-procurement-reconciliation) shows how matching payments to the wrong rows inflates a spending report. Switch between two matching rules to see the difference.
- [Campus Comps](https://zhehaoqian.space/campus-comps) compares home sales across 18 college towns and shows what happens when a missing figure is treated as zero.
- [Where I’ve Been](https://zhehaoqian.space/#map) connects the photo archive to a map. Pick a region, then a city, to open the photographs.

## Run locally

The website uses HTML, CSS, JavaScript and JSON. From the repository root, serve the `site` directory with Python 3.

```sh
python3 -m http.server 8733 --bind 127.0.0.1 --directory site
```

Open [the local homepage](http://127.0.0.1:8733/). No package installation or build step is needed.

Run the map and schedule checks with a recent version of Node.js.

```sh
node --test scripts/*.test.js
```

## Project records

- [AI assistance log](AGENT_LOG.md) documents the models, requests, responses and decisions behind the site.
- [Photo map guide](UPDATING.md) explains how to maintain the archive and travel data.
- [Courtside credits](TICKET-CREDITS.md) lists the sources for the basketball images, quotations and milestones. Individual project pages credit their own data and collaborators.
