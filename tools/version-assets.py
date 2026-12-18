"""Tag every stylesheet and script link in the site's HTML with a fingerprint of the
file it points to, e.g. assets/project.css?v=1a2b3c4d.

GitHub Pages lets browsers reuse files for 10 minutes. Without a tag, a browser can pair
a freshly deployed page with a stale cached stylesheet. A tag that changes whenever the
file changes makes browsers fetch the new file.

Run from the repo root after changing anything in assets/:  python3 tools/version-assets.py
"""
import hashlib, pathlib, re

root = pathlib.Path(__file__).resolve().parent.parent
link = re.compile(r'((?:href|src)=")([^"]*?assets/[^"?]+\.(?:css|js))(?:\?v=[0-9a-f]+)?(")')

def tag(html_path, m):
    target = (html_path.parent / m.group(2)).resolve()
    digest = hashlib.sha256(target.read_bytes()).hexdigest()[:8]
    return f"{m.group(1)}{m.group(2)}?v={digest}{m.group(3)}"

changed = 0
for page in sorted(root.rglob("*.html")):
    if any(part.startswith(".") for part in page.relative_to(root).parts):
        continue
    text = page.read_text(encoding="utf-8")
    new = link.sub(lambda m: tag(page, m), text)
    if new != text:
        page.write_text(new, encoding="utf-8")
        changed += 1
        print("tagged", page.relative_to(root))
print(f"{changed} page(s) updated")
