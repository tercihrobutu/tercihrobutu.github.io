#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
ÖSYM 2026 EUS Yerleştirme Sonuçları Ayrıştırıcı & Veri Birleştirici
------------------------------------------------------------------
Bu betik ÖSYM 2026-EUS resmi yerleştirme sonuçları PDF belgesini ayrıştırır:
Dosya: 2026-eus-yerlestirme-sonuclarina-liskin-en-kucuk-ve-en-buyuk-puanlar-x6omob-24114446.pdf

Çıktı:
- data/eus_programs.js (window.DATA_EUS_PROGRAMS güncellenir)
"""

import os
import sys
import json
import re
import pdfplumber

sys.stdout.reconfigure(encoding="utf-8")

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PDF_PATH = r"C:\Users\Dell\Downloads\osym-25122026\2026-eus-yerlestirme-sonuclarina-liskin-en-kucuk-ve-en-buyuk-puanlar-x6omob-24114446.pdf"
PROGRAMS_JS_PATH = os.path.join(REPO_ROOT, "data", "eus_programs.js")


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


def extract_eus_2026_results(pdf_path):
    print(f"Reading 2026-EUS Results PDF: {pdf_path}...")
    results = {}
    scores = []
    with pdfplumber.open(pdf_path) as pdf:
        for page in pdf.pages:
            for tab in page.extract_tables():
                for r in tab:
                    if not (r and r[0]):
                        continue
                    code = str(r[0]).strip()
                    if not (code.isdigit() and len(code) == 9):
                        continue

                    prog = str(r[1] or "").replace("\n", " ").strip()
                    parts = prog.split("/")
                    inst_part = " ".join(parts[:-1])
                    kont = to_int(r[2]) if len(r) > 2 else 0
                    yer = to_int(r[3]) if len(r) > 3 else 0
                    bos = to_int(r[4]) if len(r) > 4 else 0
                    min_s = str(r[5] or "--").strip() if len(r) > 5 else "--"
                    max_s = str(r[6] or "--").strip() if len(r) > 6 else "--"

                    min_val = parse_float_tr(min_s)
                    max_val = parse_float_tr(max_s)
                    if min_val is not None:
                        scores.append(min_val)

                    results[norm_inst(inst_part)] = {
                        "code": code,
                        "kont": kont,
                        "yer": yer,
                        "bos": bos,
                        "min_p": min_s if min_s else "--",
                        "max_p": max_s if max_s else "--",
                        "min_val": min_val,
                        "max_val": max_val,
                    }

    avg26 = round(sum(scores) / len(scores), 2) if scores else None
    print(f"Extracted {len(results)} EUS 2026 results, avg={avg26}")
    return results, avg26


def merge_and_update(results, avg26):
    with open(PROGRAMS_JS_PATH, "r", encoding="utf-8") as f:
        content = f.read()

    m_prog = re.search(r"window\.DATA_EUS_PROGRAMS\s*=\s*(\[.*?\]);", content, re.DOTALL)
    m_hist = re.search(r"window\.DATA_EUS_HISTORY_ONLY\s*=\s*(\[.*?\]);", content, re.DOTALL)
    if not m_prog or not m_hist:
        raise ValueError("Could not parse data/eus_programs.js!")

    programs = json.loads(m_prog.group(1))
    history_only = json.loads(m_hist.group(1))

    for item in programs:
        key = norm_inst(item["kurum"])
        if key not in results:
            raise ValueError(f"EUS program missing from results PDF: {item['kurum']}")
        r = results[key]
        assert item["kont_2026"] == r["kont"], f"Kont mismatch for {item['kurum']}"
        item["code_2026"] = r["code"]
        item["has_2026"] = True
        item["yer_2026"] = r["yer"]
        item["bos_2026"] = r["bos"]
        item["min_2026"] = r["min_p"]
        item["min_2026_val"] = r["min_val"]
        item["max_2026"] = r["max_p"]
        item["max_2026_val"] = r["max_val"]
        item["avg_2026"] = avg26
        if r["min_val"] is not None:
            item["latest_score_val"] = r["min_val"]
            item["latest_score_str"] = r["min_p"]

    tot_kont = sum(p["kont_2026"] for p in programs)
    tot_yer = sum(p["yer_2026"] for p in programs)
    tot_bos = sum(p["bos_2026"] for p in programs)
    print(f"Merged 2026-EUS: {len(programs)} programs, Kont={tot_kont}, Yer={tot_yer}, Bos={tot_bos}, Avg={avg26}")

    assert len(programs) == 9
    assert tot_kont == 18
    assert tot_yer == 18
    assert tot_bos == 0

    out_js = (
        f"window.DATA_EUS_PROGRAMS = {json.dumps(programs, ensure_ascii=False, indent=2)};\n"
        f"window.DATA_EUS_HISTORY_ONLY = {json.dumps(history_only, ensure_ascii=False, indent=2)};\n"
    )
    with open(PROGRAMS_JS_PATH, "w", encoding="utf-8") as f:
        f.write(out_js)
    print(f"Saved {PROGRAMS_JS_PATH} ({os.path.getsize(PROGRAMS_JS_PATH):,} bytes)!")


if __name__ == "__main__":
    res, avg26 = extract_eus_2026_results(PDF_PATH)
    merge_and_update(res, avg26)
    print("ALL 2026-EUS RESULTS MERGED & VERIFIED!")
