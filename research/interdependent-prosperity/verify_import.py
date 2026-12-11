"""Verify byte identity of the historical public import; not scientific validation."""
from pathlib import Path
import hashlib
import json
import sys

def main():
    root = Path(__file__).resolve().parent
    manifest = json.loads((root / "MANIFEST.json").read_text(encoding="utf-8"))
    errors = []
    seen = set()
    for record in manifest["files"]:
        name = record["path"]
        path = (root / name).resolve()
        if name in seen or not path.is_relative_to(root):
            errors.append(name + ": invalid manifest path")
            continue
        seen.add(name)
        try:
            data = path.read_bytes()
        except OSError:
            errors.append(name + ": missing or unreadable")
            continue
        digest = hashlib.sha1(b"blob " + str(len(data)).encode("ascii") + b"\0" + data).hexdigest()
        if len(data) != record["bytes"] or digest != record["gitBlobSha1"]:
            errors.append(name + ": byte or blob mismatch")
    if len(seen) != manifest["exactImportedFileCount"]:
        errors.append("manifest count mismatch")
    print(json.dumps({"checked": len(seen), "matched": not errors, "errors": errors}, indent=2))
    return int(bool(errors))

if __name__ == "__main__":
    sys.exit(main())
