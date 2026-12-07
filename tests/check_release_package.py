#!/usr/bin/env python3
"""Read-only static audit of a release candidate. Run from any directory."""
import argparse
import hashlib
import json
import re
import sys
from pathlib import Path
from urllib.parse import unquote

try:
    import yaml
except ImportError:
    raise SystemExit("PyYAML is required for this local preflight")

NAME = "legal-career-advisor"
LINK = re.compile(r"(?<!!)\[[^\]]*\]\(([^)]+)\)")
VALID_NAME = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")


def fail(errors, message):
    errors.append(message)


def read_yaml(path, errors):
    try:
        return yaml.safe_load(path.read_text(encoding="utf-8-sig"))
    except Exception as exc:
        fail(errors, f"YAML invalid: {path}: {exc}")
        return None


def walk_refs(obj):
    if isinstance(obj, dict):
        for key, value in obj.items():
            if key in ("evidence_refs", "rule_refs") and isinstance(value, list):
                for ref in value:
                    if isinstance(ref, str):
                        yield ref
            yield from walk_refs(value)
    elif isinstance(obj, list):
        for value in obj:
            yield from walk_refs(value)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("package", type=Path, help="final legal-career-advisor directory")
    ap.add_argument("--host", choices=("opencode", "m365"), default="opencode")
    args = ap.parse_args()
    root = args.package.resolve()
    errors, warnings = [], []
    skill = root / "SKILL.md"
    if not skill.is_file():
        raise SystemExit(f"missing {skill}")
    if root.name != NAME:
        fail(errors, f"parent directory {root.name!r} must be {NAME!r} for OpenCode") if args.host == "opencode" else warnings.append("Check host package naming")
    raw = skill.read_bytes()
    if raw.startswith(b"\xef\xbb\xbf"):
        fail(errors, "SKILL.md has UTF-8 BOM before frontmatter")
    text = raw.decode("utf-8-sig")
    match = re.match(r"\A---\r?\n(.*?)\r?\n---\r?\n", text, re.S)
    if not match:
        fail(errors, "SKILL.md must start with a complete YAML frontmatter block")
        meta, body = {}, ""
    else:
        try:
            meta = yaml.safe_load(match.group(1)) or {}
        except yaml.YAMLError as exc:
            fail(errors, f"frontmatter YAML invalid: {exc}")
            meta = {}
        body = text[match.end():]
        if not isinstance(meta, dict):
            fail(errors, "frontmatter must be a YAML mapping")
            meta = {}
    if meta.get("name") != NAME or not VALID_NAME.fullmatch(str(meta.get("name", ""))):
        fail(errors, "frontmatter name invalid or mismatched")
    description = meta.get("description")
    if not isinstance(description, str) or not 1 <= len(description) <= 1024:
        fail(errors, "description must be a string of 1..1024 characters")
    md = meta.get("metadata", {})
    if not isinstance(md, dict) or any(not isinstance(v, str) for v in md.values()):
        fail(errors, "metadata must be a string-to-string mapping")
    if isinstance(md, dict) and md.get("status") != "testing":
        warnings.append("metadata.status is not testing: require separate release decision")
    if args.host == "m365" and len(body) >= 20000:
        fail(errors, "M365 skill instruction body must be under 20000 characters")

    files = sorted(p for p in root.rglob("*") if p.is_file())
    if args.host == "m365":
        if len(files) > 350:
            fail(errors, "M365 file count exceeds 350")
        for item in files:
            if len(item.relative_to(root).parts) > 3:
                fail(errors, f"M365 directory depth exceeds 3: {item.relative_to(root)}")
    for p in files:
        rel = p.relative_to(root).as_posix()
        if any(x in p.parts for x in ("用户-001", "内部档案", ".git", "node_modules")):
            fail(errors, f"possible private/build artifact in package: {rel}")
        if p.suffix.lower() != ".md":
            continue
        body_text = p.read_text(encoding="utf-8-sig")
        for raw_link in LINK.findall(body_text):
            target = unquote(raw_link.strip().split()[0].strip("<>"))
            target = target.split("#", 1)[0].replace("\\_", "_")
            if not target or "://" in target or target.startswith(("mailto:", "#")):
                continue
            resolved = (p.parent / target).resolve()
            if not resolved.is_relative_to(root) or not resolved.is_file():
                fail(errors, f"broken/outside link: {rel} -> {target}")

    qa_path = root / "tests" / "skill-qa.yaml"
    if qa_path.is_file():
        qa = read_yaml(qa_path, errors)
        if isinstance(qa, dict):
            registry = qa.get("qa_registry", [])
            if not isinstance(registry, list):
                fail(errors, "qa_registry must be a list")
            else:
                ids = [x.get("id") for x in registry if isinstance(x, dict)]
                if len(ids) != len(set(ids)):
                    fail(errors, "duplicate QA IDs")
                for ref in walk_refs(registry):
                    resolved = (root / ref).resolve()
                    if not resolved.is_relative_to(root) or not resolved.is_file():
                        fail(errors, f"QA reference missing/outside package: {ref}")
                for item in registry:
                    if isinstance(item, dict) and item.get("id") in ("QA-001", "QA-023"):
                        if item.get("status") == "verified":
                            warnings.append(f"{item['id']} verified: confirm pending evidence closed")
    else:
        warnings.append("QA registry not bundled; QA references not checked")

    sample = root / "tests" / "evidence" / "dp-001" / "样例" / "PORT-DP-001.example.yaml"
    if sample.is_file():
        card = read_yaml(sample, errors)
        if not isinstance(card, dict) or card.get("record_kind") != "synthetic_workflow_example" or card.get("admission_status") != "not_admitted" or card.get("public_version_ref") is not None:
            fail(errors, "PORT example boundary fields invalid")
    else:
        warnings.append("PORT example absent: check whether intentionally excluded")

    manifest = {p.relative_to(root).as_posix(): hashlib.sha256(p.read_bytes()).hexdigest() for p in files}
    print(json.dumps({"package": str(root), "host": args.host,
                      "skill_sha256": hashlib.sha256(raw).hexdigest(),
                      "file_count": len(files), "manifest_sha256": hashlib.sha256(
                          json.dumps(manifest, sort_keys=True, ensure_ascii=False).encode("utf-8")
                      ).hexdigest(), "errors": errors, "warnings": warnings},
                     ensure_ascii=False, indent=2))
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
