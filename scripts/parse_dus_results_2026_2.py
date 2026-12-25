#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
ÖSYM 2026 DUS 2. Dönem Yerleştirme Sonuçları Ayrıştırıcı & Veri Birleştirici
-----------------------------------------------------------------------------
Bu betik ÖSYM 2026-DUS 2. Dönem resmi yerleştirme sonuçları PDF belgesini ayrıştırır:
Dosya: 2026-dus-2-donem-yerlestirme-sonuclarina-liskin-en-kucuk-ve-en-buyuk-puanlar-genelyabanci-uyruklu-s47uj0-24115153.pdf

Çıktı:
- data/dus_programs.js (window.DATA_DUS_PROGRAMS güncellenir)
"""

import os
import sys
import json
import re
import pdfplumber

sys.stdout.reconfigure(encoding="utf-8")

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PDF_PATH = r"C:\Users\Dell\Downloads\osym-25122026\2026-dus-2-donem-yerlestirme-sonuclarina-liskin-en-kucuk-ve-en-buyuk-puanlar-genelyabanci-uyruklu-s47uj0-24115153.pdf"
PROGRAMS_JS_PATH = os.path.join(REPO_ROOT, "data", "dus_programs.js")


def tr_title(text):
    if not text:
        return ""
    words = text.split()
    res = []
    for w in words:
        if not w:
            continue
        w_upper = w.upper()
        if w_upper in ["T.C.", "SBÜ", "MAP", "YBU", "MSB", "KKTC"]:
            res.append(w_upper)
            continue
        if w_upper == "VE":
            res.append("ve")
            continue
        first = w[0]
        rest = w[1:]
        if first in ("i", "İ"):
            first = "İ"
        elif first in ("ı", "I"):
            first = "I"
        else:
            first = first.upper()
        rest_clean = []
        for ch in rest:
            if ch == "I":
                rest_clean.append("ı")
            elif ch == "İ":
                rest_clean.append("i")
            else:
                rest_clean.append(ch.lower())
        res.append(first + "".join(rest_clean))
    return " ".join(res)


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
    s = s.replace("dis hekimligi fakultesi", "").replace("fakultesi", "")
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


def extract_dus_2026_2_results(pdf_path):
    print(f"Reading 2026-DUS 2. Dönem Results PDF: {pdf_path}...")
    results = {}
    with pdfplumber.open(pdf_path) as pdf:
        print(f"Total pages: {len(pdf.pages)}")
        for page in pdf.pages:
            for tab in page.extract_tables():
                for r in tab:
                    if not (r and r[0]):
                        continue
                    code = str(r[0]).strip()
                    if not (code.isdigit() and len(code) == 9):
                        continue

                    prog = str(r[1] or "").replace("\n", " ").strip()
                    qt_raw = str(r[2] or "Genel").strip()
                    kont = to_int(r[3]) if len(r) > 3 else 0
                    yer_raw = str(r[4] or "0").strip() if len(r) > 4 else "0"
                    yer = to_int(yer_raw)
                    bos = to_int(r[5]) if len(r) > 5 else 0
                    min_s = str(r[6] or "--").strip() if len(r) > 6 else "--"
                    max_s = str(r[7] or "--").strip() if len(r) > 7 else "--"

                    parts = prog.split("/")
                    inst_part = " ".join(parts[:-1])
                    brans_part = parts[-1].strip()
                    qt = "yabanci" if "Yabanc" in qt_raw else "genel"
                    # 111000101 is Icisleri (Jandarma) SBU Gulhane; 111000115+ are civilian Uni SBU
                    is_askeri = (code == "111000101")

                    min_val = parse_float_tr(min_s)
                    max_val = parse_float_tr(max_s)

                    key = (norm_inst(inst_part), norm(brans_part), qt, is_askeri)
                    results[key] = {
                        "code": code,
                        "inst_part": inst_part,
                        "brans_raw": brans_part,
                        "brans": tr_title(brans_part),
                        "qt": qt,
                        "is_askeri": is_askeri,
                        "kont": kont,
                        "yer": yer,
                        "yer_raw": yer_raw,
                        "has_overflow": "*" in yer_raw,
                        "bos": bos,
                        "min_p": min_s if min_s else "--",
                        "max_p": max_s if max_s else "--",
                        "min_val": min_val,
                        "max_val": max_val,
                    }

    print(f"Extracted {len(results)} unique DUS 2026/2 result records.")
    return results


def merge_and_update(results):
    with open(PROGRAMS_JS_PATH, "r", encoding="utf-8") as f:
        content = f.read()

    match = re.search(r"window\.DATA_DUS_PROGRAMS\s*=\s*(\[.*?\]);?\s*$", content, re.DOTALL)
    if not match:
        raise ValueError("Could not find window.DATA_DUS_PROGRAMS!")
    programs = json.loads(match.group(1))
    print(f"Existing programs in dus_programs.js: {len(programs)}")

    existing_keys = {}
    branch_avgs_hist = {}
    inst_meta_by_norm = {}
    for p in programs:
        key = (norm_inst(p["kurum"]), norm(p["brans_raw"]), p["quota_type"], p["is_askeri"])
        existing_keys[key] = p
        bn = norm(p["brans_raw"])
        branch_avgs_hist[bn] = {
            "26_1": p.get("branch_avg_26_1"),
            "25_2": p.get("branch_avg_25_2"),
            "25_1": p.get("branch_avg_25_1"),
        }
        inst_meta_by_norm[norm_inst(p["kurum"])] = {"city": p["city"], "kurum": p["kurum"]}

    # Add any programs present in official results PDF that weren't in initial Kontenjan Planlaması PDF
    next_idx = len(programs) + 1
    added = 0
    for key, r in results.items():
        if key not in existing_keys:
            ni = key[0]
            meta = inst_meta_by_norm.get(ni)
            if not meta:
                raise ValueError(f"Unknown institution for new result row: {r}")
            new_prog = {
                "id": f"DUS26_{next_idx:03d}",
                "sinif": "D",
                "tur": "ÜNİ" if r["qt"] == "genel" else "YBU",
                "tur_tag": "Üniversite (Genel)" if r["qt"] == "genel" else "Yabancı Uyruklu (YBU)",
                "quota_type": r["qt"],
                "is_askeri": r["is_askeri"],
                "city": meta["city"],
                "kurum": meta["kurum"],
                "brans": r["brans"],
                "brans_raw": r["brans_raw"],
                "kont_2026_2": r["kont"],
                "has_2026_1": False,
                "ref_code_2026_1": "",
                "kont_2026_1": None,
                "yer_2026_1": None,
                "bos_2026_1": None,
                "min_2026_1": "--",
                "min_2026_1_val": None,
                "max_2026_1": "--",
                "max_2026_1_val": None,
                "has_2026_1_ek": False,
                "kont_2026_1_ek": None,
                "yer_2026_1_ek": None,
                "min_2026_1_ek": "--",
                "min_2026_1_ek_val": None,
                "max_2026_1_ek": "--",
                "has_2025_2": False,
                "kont_2025_2": None,
                "yer_2025_2": None,
                "bos_2025_2": None,
                "min_2025_2": "--",
                "min_2025_2_val": None,
                "max_2025_2": "--",
                "max_2025_2_val": None,
                "has_2025_1": False,
                "kont_2025_1": None,
                "yer_2025_1": None,
                "bos_2025_1": None,
                "min_2025_1": "--",
                "min_2025_1_val": None,
                "max_2025_1": "--",
                "max_2025_1_val": None,
                "branch_avg_26_1": branch_avgs_hist.get(norm(r["brans_raw"]), {}).get("26_1"),
                "branch_avg_25_2": branch_avgs_hist.get(norm(r["brans_raw"]), {}).get("25_2"),
                "branch_avg_25_1": branch_avgs_hist.get(norm(r["brans_raw"]), {}).get("25_1"),
                "latest_score_val": None,
                "latest_score_str": "--",
            }
            programs.append(new_prog)
            existing_keys[key] = new_prog
            next_idx += 1
            added += 1
            print(f"  + Added new program from results: {r['code']} {meta['kurum']} - {r['brans']}")

    # Merge 2026/2 results and compute 2026/2 branch averages (over civilian Genel quotas)
    branch_scores_26_2 = {}
    matched = 0
    for item in programs:
        key = (norm_inst(item["kurum"]), norm(item["brans_raw"]), item["quota_type"], item["is_askeri"])
        if key not in results:
            raise ValueError(f"Program in dus_programs.js missing from results PDF: {item['id']} {key}")
        r = results[key]
        matched += 1
        item["code_2026_2"] = r["code"]
        item["has_2026_2"] = True
        item["kont_2026_2"] = r["kont"]
        item["yer_2026_2"] = r["yer"]
        item["yer_2026_2_raw"] = r["yer_raw"]
        item["has_overflow_2026_2"] = r["has_overflow"]
        item["bos_2026_2"] = r["bos"]
        item["min_2026_2"] = r["min_p"]
        item["min_2026_2_val"] = r["min_val"]
        item["max_2026_2"] = r["max_p"]
        item["max_2026_2_val"] = r["max_val"]

        if r["min_val"] is not None:
            item["latest_score_val"] = r["min_val"]
            item["latest_score_str"] = r["min_p"]
            if item["quota_type"] == "genel" and not item["is_askeri"]:
                bn = norm(item["brans_raw"])
                branch_scores_26_2.setdefault(bn, []).append(r["min_val"])

    branch_avg_26_2_map = {bn: round(sum(v) / len(v), 2) for bn, v in branch_scores_26_2.items() if v}
    for item in programs:
        item["branch_avg_26_2"] = branch_avg_26_2_map.get(norm(item["brans_raw"]))

    tot_kont = sum(p["kont_2026_2"] for p in programs)
    tot_yer = sum(p["yer_2026_2"] for p in programs)
    tot_bos = sum(p["bos_2026_2"] for p in programs)
    with_score = sum(1 for p in programs if p["min_2026_2_val"] is not None)
    overflow_cnt = sum(1 for p in programs if p["has_overflow_2026_2"])

    print("\n--- 2026-DUS 2. DÖNEM RESULTS MERGE SUMMARY ---")
    print(f"Total programs: {len(programs)} (matched={matched}, added={added})")
    print(f"Total Kontenjan: {tot_kont} | Yerleşen: {tot_yer} | Boş: {tot_bos}")
    print(f"Taban Puanı Oluşan Kadro: {with_score} | Boş Kalan Kadro: {len(programs) - with_score}")
    print(f"Eşit puanlı (*) ek yerleşen kadro sayısı: {overflow_cnt}")

    assert len(programs) == 430, f"Expected 430, got {len(programs)}"
    assert tot_kont == 897, f"Expected 897, got {tot_kont}"
    assert tot_yer == 918, f"Expected 918, got {tot_yer}"
    assert tot_bos == 1, f"Expected 1, got {tot_bos}"
    assert with_score == 429, f"Expected 429, got {with_score}"

    out_js = f"window.DATA_DUS_PROGRAMS = {json.dumps(programs, ensure_ascii=False, indent=2)};\n"
    with open(PROGRAMS_JS_PATH, "w", encoding="utf-8") as f:
        f.write(out_js)
    print(f"Saved {PROGRAMS_JS_PATH} ({os.path.getsize(PROGRAMS_JS_PATH):,} bytes)!")


if __name__ == "__main__":
    res = extract_dus_2026_2_results(PDF_PATH)
    merge_and_update(res)
    print("ALL 2026-DUS 2. DÖNEM RESULTS MERGED & VERIFIED!")
