# Canvas Content Downloader

Pulls everything you can see in MIT Canvas (or any Canvas instance) for every
course you're enrolled in: files, modules, assignments + your submissions,
pages, announcements, and the syllabus.

## 1. Generate a Canvas access token

Open Canvas in a browser → **Account → Settings**. Under *Approved
Integrations* click **+ New Access Token**. Give it a purpose, leave the
expiry empty (or set one), generate, and **copy the token immediately** —
Canvas only shows it once.

Never share the token; it grants full access to your Canvas account.

## 2. Install + run on iPad

Both [a-Shell](https://holzschu.github.io/a-Shell_iOS/) and
[Pythonista 3](http://omz-software.com/pythonista/) work.

### a-Shell

```sh
pip install requests
export CANVAS_TOKEN=paste-your-token-here
python canvas_download.py --out ~/Documents/canvas
```

### Pythonista

`requests` is already bundled. Copy `canvas_download.py` into Pythonista,
then in the console:

```python
import os; os.environ["CANVAS_TOKEN"] = "paste-your-token-here"
import canvas_download; canvas_download.main()
```

## 3. Useful flags

| Flag | Purpose |
| --- | --- |
| `--host canvas.mit.edu` | Canvas hostname (default already MIT) |
| `--out ./canvas` | Output directory |
| `--course-ids 1234,5678` | Only these course IDs |
| `--enrollment-state active` | `all` (default), `active`, `completed`, `invited_or_pending` |
| `--skip-files` | Skip large binary downloads (fastest test run) |
| `--skip-pages` / `--skip-announcements` / `--skip-modules` / `--skip-assignments` | Skip a section |

The script is restartable: already-downloaded files with matching size are
skipped on re-runs.

## 4. Output layout

```
canvas/
  _courses.json
  1234_6.1010-Fundamentals/
    _course.json
    syllabus.html
    modules/_modules.json
    pages/<title>.html
    announcements/<id>_<title>.html
    assignments/<id>_<name>/
      assignment.json
      description.html
      submission.json
      submission_attachments/...
    files/<canvas-folder-tree>/...
```

## Notes

- The script uses the official Canvas REST API and respects rate limits.
- Quizzes, discussion replies, and grades aren't downloaded yet — add an
  endpoint in the script if you need them (`/courses/:id/quizzes`,
  `/courses/:id/discussion_topics`, `/courses/:id/enrollments`).
- This is not the same as Canvas's built-in *Export Course Content*
  (which only instructors can run).
