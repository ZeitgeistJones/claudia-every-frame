"""
Build the Raw companion mosaic for every existing edition.

Raw = same portrait + same photo pool, each photo once, zero tint/overlay,
and a different seed so the layout is not a copy of Matched.

Does not rebuild Matched mosaics. Writes:
  public/archives/<id>/raw/
  public/mosaic-raw/  (for the current live edition)

Usage
  .venv/Scripts/python.exe pipeline/build_raw_batch.py
  .venv/Scripts/python.exe pipeline/build_raw_batch.py --only fable,aero
"""
from __future__ import annotations

import argparse
import json
import shutil
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import editions  # noqa: E402
import film_stills  # noqa: E402

ROOT = editions.ROOT


def log(msg: str) -> None:
    print(f"[raw-batch] {msg}", flush=True)


def run_raw(*, out: Path, target: str, seed: int, portrait_film: str | None) -> None:
    if out.exists():
        shutil.rmtree(out)
    out.mkdir(parents=True)
    cmd = [
        sys.executable,
        str(ROOT / "pipeline/build_mosaic.py"),
        "--no-refresh",
        "--max-uses",
        "1",
        "--target",
        target,
        "--out",
        str(out),
        "--seed",
        str(seed),
        "--alpha",
        "0",
        "--alpha-ab",
        "0",
        "--beta",
        "0",
        "--contrast",
        "1",
    ]
    if portrait_film:
        cmd.extend(["--portrait-film", portrait_film])
    log(" ".join(cmd))
    subprocess.check_call(cmd, cwd=str(ROOT))


def patch_edition_paths(edition_id: str) -> None:
    data = editions.load_editions()
    changed = False
    for e in data.get("editions", []):
        if e.get("id") != edition_id:
            continue
        paths = e.setdefault("paths", {})
        counts = e.setdefault("counts", {})
        paths["raw"] = f"/archives/{edition_id}/raw"
        raw_counts = editions.read_counts(editions.ARCHIVES / edition_id / "raw")
        if raw_counts:
            counts["rawUnique"] = raw_counts.get("unique")
            counts["rawTiles"] = raw_counts.get("tiles")
        changed = True
        break
    if changed:
        editions.save_editions(data)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", help="comma-separated edition ids")
    ap.add_argument("--skip-existing", action="store_true", help="skip editions that already have raw/")
    args = ap.parse_args()

    data = editions.load_editions()
    current = data.get("current")
    editions_list = list(data.get("editions") or [])
    if args.only:
        want = {x.strip() for x in args.only.split(",") if x.strip()}
        editions_list = [e for e in editions_list if e.get("id") in want]
        missing = want - {e.get("id") for e in editions_list}
        if missing:
            raise SystemExit(f"unknown edition ids: {sorted(missing)}")

    log(f"{len(editions_list)} edition(s): {[e.get('id') for e in editions_list]}")

    for e in editions_list:
        eid = e["id"]
        target = (e.get("targets") or {}).get("all")
        if not target:
            log(f"skip {eid}: no targets.all")
            continue
        dest = editions.ARCHIVES / eid / "raw"
        if args.skip_existing and (dest / "report.json").exists():
            log(f"skip {eid}: raw already present")
            continue

        # Cut-frame portraits need --portrait-film so the builder can resolve them.
        portrait_film = None
        try:
            frames = {it["id"] for it in film_stills.items_for(eid)}
            if target in frames:
                portrait_film = eid
        except Exception as err:  # noqa: BLE001
            log(f"{eid}: could not probe cut frames ({err}); building without --portrait-film")

        log(f"=== {eid} target={target} seed={editions.raw_seed(eid)} ===")
        run_raw(
            out=dest,
            target=target,
            seed=editions.raw_seed(eid),
            portrait_film=portrait_film,
        )
        patch_edition_paths(eid)

        if eid == current:
            if editions.CURRENT_RAW.exists():
                shutil.rmtree(editions.CURRENT_RAW)
            shutil.copytree(dest, editions.CURRENT_RAW)
            log(f"copied {eid} raw → public/mosaic-raw")

        log(f"done {eid}: {json.dumps(editions.read_counts(dest))}")

    log("all done")


if __name__ == "__main__":
    main()
