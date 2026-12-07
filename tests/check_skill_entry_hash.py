#!/usr/bin/env python3
"""Verify a delivery package's SKILL.md entry and SHA-256 (read-only)."""
import argparse
import hashlib
import json
import re
import sys
from pathlib import Path

EXPECTED_NAME = "legal-career-advisor"
SHA_RE = re.compile(r"^[0-9a-fA-F]{64}$")
FIELD_RE = re.compile(r"(?im)^\s*(?:[-*]\s*)?(?:[\w.-]*skill_sha256|SKILL\.md\s*SHA-256)\s*[:=]\s*[\"'`]?([0-9a-fA-F]{64})[\"'`]?\s*$")


def from_record(path):
    text = path.read_text(encoding="utf-8-sig")
    try:
        obj = json.loads(text)
    except json.JSONDecodeError:
        obj = None
    if isinstance(obj, dict) and isinstance(obj.get("skill_sha256"), str):
        value = obj["skill_sha256"]
        if not SHA_RE.fullmatch(value):
            raise ValueError("record skill_sha256 is not a full 64-character hexadecimal hash")
        return value.lower()
    matches = {m.lower() for m in FIELD_RE.findall(text)}
    if not matches:
        raise ValueError("No complete 64-character skill_sha256 / SKILL.md SHA-256 field found in record")
    if len(matches) != 1:
        raise ValueError("Record contains conflicting SKILL.md SHA-256 values; specify --expected-sha256")
    return matches.pop()


def main():
    parser = argparse.ArgumentParser(description="Check final package SKILL.md first line and SHA-256")
    parser.add_argument("package", type=Path, help="path to the final legal-career-advisor directory")
    source = parser.add_mutually_exclusive_group()
    source.add_argument("--expected-sha256", help="full expected 64-character SKILL.md SHA-256")
    source.add_argument("--record", type=Path, help="preflight JSON or Markdown record with complete skill_sha256")
    args = parser.parse_args()
    root = args.package.expanduser().resolve()
    path = root / "SKILL.md"
    try:
        if not path.is_file():
            raise ValueError(f"Missing file: {path}")
        raw = path.read_bytes()
        if not raw:
            raise ValueError("SKILL.md is empty")
        expected = None
        if args.expected_sha256 is not None:
            if not SHA_RE.fullmatch(args.expected_sha256):
                raise ValueError("--expected-sha256 must be exactly 64 hexadecimal characters")
            expected = args.expected_sha256.lower()
        elif args.record is not None:
            expected = from_record(args.record.expanduser().resolve())
        # Hash the original bytes, including any BOM and original line endings.
        actual = hashlib.sha256(raw).hexdigest()
        has_bom = raw.startswith(b"\xef\xbb\xbf")
        try:
            text = raw.decode("utf-8")
        except UnicodeDecodeError as exc:
            raise ValueError(f"SKILL.md is not valid UTF-8: {exc}") from exc
        first_line = text.splitlines()[0] if text.splitlines() else ""
        frontmatter = re.match(r"\A---\r?\n(.*?)\r?\n---(?:\r?\n|\Z)", text, re.S)
        declared_name = None
        if frontmatter:
            match = re.search(r"(?m)^name:\s*([^#\r\n]+?)\s*$", frontmatter.group(1))
            if match:
                declared_name = match.group(1).strip().strip("\"'")
        checks = {
            "parent_directory_matches": root.name == EXPECTED_NAME,
            "no_utf8_bom": not has_bom,
            "first_line_is_frontmatter_delimiter": first_line == "---",
            "closing_frontmatter_delimiter_present": frontmatter is not None,
            "frontmatter_name_matches": declared_name == EXPECTED_NAME,
        }
        if expected is not None:
            checks["sha256_matches_expected"] = actual == expected
        result = {
            "file": str(path),
            "first_line": first_line,
            "frontmatter_name": declared_name,
            "sha256": actual,
            "expected_sha256": expected,
            "checks": checks,
            "result": "PASS" if all(checks.values()) else "FAIL",
        }
        print(json.dumps(result, ensure_ascii=False, indent=2))
        return 0 if all(checks.values()) else 1
    except (OSError, ValueError) as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    sys.exit(main())
