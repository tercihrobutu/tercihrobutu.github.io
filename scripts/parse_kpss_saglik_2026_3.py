#!/usr/bin/env python3
"""
KPSS-2026/3 Sağlık Bakanlığı Sözleşmeli Pozisyonlar + Geçmiş Yıllar (2024/5, 2025/4, 2025/5)
PDF Ayrıştırıcı ve Karşılaştırma Analiz Motoru
"""
import json
import os
import re
import subprocess
import time
from collections import defaultdict
from concurrent.futures import ProcessPoolExecutor
import pdfplumber

DOWNLOADS_DIR = "downloads"
OUT_JSON = "artifacts/file_generation/ttl=63d/intermediate/kpss_saglik_2026_3_data.json"


def clean_ws(s):
    if not s:
        return ""
    return re.sub(r"\s+", " ", str(s)).strip()


def norm_tr(s):
    if not s:
        return ""
    s = clean_ws(s)
    # Turkish uppercase normalization
    rep = str.maketrans({"i": "İ", "ı": "I", "ğ": "Ğ", "ü": "Ü", "ş": "Ş", "ö": "Ö", "ç": "Ç"})
    s = s.translate(rep).upper()
    s = re.sub(r"\s+", " ", s).strip()
    return s


def norm_kurum_key(s):
    s = norm_tr(s)
    s = re.sub(r"^T\.?C\.?\s*SAĞLIK\s+BAKANLIĞI\s+", "", s)
    s = re.sub(r"\s*/\s*[^/]+\s*/\s*(TAŞRA|MERKEZ)\s*$", "", s)
    s = re.sub(r"[^A-ZÇĞİÖŞÜ0-9]+", " ", s)
    return re.sub(r"\s+", " ", s).strip()


def norm_unvan_key(s):
    s = norm_tr(s)
    # Normalize minor spacing differences around parentheses
    s = re.sub(r"\s*\(\s*", " (", s)
    s = re.sub(r"\s*\)\s*", ")", s)
    return re.sub(r"\s+", " ", s).strip()


def parse_nitelikler(pdf_path):
    """Parse 2026_3_nitelikler.pdf into dict keyed by qualification code."""
    nits = {}
    current_level = "ortaogretim"
    with pdfplumber.open(pdf_path) as pdf:
        for page in pdf.pages:
            txt = page.extract_text() or ""
            if "ORTAÖĞRETİM" in txt:
                current_level = "ortaogretim"
            elif "ÖN LİSANS" in txt:
                current_level = "onlisans"
            elif "LİSANS MEZUNLARI" in txt:
                current_level = "lisans"

            for table in page.extract_tables() or []:
                for row in table:
                    if not row:
                        continue
                    cells = [clean_ws(c) for c in row]
                    first = cells[0] if cells else ""
                    if not re.fullmatch(r"\d{4}", first):
                        continue
                    code = first
                    desc = cells[1] if len(cells) > 1 else ""
                    extra = [c for c in cells[2:] if c and c not in ("*", "-")]
                    if code not in nits:
                        nits[code] = {
                            "k": code,
                            "d": current_level,
                            "t": desc,
                            "a": [],
                        }
                    else:
                        if desc and len(desc) > len(nits[code]["t"]):
                            nits[code]["t"] = desc
                    if current_level == "ortaogretim":
                        # cells: [code, desc, alan_kodu, dal_no, alan_dal_adi]
                        if len(cells) >= 5 and cells[4]:
                            lbl = f"{cells[2]}/{cells[3]} {cells[4]}" if cells[2] else cells[4]
                            if lbl not in nits[code]["a"]:
                                nits[code]["a"].append(lbl)
                    else:
                        for c in extra:
                            if c not in nits[code]["a"]:
                                nits[code]["a"].append(c)
    return nits


def _parse_2026_page_chunk(args):
    pdf_path, level, start_idx, end_idx = args
    rows = []
    with pdfplumber.open(pdf_path) as pdf:
        for i in range(start_idx, end_idx):
            page = pdf.pages[i]
            tables = page.extract_tables() or []
            for table in tables:
                for row in table:
                    if not row or len(row) < 8:
                        continue
                    kod = clean_ws(row[0])
                    if not re.fullmatch(r"\d{9}", kod):
                        continue
                    sb = clean_ws(row[1])
                    kurum = clean_ws(row[2])
                    unvan = clean_ws(row[3])
                    il = clean_ws(row[4])
                    teskilat = clean_ws(row[5])
                    kont_str = clean_ws(row[6])
                    try:
                        kont = int(kont_str)
                    except ValueError:
                        kont = 0
                    # Nitelik columns are between col 7 and last col (aciklamalar)
                    nit_cols = row[7:-1]
                    nits = []
                    for nc in nit_cols:
                        c = clean_ws(nc)
                        if c and re.fullmatch(r"\d{4}", c):
                            nits.append(c)
                    aciklama = clean_ws(row[-1])
                    rows.append({
                        "kod": kod,
                        "sb": sb,
                        "d": level,
                        "kurum": kurum,
                        "unvan": unvan,
                        "il": il,
                        "t": teskilat,
                        "k": kont,
                        "n": nits,
                        "a": aciklama,
                    })
    return rows


def parse_2026_table(pdf_path, level):
    with pdfplumber.open(pdf_path) as pdf:
        num_pages = len(pdf.pages)
    workers = min(8, os.cpu_count() or 4)
    chunk_size = max(1, (num_pages + workers - 1) // workers)
    tasks = []
    for s in range(0, num_pages, chunk_size):
        tasks.append((pdf_path, level, s, min(num_pages, s + chunk_size)))
    all_rows = []
    with ProcessPoolExecutor(max_workers=workers) as ex:
        for part in ex.map(_parse_2026_page_chunk, tasks):
            all_rows.extend(part)

    # Cross-check count against pdftotext 9-digit ÖSYM codes
    txt = subprocess.check_output(["pdftotext", "-layout", pdf_path, "-"], text=True)
    regex_codes = re.findall(r"(?m)^\s*([123]03\d{6})\s+", txt)
    if len(all_rows) != len(regex_codes):
        print(f"WARNING [{level}]: pdfplumber={len(all_rows)} vs pdftotext={len(regex_codes)}")
    else:
        print(f"VERIFIED [{level}]: {len(all_rows)} rows match pdftotext 100%!")
    return all_rows


def parse_float_tr(s):
    if not s or s in ("--", "-", "..."):
        return None
    try:
        return float(s.replace(",", "."))
    except ValueError:
        return None


def parse_historical_pdf(pdf_path, period, level):
    """Parse ÖSYM Taban/Tavan Puan PDF using pdftotext -layout."""
    txt = subprocess.check_output(["pdftotext", "-layout", pdf_path, "-"], text=True)
    rows = []
    # Match lines starting with 9-digit program/kurum code
    line_re = re.compile(
        r"^\s*(\d{9})\s+(.+?)\s{2,}(.+?)\s+(\d+)\s+(\d+)\s+(\d+)\s+([0-9,]+|--)\s+([0-9,]+|--)\s*$"
    )
    # Fallback regex when program name & unvan are separated cleanly or tightly
    code_re = re.compile(r"^\s*(\d{9})\s+")
    missed = []
    for raw_line in txt.splitlines():
        if not code_re.match(raw_line):
            continue
        m = line_re.match(raw_line)
        if not m:
            # Try parsing from the right side (last 5 numeric tokens)
            parts = re.match(
                r"^\s*(\d{9})\s+(.*?)\s+(\d+)\s+(\d+)\s+(\d+)\s+([0-9,]+|--)\s+([0-9,]+|--)\s*$",
                raw_line,
            )
            if not parts:
                missed.append(raw_line[:120])
                continue
            kod = parts.group(1)
            mid = parts.group(2).rstrip()
            # Split mid at ' / TAŞRA' or ' / MERKEZ'
            tm = re.search(r"^(.*?/\s*(?:TAŞRA|MERKEZ))\s+(.+)$", mid)
            if tm:
                prog_str = clean_ws(tm.group(1))
                unvan_str = clean_ws(tm.group(2))
            else:
                # Split on 2+ spaces from right
                sp = re.split(r"\s{2,}", mid)
                prog_str = clean_ws(" ".join(sp[:-1])) if len(sp) > 1 else clean_ws(mid)
                unvan_str = clean_ws(sp[-1]) if len(sp) > 1 else ""
            kont = int(parts.group(3))
            yer = int(parts.group(4))
            bos = int(parts.group(5))
            mn = parse_float_tr(parts.group(6))
            mx = parse_float_tr(parts.group(7))
        else:
            kod = m.group(1)
            prog_str = clean_ws(m.group(2))
            unvan_str = clean_ws(m.group(3))
            # Sometimes prog_str contains unvan if separated by 1 space; check '/ TAŞRA' or '/ MERKEZ'
            tm = re.search(r"^(.*?/\s*(?:TAŞRA|MERKEZ))\s+(.+)$", prog_str + "  " + unvan_str)
            if tm:
                prog_str = clean_ws(tm.group(1))
                unvan_str = clean_ws(tm.group(2))
            kont = int(m.group(4))
            yer = int(m.group(5))
            bos = int(m.group(6))
            mn = parse_float_tr(m.group(7))
            mx = parse_float_tr(m.group(8))

        # Extract il from prog_str: "... / İL ADI / TAŞRA"
        il = ""
        kurum = prog_str
        pm = re.match(r"^(.*?)\s*/\s*([^/]+?)\s*/\s*(TAŞRA|MERKEZ)\s*$", prog_str)
        if pm:
            kurum = clean_ws(pm.group(1))
            il = clean_ws(pm.group(2))

        rows.append({
            "kod": kod,
            "p": period,
            "d": level,
            "kurum": kurum,
            "il": il,
            "unvan": unvan_str,
            "k": kont,
            "y": yer,
            "b": bos,
            "mn": mn,
            "mx": mx,
        })
    if missed:
        print(f"WARNING [{period} {level}]: missed {len(missed)} lines! Sample: {missed[:2]}")
    else:
        print(f"VERIFIED [{period} {level}]: {len(rows)} rows parsed cleanly!")
    return rows


def main():
    t0 = time.time()
    os.makedirs(os.path.dirname(OUT_JSON), exist_ok=True)

    print("1. Parsing 2026-3 Nitelikler...")
    nitelikler = parse_nitelikler(os.path.join(DOWNLOADS_DIR, "2026_3_nitelikler.pdf"))
    print(f"   Nitelik count: {len(nitelikler)}")

    print("2. Parsing 2026-3 Tables...")
    rows_2026 = []
    for fname, lvl in [
        ("2026_3_tablo1_ortaogretim.pdf", "ortaogretim"),
        ("2026_3_tablo2_onlisans.pdf", "onlisans"),
        ("2026_3_tablo3_lisans.pdf", "lisans"),
    ]:
        rows_2026.extend(parse_2026_table(os.path.join(DOWNLOADS_DIR, fname), lvl))

    print("3. Parsing Historical Tables (2024-5, 2025-4, 2025-5)...")
    hist_rows = []
    for period in ["2024-5", "2025-4", "2025-5"]:
        p_file = period.replace("-", "_")
        for lvl in ["ortaogretim", "onlisans", "lisans"]:
            fpath = os.path.join(DOWNLOADS_DIR, f"{p_file}_{lvl}.pdf")
            hist_rows.extend(parse_historical_pdf(fpath, period, lvl))

    # Build historical indexes for matching and trend analysis
    # Exact match: (period, level, norm_kurum, norm_unvan) -> list of mn
    exact_idx = defaultdict(list)
    il_unvan_idx = defaultdict(list)
    unvan_idx = defaultdict(list)

    period_stats = {}
    for period in ["2024-5", "2025-4", "2025-5"]:
        period_stats[period] = {
            "all": {"kadro": 0, "kont": 0, "yer": 0, "bos": 0, "mns": []},
            "ortaogretim": {"kadro": 0, "kont": 0, "yer": 0, "bos": 0, "mns": []},
            "onlisans": {"kadro": 0, "kont": 0, "yer": 0, "bos": 0, "mns": []},
            "lisans": {"kadro": 0, "kont": 0, "yer": 0, "bos": 0, "mns": []},
        }

    for r in hist_rows:
        p, d = r["p"], r["d"]
        for bucket in ("all", d):
            st = period_stats[p][bucket]
            st["kadro"] += 1
            st["kont"] += r["k"]
            st["yer"] += r["y"]
            st["bos"] += r["b"]
            if r["mn"] is not None:
                st["mns"].append(r["mn"])

        nk = norm_kurum_key(r["kurum"])
        nu = norm_unvan_key(r["unvan"])
        ni = norm_tr(r["il"])
        if r["mn"] is not None:
            exact_idx[(p, d, nk, nu)].append((r["mn"], r["mx"], r["k"]))
            il_unvan_idx[(p, d, ni, nu)].append((r["mn"], r["mx"], r["k"]))
            unvan_idx[(p, d, nu)].append((r["mn"], r["mx"], r["k"]))

    # Finalize period_stats summary
    hist_summary = {}
    for p, lvls in period_stats.items():
        hist_summary[p] = {}
        for lvl, st in lvls.items():
            mns = st["mns"]
            hist_summary[p][lvl] = {
                "kadro": st["kadro"],
                "kont": st["kont"],
                "yer": st["yer"],
                "bos": st["bos"],
                "doluluk": round(100.0 * st["yer"] / st["kont"], 2) if st["kont"] else 0,
                "ort": round(sum(mns) / len(mns), 2) if mns else None,
                "min": round(min(mns), 5) if mns else None,
                "max": round(max(mns), 5) if mns else None,
            }

    # Build unvan comparison table across all 4 periods (2024-5, 2025-4, 2025-5, 2026-3)
    unvan_2026_counts = defaultdict(lambda: {"kadro": 0, "kont": 0})
    for r in rows_2026:
        key = (r["d"], norm_unvan_key(r["unvan"]))
        unvan_2026_counts[key]["kadro"] += 1
        unvan_2026_counts[key]["kont"] += r["k"]

    unvan_comp = []
    for (d, nu), c26 in sorted(unvan_2026_counts.items(), key=lambda x: -x[1]["kont"]):
        entry = {"d": d, "u": nu, "k26": c26["kont"], "p26": c26["kadro"]}
        for p, short in [("2024-5", "245"), ("2025-4", "254"), ("2025-5", "255")]:
            vals = unvan_idx.get((p, d, nu), [])
            if vals:
                mns = [v[0] for v in vals]
                entry[f"k{short}"] = sum(v[2] for v in vals)
                entry[f"mn{short}"] = round(min(mns), 2)
                entry[f"ort{short}"] = round(sum(mns) / len(mns), 2)
        unvan_comp.append(entry)

    # Deduplicate aciklamalar
    acik_map = {}
    acik_list = []
    for r in rows_2026:
        a = r["a"]
        if a:
            if a not in acik_map:
                acik_map[a] = len(acik_list) + 1
                acik_list.append(a)
            r["aid"] = acik_map[a]
        else:
            r["aid"] = 0
        del r["a"]

        # Attach historical reference scores to each 2026-3 row!
        nk = norm_kurum_key(r["kurum"])
        nu = norm_unvan_key(r["unvan"])
        ni = norm_tr(r["il"])
        hist_match = {}
        for p, short in [("2025-5", "p255"), ("2025-4", "p254"), ("2024-5", "p245")]:
            ex = exact_idx.get((p, r["d"], nk, nu))
            if ex:
                # Exact institution + title match
                hist_match[short] = [round(min(v[0] for v in ex), 2), "K"]
            else:
                iu = il_unvan_idx.get((p, r["d"], ni, nu))
                if iu:
                    hist_match[short] = [round(min(v[0] for v in iu), 2), "I"]
                else:
                    uu = unvan_idx.get((p, r["d"], nu))
                    if uu:
                        hist_match[short] = [round(min(v[0] for v in uu), 2), "U"]
        if hist_match:
            r["h"] = hist_match

    # Check exact match rate
    exact_255 = sum(1 for r in rows_2026 if r.get("h", {}).get("p255", [None, ""])[1] == "K")
    il_255 = sum(1 for r in rows_2026 if r.get("h", {}).get("p255", [None, ""])[1] == "I")
    unv_255 = sum(1 for r in rows_2026 if r.get("h", {}).get("p255", [None, ""])[1] == "U")
    any_h = sum(1 for r in rows_2026 if r.get("h"))

    # Summary stats for 2026-3
    stats_2026 = {}
    for lvl in ["all", "ortaogretim", "onlisans", "lisans"]:
        sub = rows_2026 if lvl == "all" else [r for r in rows_2026 if r["d"] == lvl]
        stats_2026[lvl] = {
            "kadro": len(sub),
            "kont": sum(r["k"] for r in sub),
            "iller": len(set(r["il"] for r in sub)),
            "unvanlar": len(set(r["unvan"] for r in sub)),
            "kurumlar": len(set(r["kurum"] for r in sub)),
        }

    # Check missing nitelik codes in rows_2026
    used_nits = set()
    for r in rows_2026:
        used_nits.update(r["n"])
    missing_nits = sorted(used_nits - set(nitelikler.keys()))

    out = {
        "meta": {
            "period": "KPSS-2026/3",
            "title": "KPSS-2026/3 Sağlık Bakanlığı Sözleşmeli Personel Pozisyonları",
            "stats_2026": stats_2026,
            "hist_summary": hist_summary,
            "aciklamalar": acik_list,
            "missing_nits": missing_nits,
        },
        "nitelikler": nitelikler,
        "unvan_comp": unvan_comp,
        "rows": rows_2026,
    }
    with open(OUT_JSON, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, separators=(",", ":"))

    print("\n=== SUMMARY ===")
    print(f"Elapsed: {time.time()-t0:.2f}s")
    print("2026-3 Stats:", json.dumps(stats_2026, ensure_ascii=False, indent=2))
    print("Historical Summary:", json.dumps(hist_summary, ensure_ascii=False, indent=2))
    print(f"Unique aciklamalar: {len(acik_list)}")
    print(f"2025-5 matches -> Exact Kurum: {exact_255}, Il+Unvan: {il_255}, TR Unvan: {unv_255} | Any hist: {any_h}/{len(rows_2026)}")
    print(f"Used nitelik codes: {len(used_nits)}, Missing from nitelikler.pdf: {missing_nits}")
    print(f"Output JSON size: {os.path.getsize(OUT_JSON)/1024/1024:.2f} MB")


if __name__ == "__main__":
    main()
