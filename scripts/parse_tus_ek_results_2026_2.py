#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
ÖSYM 2026 TUS 2. Dönem Ek Yerleştirme Sonuçları Ayrıştırıcı & Veri Birleştirici
-----------------------------------------------------------------------------
Bu betik ÖSYM 2026-TUS 2. Dönem Ek Yerleştirme resmi sonuçları belgesini ayrıştırır:
Dosya: 2026-tus-2-donem-ek-yerlestirme-sonuclarina-liskin-en-kucuk-ve-en-buyuk-puanlar-genelyabanci-uyruklu-q9jas9-02153240.pdf

Çıktılar:
- data/tus_programs.js (window.DATA_TUS_PROGRAMS güncellenir)
"""

import os
import sys
import json
import re
import fitz

sys.stdout.reconfigure(encoding='utf-8')

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PDF_PATH = r"C:\Users\yakupcontarli\Downloads\2026-tus-2-donem-ek-yerlestirme-sonuclarina-liskin-en-kucuk-ve-en-buyuk-puanlar-genelyabanci-uyruklu-q9jas9-02153240.pdf"
PROGRAMS_JS_PATH = os.path.join(REPO_ROOT, "data", "tus_programs.js")


def parse_float_tr(val_str):
    if not val_str or val_str in ['--', '----', '-', '']:
        return None
    try:
        clean = val_str.replace('*', '').strip().replace(',', '.')
        return round(float(clean), 5)
    except Exception:
        return None


def to_int(val_str):
    if not val_str:
        return 0
    clean = re.sub(r'[^\d]', '', str(val_str))
    return int(clean) if clean else 0


def extract_ek_results(pdf_path):
    print(f"Reading 2026-TUS 2. Dönem Ek Sonuç PDF: {pdf_path}...")
    doc = fitz.open(pdf_path)
    print(f"Total pages: {len(doc)}")

    results = {}
    for pno, page in enumerate(doc):
        tabs = page.find_tables()
        if not tabs.tables:
            continue
        for tab in tabs.tables:
            for row in tab.extract():
                if not row or not row[0]:
                    continue
                code = str(row[0]).strip()
                if not (code.isdigit() and len(code) == 9):
                    continue

                kont_turu = str(row[2]).strip() if len(row) > 2 and row[2] else ''
                kont_sayisi = to_int(row[3]) if len(row) > 3 else 0
                yerlesen_sayisi = to_int(row[4]) if len(row) > 4 else 0
                bos_sayisi = to_int(row[5]) if len(row) > 5 else 0
                min_puan_str = str(row[6]).strip() if len(row) > 6 and row[6] else '--'
                max_puan_str = str(row[7]).strip() if len(row) > 7 and row[7] else '--'

                if yerlesen_sayisi + bos_sayisi != kont_sayisi:
                    raise ValueError(
                        f"Row mismatch for {code}: yer({yerlesen_sayisi}) + bos({bos_sayisi}) != kont({kont_sayisi})"
                    )

                min_val = parse_float_tr(min_puan_str)
                max_val = parse_float_tr(max_puan_str)

                results[code] = {
                    'code': code,
                    'kont_turu': kont_turu,
                    'ek_kont_res': kont_sayisi,
                    'ek_yer_2026_2': yerlesen_sayisi,
                    'ek_bos_2026_2': bos_sayisi,
                    'ek_min_2026_2': min_puan_str if min_puan_str else '--',
                    'ek_min_2026_2_val': min_val,
                    'ek_max_2026_2': max_puan_str if max_puan_str else '--',
                    'ek_max_2026_2_val': max_val,
                }

    print(f"Extracted {len(results)} unique ek placement result records.")
    return results


def merge_and_update(results):
    print(f"Loading {PROGRAMS_JS_PATH}...")
    with open(PROGRAMS_JS_PATH, "r", encoding="utf-8") as f:
        content = f.read()

    match = re.search(r'window\.DATA_TUS_PROGRAMS\s*=\s*(\[.*?\]);?\s*$', content, re.DOTALL)
    if not match:
        raise ValueError("Could not find window.DATA_TUS_PROGRAMS in file!")

    programs = json.loads(match.group(1))
    print(f"Total existing programs in dataset: {len(programs)}")

    matched_count = 0
    total_ek_kont = 0
    total_ek_yer = 0
    total_ek_bos = 0
    total_ek_with_score = 0
    total_ek_full = 0

    for item in programs:
        code = str(item.get('code', '')).strip()
        if code in results:
            r = results[code]
            matched_count += 1

            # Verify ek kontenjan matches existing ek_kont_2026_2
            existing_ek_kont = item.get('ek_kont_2026_2', 0)
            if existing_ek_kont != r['ek_kont_res']:
                raise ValueError(
                    f"Ek kontenjan mismatch for {code}: existing={existing_ek_kont}, results={r['ek_kont_res']}"
                )

            item['has_ek_res_2026_2'] = True
            item['ek_yer_2026_2'] = r['ek_yer_2026_2']
            item['ek_bos_2026_2'] = r['ek_bos_2026_2']
            item['ek_min_2026_2'] = r['ek_min_2026_2']
            item['ek_min_2026_2_val'] = r['ek_min_2026_2_val']
            item['ek_max_2026_2'] = r['ek_max_2026_2']
            item['ek_max_2026_2_val'] = r['ek_max_2026_2_val']

            total_ek_kont += r['ek_kont_res']
            total_ek_yer += r['ek_yer_2026_2']
            total_ek_bos += r['ek_bos_2026_2']
            if r['ek_min_2026_2_val'] is not None:
                total_ek_with_score += 1
            if r['ek_bos_2026_2'] == 0:
                total_ek_full += 1
        else:
            if item.get('has_ek_2026_2'):
                raise ValueError(f"Program {code} had has_ek_2026_2=True but missing from Ek Results PDF!")
            item['has_ek_res_2026_2'] = False
            item['ek_yer_2026_2'] = 0
            item['ek_bos_2026_2'] = 0
            item['ek_min_2026_2'] = '--'
            item['ek_min_2026_2_val'] = None
            item['ek_max_2026_2'] = '--'
            item['ek_max_2026_2_val'] = None

    print("\n--- 2026-TUS 2. DÖNEM EK YERLEŞTİRME SONUÇLARI ---")
    print(f"Matched ek programs: {matched_count} / {len(results)}")
    print(f"Total Ek Kontenjan: {total_ek_kont:,}")
    print(f"Total Ek Yerleşen Hekim: {total_ek_yer:,} (%{total_ek_yer / total_ek_kont * 100:.2f})")
    print(f"Total Ek Sonrası Boş Kontenjan: {total_ek_bos:,}")
    print(f"Ek Taban Puanı Oluşan Kadro: {total_ek_with_score:,}")
    print(f"Ek Yerleştirmede Tamamı Dolan Kadro: {total_ek_full:,}")
    print(f"Ek Sonrası Boş Kalan Kadro: {matched_count - total_ek_full:,}")

    assert matched_count == 774, f"Expected 774 matched ek programs, got {matched_count}"
    assert total_ek_kont == 1416, f"Expected 1416 ek kontenjan, got {total_ek_kont}"
    assert total_ek_yer == 467, f"Expected 467 ek yerlesen, got {total_ek_yer}"
    assert total_ek_bos == 949, f"Expected 949 ek bos, got {total_ek_bos}"
    assert total_ek_with_score == 368, f"Expected 368 ek scores, got {total_ek_with_score}"
    assert total_ek_full == 306, f"Expected 306 fully filled ek programs, got {total_ek_full}"

    out_js = f"window.DATA_TUS_PROGRAMS = {json.dumps(programs, ensure_ascii=False, indent=2)};\n"
    with open(PROGRAMS_JS_PATH, "w", encoding="utf-8") as f:
        f.write(out_js)

    print(f"Successfully updated {PROGRAMS_JS_PATH} (Size: {os.path.getsize(PROGRAMS_JS_PATH):,} bytes)!")


if __name__ == "__main__":
    results = extract_ek_results(PDF_PATH)
    merge_and_update(results)
    print("ALL 2026-TUS 2. DÖNEM EK YERLEŞTİRME SONUÇLARI MERGED AND VERIFIED!")
