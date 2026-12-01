#!/usr/bin/env python3
"""Post a test run's report and screenshots as one PR comment, with the screenshots
as a table of thumbnails (4 per row by default, each linking to the full image).

    post-screenshots.py --pr 10 --dir <screenshots> --report report.md \
        --shot "step1.png|1. Open Add a cart" --shot "step2a.png|2. Join a cart" ...

--report is markdown placed above the table (the pass/fail table and notes).
Each --shot is "<file in --dir>|<caption>", in step order.

`gh pr comment --attach` uploads the files. It rewrites markdown image references in
the body to the uploaded URLs, but not HTML <img> tags (checked with gh 2.105): it
appends the uploads at the end instead. So after posting, this reads the comment back,
and if any "./file" reference is left, it takes the uploaded URLs gh appended (in
--attach order) and edits the comment into the final table.
"""
import argparse
import html
import json
import re
import subprocess
import sys
from pathlib import Path

ASSET = re.compile(r"https://github\.com/user-attachments/assets/[0-9a-fA-F-]+")


def run(cmd: list[str]) -> str:
    result = subprocess.run(cmd, capture_output=True, text=True)
    if result.returncode != 0:
        sys.exit(f"command failed: {' '.join(cmd)}\n{result.stderr.strip()}")
    return result.stdout.strip()


def table(cells: list[tuple[str, str]], per_row: int, width: int) -> str:
    """cells: (src, caption). src is "./file.png" before upload, a URL after."""
    rows = []
    for start in range(0, len(cells), per_row):
        tds = []
        for src, caption in cells[start : start + per_row]:
            alt = html.escape(caption, quote=True)
            tds.append(
                f'    <td><a href="{src}"><img src="{src}" alt="{alt}" width="{width}"></a>'
                f"<br><sub>{html.escape(caption)}</sub></td>"
            )
        rows.append("  <tr>\n" + "\n".join(tds) + "\n  </tr>")
    return "<table>\n" + "\n".join(rows) + "\n</table>"


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--pr", required=True)
    parser.add_argument("--dir", required=True, type=Path)
    parser.add_argument("--report", required=True, type=Path)
    parser.add_argument("--shot", action="append", required=True)
    parser.add_argument("--per-row", type=int, default=4)
    parser.add_argument("--width", type=int, default=180)
    args = parser.parse_args()

    shots = []
    for spec in args.shot:
        name, _, caption = spec.partition("|")
        path = args.dir / name
        if not path.is_file():
            sys.exit(f"missing screenshot: {path}")
        shots.append((name, caption or name))
    if len(shots) > 50:
        sys.exit("gh attaches at most 50 files per comment")

    report = args.report.read_text().strip()
    draft = report + "\n\n" + table([(f"./{n}", c) for n, c in shots], args.per_row, args.width) + "\n"
    # gh resolves "./file" against the body file's directory.
    body_file = args.dir / "comment-body.md"
    body_file.write_text(draft)

    cmd = ["gh", "pr", "comment", args.pr, "--body-file", str(body_file)]
    for name, caption in shots:
        cmd += ["--attach", f"{args.dir / name}#{caption}"]
    url = run(cmd).splitlines()[-1]
    match = re.search(r"issuecomment-(\d+)", url)
    if not match:
        sys.exit(f"posted, but couldn't find the comment id in: {url}")
    comment_id = match.group(1)

    posted = json.loads(run(["gh", "api", f"repos/{{owner}}/{{repo}}/issues/comments/{comment_id}"]))["body"]
    if not any(f"./{name}" in posted for name, _ in shots):
        print(url)
        return

    urls = ASSET.findall(posted)
    if len(urls) != len(shots):
        sys.exit(f"posted {url}, but found {len(urls)} uploaded images for {len(shots)} screenshots; fix it by hand")
    final = report + "\n\n" + table(list(zip(urls, [c for _, c in shots])), args.per_row, args.width) + "\n"
    final_file = args.dir / "comment-final.md"
    final_file.write_text(final)
    run(["gh", "api", "-X", "PATCH", f"repos/{{owner}}/{{repo}}/issues/comments/{comment_id}", "-F", f"body=@{final_file}"])
    print(url)


if __name__ == "__main__":
    main()
