#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
ÖSYM 2026 DUS 2. Dönem Tercih Robotu Veri Ayrıştırıcı
-----------------------------------------------------
Bu betik ÖSYM tarafından yayımlanan resmi DUS PDF belgelerini ayrıştırır:
1. 2026 DUS 2. Dönem Kontenjan Planlaması (kontenjanlar-tablosu-hd1fa1-30091541.pdf)
2. 2026 DUS 1. Dönem Min-Max Puanları (minmax22062026.pdf)
3. 2026 DUS 1. Dönem Ek Yerleştirme Min-Max Puanları (2026-dus-1donem-ek-...)
4. 2025 DUS 2. Dönem Min-Max Puanları (dus2_minmax27112025.pdf)
5. 2025 DUS 1. Dönem Min-Max Puanları (minmax_ds1d04072025.pdf)

Çıktı:
- data/dus_programs.js (window.DATA_DUS_PROGRAMS)
"""

import os
import sys
import json
import re
import fitz

sys.stdout.reconfigure(encoding='utf-8')

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DUS_DIR = r"C:\Users\yakupcontarli\Downloads\Teercih\dus"

FILE_PLAN = os.path.join(DUS_DIR, "kontenjanlar-tablosu-hd1fa1-30091541.pdf")
FILE_2026_1 = os.path.join(DUS_DIR, "minmax22062026.pdf")
FILE_2026_1_EK = os.path.join(
    DUS_DIR,
    "2026-dus-1donem-ek-yerlestirme-sonuclarina-liskin-en-kucuk-ve-en-buyuk-puanlar-genelyabanci-uyruklu-50gdmb-05090237.pdf",
)
FILE_2025_2 = os.path.join(DUS_DIR, "dus2_minmax27112025.pdf")
FILE_2025_1 = os.path.join(DUS_DIR, "minmax_ds1d04072025.pdf")

OUTPUT_JS = os.path.join(REPO_ROOT, "data", "dus_programs.js")

CITY_NORMALIZE = {
    "Afyon": "Afyonkarahisar",
    "Antakya": "Hatay",
    "İçel": "Mersin",
}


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


def load_minmax_dus(pdf_path, label, sbu_civilian_min_code=None):
    """
    Parse historical DUS min-max PDF.
    Keys are (norm_inst, norm_brans, quota_type, is_askeri) to prevent
    civilian SBU Gulhane quotas from colliding with military/Icisleri Gulhane quotas.
    """
    print(f"Parsing {label} from {os.path.basename(pdf_path)}...")
    doc = fitz.open(pdf_path)
    records = {}
    branch_scores = {}

    for page in doc:
        for tab in page.find_tables().tables:
            for r in tab.extract():
                if not (r and r[0] and r[0].strip().isdigit() and len(r[0].strip()) == 9):
                    continue
                code = r[0].strip()
                prog = r[1].strip().replace("\n", " ") if len(r) > 1 and r[1] else ""
                qt_raw = r[2].strip() if len(r) > 2 and r[2] else "Genel"
                kont = to_int(r[3]) if len(r) > 3 else 0
                yer = to_int(r[4]) if len(r) > 4 else 0
                bos = to_int(r[5]) if len(r) > 5 else 0
                min_s = r[6].strip() if len(r) > 6 and r[6] else "--"
                max_s = r[7].strip() if len(r) > 7 and r[7] else "--"

                parts = prog.split("/")
                inst_part = " ".join(parts[:-1])
                brans_part = parts[-1].strip()
                qt = "yabanci" if "Yabanc" in qt_raw else "genel"

                is_askeri = False
                if "komutan" in norm(inst_part):
                    is_askeri = True
                elif (
                    sbu_civilian_min_code
                    and code.startswith("111000")
                    and int(code) < sbu_civilian_min_code
                    and qt == "genel"
                ):
                    is_askeri = True

                min_val = parse_float_tr(min_s)
                max_val = parse_float_tr(max_s)

                key = (norm_inst(inst_part), norm(brans_part), qt, is_askeri)
                records[key] = {
                    "code": code,
                    "kont": kont,
                    "yer": yer,
                    "bos": bos,
                    "min_p": min_s if min_s else "--",
                    "max_p": max_s if max_s else "--",
                    "min_val": min_val,
                    "max_val": max_val,
                }

                # Branch averages are calculated over civilian General quotas
                if qt == "genel" and not is_askeri and min_val is not None:
                    bn = norm(brans_part)
                    branch_scores.setdefault(bn, []).append(min_val)

    branch_avgs = {bn: round(sum(vals) / len(vals), 2) for bn, vals in branch_scores.items() if vals}
    print(f"  [{label}] {len(records)} unique keys extracted, {len(branch_avgs)} branch averages.")
    return records, branch_avgs


def parse_active_dus_2026_2(pdf_path):
    print(f"Parsing 2026 DUS 2. Dönem Kontenjan Planlaması from {os.path.basename(pdf_path)}...")
    doc = fitz.open(pdf_path)
    items = []
    idx = 0

    for page in doc:
        for tab in page.find_tables().tables:
            for r in tab.extract():
                if not r or not r[0] or r[0].strip() == "SINIF":
                    continue
                idx += 1
                sinif = r[0].strip()
                tur = r[1].strip().replace("\n", " ") if len(r) > 1 and r[1] else "ÜNİ"
                il_raw = r[2].strip() if len(r) > 2 and r[2] else ""
                kurum = r[3].strip().replace("\n", " ") if len(r) > 3 and r[3] else ""
                brans = r[4].strip().replace("\n", " ") if len(r) > 4 and r[4] else ""
                kont = to_int(r[5]) if len(r) > 5 else 0

                city = CITY_NORMALIZE.get(il_raw, il_raw)

                if tur == "ÜNİ":
                    tur_tag = "Üniversite (Genel)"
                    qt = "genel"
                    is_askeri = False
                elif tur == "YBU":
                    tur_tag = "Yabancı Uyruklu (YBU)"
                    qt = "yabanci"
                    is_askeri = False
                elif tur == "MAP":
                    tur_tag = "Misafir Askeri Personel (MAP)"
                    qt = "yabanci"
                    is_askeri = False
                elif "İçişleri" in tur:
                    tur_tag = "İçişleri Bakanlığı (Jandarma)"
                    qt = "genel"
                    is_askeri = True
                else:
                    tur_tag = tur
                    qt = "genel"
                    is_askeri = False

                items.append({
                    "id": f"DUS26_{idx:03d}",
                    "sinif": sinif,
                    "tur": tur,
                    "tur_tag": tur_tag,
                    "quota_type": qt,
                    "is_askeri": is_askeri,
                    "city": city,
                    "kurum": kurum,
                    "brans": tr_title(brans),
                    "brans_raw": brans,
                    "kont_2026_2": kont,
                })

    print(f"  Extracted {len(items)} active 2026-DUS 2. Dönem quotas (Total Kontenjan: {sum(i['kont_2026_2'] for i in items)}).")
    return items


def main():
    print("=" * 65)
    print("🦷 Starting 2026-DUS 2. Dönem Tercih Robotu Data Processing")
    print("=" * 65)

    programs = parse_active_dus_2026_2(FILE_PLAN)

    # SBU civilian Gulhane alphabetical block starts at:
    # 2026-1: 111000143, 2025-2: 111000115, 2025-1: 111000164
    h26_1, avg26_1 = load_minmax_dus(FILE_2026_1, "2026-DUS 1. Dönem", sbu_civilian_min_code=111000143)
    h26_1_ek, _ = load_minmax_dus(FILE_2026_1_EK, "2026-DUS 1. Dönem Ek")
    h25_2, avg25_2 = load_minmax_dus(FILE_2025_2, "2025-DUS 2. Dönem", sbu_civilian_min_code=111000115)
    h25_1, avg25_1 = load_minmax_dus(FILE_2025_1, "2025-DUS 1. Dönem", sbu_civilian_min_code=111000164)

    m26_1 = m26_1_ek = m25_2 = m25_1 = m_any = 0

    for item in programs:
        key = (norm_inst(item["kurum"]), norm(item["brans_raw"]), item["quota_type"], item["is_askeri"])
        bn = norm(item["brans_raw"])

        # 2026-1
        if key in h26_1:
            m26_1 += 1
            info = h26_1[key]
            item["has_2026_1"] = True
            item["ref_code_2026_1"] = info["code"]
            item["kont_2026_1"] = info["kont"]
            item["yer_2026_1"] = info["yer"]
            item["bos_2026_1"] = info["bos"]
            item["min_2026_1"] = info["min_p"]
            item["min_2026_1_val"] = info["min_val"]
            item["max_2026_1"] = info["max_p"]
            item["max_2026_1_val"] = info["max_val"]
        else:
            item["has_2026_1"] = False
            item["ref_code_2026_1"] = ""
            item["kont_2026_1"] = None
            item["yer_2026_1"] = None
            item["bos_2026_1"] = None
            item["min_2026_1"] = "--"
            item["min_2026_1_val"] = None
            item["max_2026_1"] = "--"
            item["max_2026_1_val"] = None

        # 2026-1 Ek
        if key in h26_1_ek:
            m26_1_ek += 1
            info = h26_1_ek[key]
            item["has_2026_1_ek"] = True
            item["kont_2026_1_ek"] = info["kont"]
            item["yer_2026_1_ek"] = info["yer"]
            item["min_2026_1_ek"] = info["min_p"]
            item["min_2026_1_ek_val"] = info["min_val"]
            item["max_2026_1_ek"] = info["max_p"]
        else:
            item["has_2026_1_ek"] = False
            item["kont_2026_1_ek"] = None
            item["yer_2026_1_ek"] = None
            item["min_2026_1_ek"] = "--"
            item["min_2026_1_ek_val"] = None
            item["max_2026_1_ek"] = "--"

        # 2025-2
        if key in h25_2:
            m25_2 += 1
            info = h25_2[key]
            item["has_2025_2"] = True
            item["kont_2025_2"] = info["kont"]
            item["yer_2025_2"] = info["yer"]
            item["bos_2025_2"] = info["bos"]
            item["min_2025_2"] = info["min_p"]
            item["min_2025_2_val"] = info["min_val"]
            item["max_2025_2"] = info["max_p"]
            item["max_2025_2_val"] = info["max_val"]
        else:
            item["has_2025_2"] = False
            item["kont_2025_2"] = None
            item["yer_2025_2"] = None
            item["bos_2025_2"] = None
            item["min_2025_2"] = "--"
            item["min_2025_2_val"] = None
            item["max_2025_2"] = "--"
            item["max_2025_2_val"] = None

        # 2025-1
        if key in h25_1:
            m25_1 += 1
            info = h25_1[key]
            item["has_2025_1"] = True
            item["kont_2025_1"] = info["kont"]
            item["yer_2025_1"] = info["yer"]
            item["bos_2025_1"] = info["bos"]
            item["min_2025_1"] = info["min_p"]
            item["min_2025_1_val"] = info["min_val"]
            item["max_2025_1"] = info["max_p"]
            item["max_2025_1_val"] = info["max_val"]
        else:
            item["has_2025_1"] = False
            item["kont_2025_1"] = None
            item["yer_2025_1"] = None
            item["bos_2025_1"] = None
            item["min_2025_1"] = "--"
            item["min_2025_1_val"] = None
            item["max_2025_1"] = "--"
            item["max_2025_1_val"] = None

        # Branch averages
        item["branch_avg_26_1"] = avg26_1.get(bn)
        item["branch_avg_25_2"] = avg25_2.get(bn)
        item["branch_avg_25_1"] = avg25_1.get(bn)

        # Latest available min score (for sorting/filtering)
        latest_val = (
            item["min_2026_1_val"]
            if item["min_2026_1_val"] is not None
            else (item["min_2025_2_val"] if item["min_2025_2_val"] is not None else item["min_2025_1_val"])
        )
        latest_str = (
            item["min_2026_1"]
            if item["min_2026_1_val"] is not None
            else (item["min_2025_2"] if item["min_2025_2_val"] is not None else item["min_2025_1"])
        )
        item["latest_score_val"] = latest_val
        item["latest_score_str"] = latest_str if latest_val is not None else "--"

        if item["has_2026_1"] or item["has_2025_2"] or item["has_2025_1"] or item["has_2026_1_ek"]:
            m_any += 1

    total_kont = sum(p["kont_2026_2"] for p in programs)
    print("\n--- 2026-DUS 2. DÖNEM MERGE SUMMARY ---")
    print(f"Total active programs: {len(programs)}")
    print(f"Total 2026/2 Kontenjan: {total_kont}")
    print(f"Matched 2026-1: {m26_1} | 2026-1 Ek: {m26_1_ek} | 2025-2: {m25_2} | 2025-1: {m25_1}")
    print(f"Programs with >=1 historical period: {m_any} ({m_any / len(programs) * 100:.1f}%)")

    assert len(programs) == 428, f"Expected 428 DUS programs, got {len(programs)}"
    assert total_kont == 895, f"Expected 895 total kontenjan, got {total_kont}"

    out_js = f"window.DATA_DUS_PROGRAMS = {json.dumps(programs, ensure_ascii=False, indent=2)};\n"
    with open(OUTPUT_JS, "w", encoding="utf-8") as f:
        f.write(out_js)

    print(f"Saved {OUTPUT_JS} ({os.path.getsize(OUTPUT_JS):,} bytes)!")


if __name__ == "__main__":
    main()
