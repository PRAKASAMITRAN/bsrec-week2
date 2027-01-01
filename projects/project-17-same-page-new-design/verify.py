"""Offline verification script for Project 17 (Same Page, New Design).

Checks:
1. Required deliverables exist (before.html, after.html, after-editorial.html).
2. Visible text & <title> word-for-word parity across all three pages.
3. Strict offline-first compliance (zero http:// or https:// asset links).
4. Mobile responsiveness markers in after.html and after-editorial.html.
"""

from html.parser import HTMLParser
from pathlib import Path
import re
import sys


class VisibleTextExtractor(HTMLParser):
    """Extracts visible text and <title> text while ignoring style/script/svg."""

    def __init__(self) -> None:
        super().__init__()
        self._skip_depth = 0
        self._in_title = False
        self.title_chunks: list[str] = []
        self.body_chunks: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        tag_l = tag.lower()
        if tag_l in {"style", "script", "svg"}:
            self._skip_depth += 1
        elif tag_l == "title":
            self._in_title = True

    def handle_endtag(self, tag: str) -> None:
        tag_l = tag.lower()
        if tag_l in {"style", "script", "svg"} and self._skip_depth > 0:
            self._skip_depth -= 1
        elif tag_l == "title":
            self._in_title = False

    def handle_data(self, data: str) -> None:
        if self._skip_depth > 0:
            return
        if self._in_title:
            self.title_chunks.append(data)
        else:
            self.body_chunks.append(data)


def extract_words(html_text: str) -> tuple[list[str], list[str]]:
    parser = VisibleTextExtractor()
    parser.feed(html_text)
    parser.close()
    title_words = " ".join(parser.title_chunks).split()
    body_words = " ".join(parser.body_chunks).split()
    return title_words, body_words


def check_offline_assets(html_text: str, filename: str) -> list[str]:
    external_refs = re.findall(r'(?:src|href)\s*=\s*["\']https?://[^"\']+["\']', html_text, flags=re.I)
    if external_refs:
        return [f"{filename} contains external URL(s): {external_refs}"]
    return []


def check_mobile_rules(html_text: str, filename: str) -> list[str]:
    errors: list[str] = []
    if 'name="viewport"' not in html_text:
        errors.append(f"{filename} is missing viewport meta tag")
    if "@media" not in html_text:
        errors.append(f"{filename} is missing @media responsive breakpoints")
    if re.search(r"\bwidth\s*:\s*960px\b", html_text):
        errors.append(f"{filename} still contains fixed 960px width")
    return errors


def main() -> int:
    root = Path(__file__).resolve().parent
    targets = ["before.html", "after.html", "after-editorial.html"]

    parsed: dict[str, tuple[list[str], list[str]]] = {}
    errors: list[str] = []

    for name in targets:
        path = root / name
        if not path.exists():
            errors.append(f"Missing required file: {name}")
            continue
        content = path.read_text(encoding="utf-8")
        parsed[name] = extract_words(content)
        errors.extend(check_offline_assets(content, name))
        if name != "before.html":
            errors.extend(check_mobile_rules(content, name))

    if "before.html" in parsed:
        base_title, base_body = parsed["before.html"]
        for name in ["after.html", "after-editorial.html"]:
            if name not in parsed:
                continue
            title_words, body_words = parsed[name]
            if title_words != base_title:
                errors.append(f"Title mismatch in {name}: {title_words} != {base_title}")
            if body_words != base_body:
                errors.append(
                    f"Body word mismatch in {name}: {len(body_words)} words vs {len(base_body)} in before.html"
                )

    if errors:
        for err in errors:
            print(f"[FAIL] {err}")
        return 1

    base_title, base_body = parsed["before.html"]
    print(f"[PASS] All {len(targets)} HTML files verified offline-ready.")
    print(f"[PASS] Exact word parity confirmed: {len(base_body)} body words + {len(base_title)} title words.")
    print("[PASS] Mobile viewport & responsive @media rules verified in after.html and after-editorial.html.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
