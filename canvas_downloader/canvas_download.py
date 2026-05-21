#!/usr/bin/env python3
"""Download all your Canvas course content.

Pulls files, modules, assignments (with your submissions), pages,
announcements, and the syllabus for every course you're enrolled in.

Auth uses a Canvas Personal Access Token. Generate one at:
    Canvas -> Account -> Settings -> "+ New Access Token"

Usage:
    export CANVAS_TOKEN=xxxxxxxxxxxxx
    python canvas_download.py --out ./canvas

Optional:
    --host canvas.mit.edu          (default)
    --course-ids 1234,5678         (only these courses)
    --skip-files                   (skip large binary downloads)
    --enrollment-state active      (default: all)
"""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
import time
from pathlib import Path
from typing import Any, Iterable
from urllib.parse import urlparse, parse_qs

import requests

PER_PAGE = 100
SAFE_NAME_RE = re.compile(r'[<>:"/\\|?*\x00-\x1f]')


def sanitize(name: str, fallback: str = "untitled") -> str:
    name = SAFE_NAME_RE.sub("_", (name or "").strip())
    name = name.rstrip(". ")
    return name[:180] or fallback


class Canvas:
    def __init__(self, host: str, token: str):
        self.base = f"https://{host}/api/v1"
        self.s = requests.Session()
        self.s.headers.update({"Authorization": f"Bearer {token}"})

    def _get(self, url: str, **params) -> requests.Response:
        for attempt in range(5):
            r = self.s.get(url, params=params or None, timeout=60)
            if r.status_code == 403 and "Rate Limit" in r.text:
                wait = 2 ** attempt
                print(f"  rate limited, sleeping {wait}s")
                time.sleep(wait)
                continue
            if r.status_code >= 500:
                time.sleep(2 ** attempt)
                continue
            return r
        r.raise_for_status()
        return r

    def paged(self, path: str, **params) -> Iterable[dict]:
        url = f"{self.base}{path}" if path.startswith("/") else path
        params = {"per_page": PER_PAGE, **params}
        while url:
            r = self._get(url, **params)
            if r.status_code == 404:
                return
            r.raise_for_status()
            data = r.json()
            if isinstance(data, dict):
                yield data
                return
            yield from data
            url = self._next_link(r)
            params = {}

    def one(self, path: str, **params) -> dict | None:
        r = self._get(f"{self.base}{path}", **params)
        if r.status_code in (404, 401):
            return None
        r.raise_for_status()
        return r.json()

    @staticmethod
    def _next_link(r: requests.Response) -> str | None:
        link = r.headers.get("Link", "")
        for part in link.split(","):
            if 'rel="next"' in part:
                return part.split(";")[0].strip().strip("<>")
        return None

    def download_file(self, url: str, dest: Path, expected_size: int | None = None) -> bool:
        if dest.exists() and expected_size and dest.stat().st_size == expected_size:
            return False
        dest.parent.mkdir(parents=True, exist_ok=True)
        tmp = dest.with_suffix(dest.suffix + ".part")
        with self.s.get(url, stream=True, timeout=120) as r:
            r.raise_for_status()
            with open(tmp, "wb") as fh:
                for chunk in r.iter_content(chunk_size=1 << 16):
                    if chunk:
                        fh.write(chunk)
        tmp.replace(dest)
        return True


def write_json(path: Path, data: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False))


def write_html(path: Path, title: str, body_html: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    doc = (
        f"<!doctype html><meta charset=\"utf-8\"><title>{sanitize(title)}</title>"
        f"<h1>{sanitize(title)}</h1>\n{body_html or ''}"
    )
    path.write_text(doc, encoding="utf-8")


def course_dir(root: Path, course: dict) -> Path:
    label = course.get("course_code") or course.get("name") or str(course["id"])
    return root / f"{course['id']}_{sanitize(label)}"


def download_files(c: Canvas, course_id: int, out: Path) -> None:
    folders = {f["id"]: f for f in c.paged(f"/courses/{course_id}/folders")}
    if not folders:
        return

    def folder_path(fid: int) -> Path:
        parts: list[str] = []
        cur: dict | None = folders.get(fid)
        while cur is not None:
            parts.append(sanitize(cur.get("name") or "folder"))
            parent = cur.get("parent_folder_id")
            cur = folders.get(parent) if parent else None
        parts.reverse()
        if parts and parts[0].lower() == "course_files":
            parts = parts[1:]
        return out.joinpath(*parts) if parts else out

    count = 0
    for f in c.paged(f"/courses/{course_id}/files"):
        if f.get("locked_for_user"):
            continue
        url = f.get("url")
        if not url:
            continue
        dest = folder_path(f["folder_id"]) / sanitize(f.get("display_name") or f.get("filename") or f"file_{f['id']}")
        try:
            wrote = c.download_file(url, dest, expected_size=f.get("size"))
            count += 1 if wrote else 0
        except requests.HTTPError as e:
            print(f"    file {f.get('display_name')} failed: {e}")
    print(f"  files: {count} new")


def download_pages(c: Canvas, course_id: int, out: Path) -> None:
    listing = list(c.paged(f"/courses/{course_id}/pages"))
    if not listing:
        return
    write_json(out / "_pages_index.json", listing)
    for p in listing:
        slug = p.get("url")
        if not slug:
            continue
        full = c.one(f"/courses/{course_id}/pages/{slug}")
        if not full:
            continue
        write_html(
            out / f"{sanitize(p.get('title') or slug)}.html",
            full.get("title") or slug,
            full.get("body") or "",
        )
    print(f"  pages: {len(listing)}")


def download_announcements(c: Canvas, course_id: int, out: Path) -> None:
    ann = list(c.paged(f"/courses/{course_id}/discussion_topics", only_announcements=True))
    if not ann:
        return
    write_json(out / "_announcements.json", ann)
    for a in ann:
        title = a.get("title") or f"announcement_{a['id']}"
        write_html(
            out / f"{a['id']}_{sanitize(title)}.html",
            title,
            f"<p><em>Posted {a.get('posted_at', '')}</em></p>\n{a.get('message') or ''}",
        )
    print(f"  announcements: {len(ann)}")


def download_syllabus(c: Canvas, course: dict, out: Path) -> None:
    full = c.one(f"/courses/{course['id']}", **{"include[]": "syllabus_body"})
    if not full:
        return
    body = full.get("syllabus_body") or ""
    if body.strip():
        write_html(out / "syllabus.html", f"{course.get('name', '')} — Syllabus", body)
        print("  syllabus: yes")


def download_modules(c: Canvas, course_id: int, out: Path) -> None:
    mods = list(c.paged(f"/courses/{course_id}/modules", **{"include[]": "items"}))
    if not mods:
        return
    for m in mods:
        if "items" not in m or m["items"] is None:
            m["items"] = list(c.paged(f"/courses/{course_id}/modules/{m['id']}/items"))
    write_json(out / "_modules.json", mods)
    print(f"  modules: {len(mods)}")


def download_assignments(c: Canvas, course_id: int, out: Path) -> None:
    assigns = list(c.paged(f"/courses/{course_id}/assignments"))
    if not assigns:
        return
    for a in assigns:
        a_dir = out / f"{a['id']}_{sanitize(a.get('name') or 'assignment')}"
        write_json(a_dir / "assignment.json", a)
        if a.get("description"):
            write_html(a_dir / "description.html", a.get("name") or "Assignment", a["description"])

        sub = c.one(f"/courses/{course_id}/assignments/{a['id']}/submissions/self")
        if not sub:
            continue
        write_json(a_dir / "submission.json", sub)
        if sub.get("body"):
            write_html(a_dir / "submission_body.html", "Submission", sub["body"])
        for att in sub.get("attachments") or []:
            url = att.get("url")
            if not url:
                continue
            dest = a_dir / "submission_attachments" / sanitize(att.get("display_name") or att.get("filename") or f"att_{att['id']}")
            try:
                c.download_file(url, dest, expected_size=att.get("size"))
            except requests.HTTPError as e:
                print(f"    submission attachment failed: {e}")
    print(f"  assignments: {len(assigns)}")


def list_courses(c: Canvas, enrollment_state: str | None) -> list[dict]:
    params = {"include[]": "term"}
    if enrollment_state and enrollment_state != "all":
        params["enrollment_state"] = enrollment_state
    courses = []
    for course in c.paged("/courses", **params):
        if course.get("access_restricted_by_date"):
            continue
        courses.append(course)
    return courses


def main() -> int:
    ap = argparse.ArgumentParser(description="Download all your Canvas content.")
    ap.add_argument("--host", default=os.environ.get("CANVAS_HOST", "canvas.mit.edu"))
    ap.add_argument("--token", default=os.environ.get("CANVAS_TOKEN"))
    ap.add_argument("--out", default="./canvas", type=Path)
    ap.add_argument("--course-ids", help="Comma-separated list to limit scope")
    ap.add_argument("--enrollment-state", default="all",
                    choices=["all", "active", "invited_or_pending", "completed"])
    ap.add_argument("--skip-files", action="store_true")
    ap.add_argument("--skip-pages", action="store_true")
    ap.add_argument("--skip-announcements", action="store_true")
    ap.add_argument("--skip-modules", action="store_true")
    ap.add_argument("--skip-assignments", action="store_true")
    args = ap.parse_args()

    if not args.token:
        print("ERROR: set CANVAS_TOKEN or pass --token", file=sys.stderr)
        return 2

    c = Canvas(args.host, args.token)
    args.out.mkdir(parents=True, exist_ok=True)

    courses = list_courses(c, args.enrollment_state)
    if args.course_ids:
        keep = {int(x) for x in args.course_ids.split(",") if x.strip()}
        courses = [x for x in courses if x["id"] in keep]
    print(f"Found {len(courses)} courses")
    write_json(args.out / "_courses.json", courses)

    for course in courses:
        cdir = course_dir(args.out, course)
        cdir.mkdir(parents=True, exist_ok=True)
        write_json(cdir / "_course.json", course)
        print(f"\n[{course['id']}] {course.get('name')}")

        try:
            download_syllabus(c, course, cdir)
            if not args.skip_modules:
                download_modules(c, course["id"], cdir / "modules")
            if not args.skip_pages:
                download_pages(c, course["id"], cdir / "pages")
            if not args.skip_announcements:
                download_announcements(c, course["id"], cdir / "announcements")
            if not args.skip_assignments:
                download_assignments(c, course["id"], cdir / "assignments")
            if not args.skip_files:
                download_files(c, course["id"], cdir / "files")
        except requests.HTTPError as e:
            print(f"  course failed: {e}")

    print("\nDone.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
