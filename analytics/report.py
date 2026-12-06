#!/usr/bin/env python3
"""Read Echpochmak’s production click counters and GitHub release statistics."""
import json
from pathlib import Path
import subprocess
import sys
from datetime import datetime, timezone

ROOT = Path(__file__).resolve().parents[1]
REPO = "vibe-ports/echpochmak"
ACTIONS = ("preview-button", "github-release", "any-installer", "mac-dmg", "mac-zip", "linux-x86_64", "linux-arm64")
ASSETS = ("Echpochmak-macOS-arm64.dmg", "Echpochmak-macOS-arm64.zip", "Echpochmak-x86_64.AppImage", "Echpochmak-aarch64.AppImage")


def read(*cmd):
    result = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True)
    if result.returncode:
        raise RuntimeError(f"{cmd[0]} could not read {cmd[1]}. Check authentication and permissions.")
    return json.loads(result.stdout)


def site():
    query = """SELECT preview, action, SUM(clicks) AS clicks, SUM(first_browsers) AS browsers,
                      SUM(unknown_clicks) AS unknowns FROM download_clicks WHERE scope='production'
               GROUP BY preview, action ORDER BY preview"""
    response = read("wrangler", "d1", "execute", "echpochmak-clicks", "--remote", "--command", query, "--json")
    current = json.loads((ROOT / "docs/preview.json").read_text())["tag"]
    previews = {current: {}}
    for row in response[0]["results"]:
        previews.setdefault(row["preview"], {})[row["action"]] = (row["clicks"], row["browsers"], row["unknowns"])
    print("Website · clicks / estimated first browsers for the preview / clicks with unavailable storage")
    for tag, rows in previews.items():
        print(tag)
        for action in ACTIONS:
            clicks, browsers, unknowns = rows.get(action, (0, 0, 0))
            print(f"  {action:18} {clicks:6} {browsers:6} {unknowns:6}")


def releases():
    pages = read("gh", "api", "--paginate", "--slurp", f"repos/{REPO}/releases?per_page=100")
    print("GitHub installer downloads · DMG / ZIP / Linux x86-64 / Linux ARM64 / total")
    for page in pages:
        for release in page:
            if release["draft"]:
                continue
            counts = {a["name"]: a["download_count"] for a in release["assets"]}
            values = [counts.get(name, 0) for name in ASSETS]
            total = sum(v for name, v in counts.items() if name.endswith((".dmg", ".zip", ".AppImage")))
            print(f'  {release["tag_name"]:20} ' + "".join(f"{n:6}" for n in values + [total]))


def traffic():
    views = read("gh", "api", f"repos/{REPO}/traffic/views")
    paths = read("gh", "api", f"repos/{REPO}/traffic/popular/paths")
    print(f'GitHub repository traffic · {views["count"]} views, {views["uniques"]} unique visitors in the reporting window')
    print("Release paths in GitHub’s popular pages (an absent path has no published count here)")
    for row in paths:
        if "/releases" in row["path"]:
            print(f'  {row["path"]}  {row["count"]} views, {row["uniques"]} unique visitors')


if __name__ == "__main__":
    print(datetime.now(timezone.utc).isoformat(timespec="seconds"))
    failed = False
    for report in (site, releases, traffic):
        try:
            report()
        except (OSError, RuntimeError, ValueError, KeyError) as err:
            print(f"{report.__name__} unavailable: {err}", file=sys.stderr)
            failed = True
    sys.exit(int(failed))
