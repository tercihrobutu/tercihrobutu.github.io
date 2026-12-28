# -*- coding: utf-8 -*-
"""
Parse official ÖSYM KPSS-2026/2 placement results PDFs (Lisans, Ön Lisans, Ortaöğretim)
and merge placement counts + min/max scores into the embedded #kpss-data JSON in kpss.html.
"""
import glob
import json
import os
import re
import sys
import pdfplumber

REPO_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KPSS_HTML_PATH = os.path.join(REPO_DIR, 'kpss.html')
RESULTS_DIR = r'C:\Users\Dell\Downloads\kpss 2026-2\sonuc'


def find_pdf(pattern):
    matches = sorted(glob.glob(os.path.join(RESULTS_DIR, pattern)))
    if len(matches) != 1:
        raise RuntimeError(f'Expected 1 PDF for {pattern}, found {len(matches)}: {matches}')
    return matches[0]


def clean_int(val):
    digits = re.sub(r'[^\d]', '', str(val or ''))
    if not digits:
        raise ValueError(f'Could not parse int from {val!r}')
    return int(digits)


def clean_score(val):
    s = re.sub(r'\s+', '', str(val or ''))
    if re.match(r'^\d{1,3},\d{5}$', s):
        return s
    if s in ('', '-', '--', '---'):
        return ''
    raise ValueError(f'Unexpected score format: {val!r}')


def parse_level_pdf(pdf_path):
    records = {}
    text_codes = set()
    with pdfplumber.open(pdf_path) as pdf:
        for page_num, page in enumerate(pdf.pages, 1):
            txt = page.extract_text() or ''
            for m in re.finditer(r'(?m)^([123]020\d{5})\b', txt):
                text_codes.add(m.group(1))

            for tbl in (page.extract_tables() or []):
                for row in tbl:
                    if not row or not row[0]:
                        continue
                    code = re.sub(r'\s+', '', str(row[0]))
                    if not re.match(r'^\d{9}$', code):
                        continue
                    kont = clean_int(row[3])
                    yer = clean_int(row[4])
                    bos = clean_int(row[5])
                    mn = clean_score(row[6])
                    mx = clean_score(row[7])
                    if kont != yer + bos:
                        raise ValueError(f'{code}: kont({kont}) != yer({yer}) + bos({bos})')
                    if code in records:
                        raise ValueError(f'Duplicate program code {code} in {pdf_path} p.{page_num}')
                    records[code] = {
                        'kont': kont,
                        'y': yer,
                        'bo': bos,
                        'mn': mn,
                        'mx': mx,
                    }

    missing_from_tables = text_codes - set(records.keys())
    if missing_from_tables:
        raise RuntimeError(f'Codes seen in text but missed by tables in {pdf_path}: {sorted(missing_from_tables)[:10]}')
    return records


def main():
    with open(KPSS_HTML_PATH, 'r', encoding='utf-8') as f:
        html = f.read()

    pattern = r'(<script id="kpss-data" type="application/json">)([\s\S]*?)(</script>)'
    match = re.search(pattern, html)
    if not match:
        raise RuntimeError('Could not find <script id="kpss-data"> in kpss.html')

    raw = json.loads(match.group(2))

    pdf_map = {
        'lisans': find_pdf('*lsans-nt8sc0*.pdf'),
        'onlisans': find_pdf('*on-lsans*.pdf'),
        'ortaogretim': find_pdf('*ortaogretm*.pdf'),
    }

    results_meta = {
        'announced_at': '2026-12-28',
        'total_rows': 0,
        'total_quota': 0,
        'total_placed': 0,
        'total_empty': 0,
        'scored_rows': 0,
    }

    all_mins = []
    all_maxs = []

    for lvl, pdf_path in pdf_map.items():
        parsed = parse_level_pdf(pdf_path)
        rows = raw['kadrolar'][lvl]
        existing_codes = {str(r['k']) for r in rows}
        parsed_codes = set(parsed.keys())

        if existing_codes != parsed_codes:
            only_json = sorted(existing_codes - parsed_codes)[:5]
            only_pdf = sorted(parsed_codes - existing_codes)[:5]
            raise RuntimeError(f'{lvl} code mismatch! only_json={only_json}, only_pdf={only_pdf}')

        lvl_mins = []
        lvl_maxs = []
        lvl_quota = 0
        lvl_placed = 0
        lvl_empty = 0
        lvl_scored = 0

        for r in rows:
            code = str(r['k'])
            rec = parsed[code]
            if r['a'] != rec['kont']:
                raise RuntimeError(f'{lvl} {code}: quota mismatch JSON={r["a"]} vs PDF={rec["kont"]}')
            r['y'] = rec['y']
            r['bo'] = rec['bo']
            r['mn'] = rec['mn']
            r['mx'] = rec['mx']

            lvl_quota += rec['kont']
            lvl_placed += rec['y']
            lvl_empty += rec['bo']
            if rec['mn']:
                lvl_scored += 1
                mn_f = float(rec['mn'].replace(',', '.'))
                mx_f = float(rec['mx'].replace(',', '.'))
                lvl_mins.append(mn_f)
                lvl_maxs.append(mx_f)
                all_mins.append(mn_f)
                all_maxs.append(mx_f)

        results_meta[lvl] = {
            'rows': len(rows),
            'quota': lvl_quota,
            'placed': lvl_placed,
            'empty': lvl_empty,
            'scored_rows': lvl_scored,
            'min': round(min(lvl_mins), 5) if lvl_mins else None,
            'max': round(max(lvl_maxs), 5) if lvl_maxs else None,
            'avg_min': round(sum(lvl_mins) / len(lvl_mins), 5) if lvl_mins else None,
        }

        results_meta['total_rows'] += len(rows)
        results_meta['total_quota'] += lvl_quota
        results_meta['total_placed'] += lvl_placed
        results_meta['total_empty'] += lvl_empty
        results_meta['scored_rows'] += lvl_scored

        print(
            f'[{lvl.upper()}] rows={len(rows)}, kont={lvl_quota}, yer={lvl_placed}, bos={lvl_empty}, '
            f'min={min(lvl_mins):.5f}, max={max(lvl_maxs):.5f}, avg_min={sum(lvl_mins)/len(lvl_mins):.5f}'
        )

    results_meta['min'] = round(min(all_mins), 5)
    results_meta['max'] = round(max(all_maxs), 5)
    results_meta['avg_min'] = round(sum(all_mins) / len(all_mins), 5)

    raw['meta']['source'] = 'ÖSYM KPSS 2026/2 Tercih Kılavuzu & Resmi Yerleştirme Sonuçları (28 Aralık 2026)'
    raw['meta']['results'] = results_meta

    compact_json = json.dumps(raw, ensure_ascii=False, separators=(',', ':'))
    new_html = html[:match.start(2)] + compact_json + html[match.end(2):]

    with open(KPSS_HTML_PATH, 'w', encoding='utf-8', newline='') as f:
        f.write(new_html)

    print(
        f'[GRAND TOTAL] rows={results_meta["total_rows"]}, kont={results_meta["total_quota"]}, '
        f'yer={results_meta["total_placed"]}, bos={results_meta["total_empty"]}, '
        f'min={results_meta["min"]:.5f}, max={results_meta["max"]:.5f}, avg_min={results_meta["avg_min"]:.5f}'
    )
    print(f'Successfully updated {KPSS_HTML_PATH}')


if __name__ == '__main__':
    main()
