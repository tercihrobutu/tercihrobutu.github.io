#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
ÖSYM 2026 EUS Tercih Robotu Veri Ayrıştırıcı
--------------------------------------------
Bu betik ÖSYM tarafından yayımlanan resmi EUS PDF belgelerini ayrıştırır:
1. 2026 EUS Kontenjanları (kontenjanlar-tablosu-h239dy-06154725.pdf)
2. 2025 EUS Min-Max Puanları (eus_minmax27112025.pdf)
3. 2024 EUS Min-Max Puanları (eus_minmax20122024.pdf)
4. 2023 EUS Min-Max Puanları (minmax_ed28112023.pdf)

Çıktı:
- data/eus_programs.js (window.DATA_EUS_PROGRAMS & window.DATA_EUS_HISTORY)
"""

import os
import sys
import json
import re
import fitz

sys.stdout.reconfigure(encoding='utf-8')

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EUS_DIR = r"C:\Users\yakupcontarli\Downloads\Teercih\2026-eus"

FILE_KONT = os.path.join(EUS_DIR, "kontenjanlar-tablosu-h239dy-06154725.pdf")
FILE_2025 = os.path.join(EUS_DIR, "eus_minmax27112025.pdf")
FILE_2024 = os.path.join(EUS_DIR, "eus_minmax20122024.pdf")
FILE_2023 = os.path.join(EUS_DIR, "minmax_ed28112023.pdf")

OUTPUT_JS = os.path.join(REPO_ROOT, "data", "eus_programs.js")


def norm(s):
    if not s:
        return ""
    s = s.replace("İ", "i").replace("I", "ı").lower()
    for a, b in [
        ("ı", "i"), ("ğ", "g"), ("ü", "u"), ("ş", "s"), ("ö", "o"), ("ç", "c"),
        ("â", "a"), ("î", "i"), ("û", "u"), ("-", " "), ("–", " "),
    ]:
        s = s.replace(a, b)
    s = re.sub(r"\([^)]*\)", "", s)
    s = re.sub(r"[^a-z0-9\s]", " ", s)
    return " ".join(s.split())


def norm_inst(s):
    s = norm(s)
    s = (
        s.replace("bezm i alem vakif", "bezmialem")
        .replace("bezmi alem vakif", "bezmialem")
        .replace("bezmialem vakif", "bezmialem")
    )
    s = s.replace("eczacilik fakultesi", "").replace("fakultesi", "")
    return " ".join(s.split())


def parse_float_tr(val_str):
    if not val_str or val_str in ["--", "----", "-", ""]:
        return None
    try:
        clean = val_str.replace("*", "").strip().replace(",", ".")
        return round(float(clean), 5)
    except Exception:
        return None


def to_int(val_str):
    if not val_str:
        return 0
    clean = re.sub(r"[^\d]", "", str(val_str))
    return int(clean) if clean else 0


def load_eus_minmax(pdf_path, year_label):
    doc = fitz.open(pdf_path)
    records = {}
    scores = []
    for page in doc:
        for tab in page.find_tables().tables:
            for r in tab.extract():
                if not (r and r[0] and r[0].strip().isdigit() and len(r[0].strip()) == 9):
                    continue
                code = r[0].strip()
                prog = r[1].strip().replace("\n", " ")
                parts = prog.split("/")
                inst_part = " ".join(parts[:-1])
                kont = to_int(r[2])
                yer = to_int(r[3])
                bos = to_int(r[4])
                min_s = r[5].strip() if len(r) > 5 and r[5] else "--"
                max_s = r[6].strip() if len(r) > 6 and r[6] else "--"
                min_val = parse_float_tr(min_s)
                max_val = parse_float_tr(max_s)

                key = norm_inst(inst_part)
                records[key] = {
                    "code": code,
                    "prog_name": prog,
                    "kont": kont,
                    "yer": yer,
                    "bos": bos,
                    "min_p": min_s,
                    "max_p": max_s,
                    "min_val": min_val,
                    "max_val": max_val,
                }
                if min_val is not None:
                    scores.append(min_val)
    avg = round(sum(scores) / len(scores), 2) if scores else None
    print(f"  [{year_label}] {len(records)} programs, avg={avg}")
    return records, avg


def main():
    print("=" * 60)
    print("💊 Starting 2026-EUS Tercih Robotu Data Processing")
    print("=" * 60)

    doc = fitz.open(FILE_KONT)
    programs = []
    idx = 0
    for page in doc:
        for tab in page.find_tables().tables:
            for r in tab.extract():
                if not r or r[0].strip() == "İL":
                    continue
                idx += 1
                city = r[0].strip()
                kurum = r[1].strip().replace("\n", " ")
                brans = r[2].strip().replace("\n", " ")
                kont = to_int(r[3])
                programs.append({
                    "id": f"EUS26_{idx:02d}",
                    "city": city,
                    "kurum": kurum,
                    "brans": brans,
                    "tur": "Vakıf" if "Bezmialem" in kurum else "Devlet",
                    "kont_2026": kont,
                })

    h25, avg25 = load_eus_minmax(FILE_2025, "2025-EUS")
    h24, avg24 = load_eus_minmax(FILE_2024, "2024-EUS")
    h23, avg23 = load_eus_minmax(FILE_2023, "2023-EUS")

    matched_keys = set()
    for item in programs:
        key = norm_inst(item["kurum"])
        matched_keys.add(key)

        for yr, h, avg in [("2025", h25, avg25), ("2024", h24, avg24), ("2023", h23, avg23)]:
            if key in h:
                info = h[key]
                item[f"has_{yr}"] = True
                item[f"ref_code_{yr}"] = info["code"]
                item[f"kont_{yr}"] = info["kont"]
                item[f"yer_{yr}"] = info["yer"]
                item[f"min_{yr}"] = info["min_p"]
                item[f"min_{yr}_val"] = info["min_val"]
                item[f"max_{yr}"] = info["max_p"]
                item[f"max_{yr}_val"] = info["max_val"]
            else:
                item[f"has_{yr}"] = False
                item[f"ref_code_{yr}"] = ""
                item[f"kont_{yr}"] = None
                item[f"yer_{yr}"] = None
                item[f"min_{yr}"] = "--"
                item[f"min_{yr}_val"] = None
                item[f"max_{yr}"] = "--"
                item[f"max_{yr}_val"] = None
            item[f"avg_{yr}"] = avg

        latest_val = item["min_2025_val"] or item["min_2024_val"] or item["min_2023_val"]
        latest_str = item["min_2025"] if item["min_2025_val"] else (item["min_2024"] if item["min_2024_val"] else item["min_2023"])
        item["latest_score_val"] = latest_val
        item["latest_score_str"] = latest_str

    # Also capture historical-only universities (e.g., İstanbul Üniversitesi)
    history_only = []
    all_hist_keys = sorted(set(h25.keys()) | set(h24.keys()) | set(h23.keys()))
    for k in all_hist_keys:
        if k not in matched_keys:
            sample_name = (h25.get(k) or h24.get(k) or h23.get(k))["prog_name"]
            entry = {"key": k, "prog_name": sample_name}
            for yr, h in [("2025", h25), ("2024", h24), ("2023", h23)]:
                if k in h:
                    entry[f"kont_{yr}"] = h[k]["kont"]
                    entry[f"min_{yr}"] = h[k]["min_p"]
                    entry[f"max_{yr}"] = h[k]["max_p"]
                else:
                    entry[f"kont_{yr}"] = None
                    entry[f"min_{yr}"] = "--"
                    entry[f"max_{yr}"] = "--"
            history_only.append(entry)

    total_kont = sum(p["kont_2026"] for p in programs)
    print(f"\nActive 2026-EUS programs: {len(programs)} (Total Kontenjan: {total_kont})")
    print(f"Historical-only institutions (not in 2026 guide): {len(history_only)} -> {[x['prog_name'] for x in history_only]}")

    assert len(programs) == 9, f"Expected 9 EUS programs, got {len(programs)}"
    assert total_kont == 18, f"Expected 18 EUS kontenjan, got {total_kont}"

    out_js = (
        f"window.DATA_EUS_PROGRAMS = {json.dumps(programs, ensure_ascii=False, indent=2)};\n"
        f"window.DATA_EUS_HISTORY_ONLY = {json.dumps(history_only, ensure_ascii=False, indent=2)};\n"
    )
    with open(OUTPUT_JS, "w", encoding="utf-8") as f:
        f.write(out_js)

    print(f"Saved {OUTPUT_JS} ({os.path.getsize(OUTPUT_JS):,} bytes)!")


if __name__ == "__main__":
    main()
