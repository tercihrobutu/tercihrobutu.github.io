import os
import re
import json
import urllib.parse
from datetime import datetime

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LISANS_JS = os.path.join(REPO_ROOT, 'data', 'lisans.js')
ONLISANS_JS = os.path.join(REPO_ROOT, 'data', 'onlisans.js')
OUTPUT_SITEMAP = os.path.join(REPO_ROOT, 'sitemap.xml')

BASE_URL = 'https://tercihrobutu.github.io/'
TODAY = datetime.now().strftime('%Y-%m-%d')

def load_data(filepath, var_name):
    if not os.path.exists(filepath):
        return []
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
    json_match = re.search(r'window\.' + var_name + r'\s*=\s*(\[.*?\]);?\s*$', content, re.DOTALL)
    if not json_match:
        return []
    return json.loads(json_match.group(1))

def clean_noise(text):
    if not text:
        return ''
    return re.sub(r'^(?:\d+\s*,\s*)+\d+\s+(?=[A-ZÇĞİÖŞÜIİa-zçğıöşüıâîû])', '', str(text)).strip()

def to_tr_title(text):
    if not text:
        return ''
    # Remove parenthetical noise like (ANKARA), (MERSİN), (ADANA), (İNGİLİZCE)
    clean = re.sub(r'\s*\([^)]*\)', '', str(text)).strip()
    words = clean.split()
    title_words = []
    tr_map_lower = {'İ': 'i', 'I': 'ı', 'Ş': 'ş', 'Ğ': 'ğ', 'Ü': 'ü', 'Ö': 'ö', 'Ç': 'ç'}
    tr_map_upper = {'i': 'İ', 'ı': 'I', 'ş': 'Ş', 'ğ': 'Ğ', 'ü': 'Ü', 'ö': 'Ö', 'ç': 'Ç'}
    
    for w in words:
        if not w:
            continue
        # Convert word to lower first using TR rules
        w_low = ''
        for ch in w:
            w_low += tr_map_lower.get(ch, ch.lower())
        
        # Capitalize first char
        first = tr_map_upper.get(w_low[0], w_low[0].upper())
        rest = w_low[1:]
        title_words.append(first + rest)
    return ' '.join(title_words)

def enc(val):
    return urllib.parse.quote(str(val), safe='')

def build_sitemap():
    print("Loading data...")
    lisans_data = load_data(LISANS_JS, 'DATA_LISANS')
    onlisans_data = load_data(ONLISANS_JS, 'DATA_ONLISANS')
    print(f"Loaded {len(lisans_data)} lisans and {len(onlisans_data)} onlisans programs.")

    urls = set()

    # 1. Portal Gateway Root URL (index.html)
    urls.add((BASE_URL, '1.0', 'daily'))

    # 4. Extract Unique Cities and Universities
    cities = set()
    universities = set()
    lisans_depts = set()
    onlisans_depts = set()

    for item in lisans_data:
        c = clean_noise(item.get('city', ''))
        u = clean_noise(item.get('univ', ''))
        p = clean_noise(item.get('prog', ''))
        if c: cities.add(to_tr_title(c))
        if u and len(u) > 3: universities.add(to_tr_title(u))
        if p and len(p) > 2:
            p_clean = to_tr_title(p)
            if len(p_clean) > 2: lisans_depts.add(p_clean)

    for item in onlisans_data:
        c = clean_noise(item.get('city', ''))
        u = clean_noise(item.get('univ', ''))
        p = clean_noise(item.get('prog', ''))
        if c: cities.add(to_tr_title(c))
        if u and len(u) > 3: universities.add(to_tr_title(u))
        if p and len(p) > 2:
            p_clean = to_tr_title(p)
            if len(p_clean) > 2: onlisans_depts.add(p_clean)

    print(f"Extracted: {len(cities)} cities, {len(universities)} universities, {len(lisans_depts)} lisans depts, {len(onlisans_depts)} onlisans depts.")

    # ============================================================
    # 5. YKS URLs under yks.html
    # ============================================================
    YKS_URL = f"{BASE_URL}yks.html"
    urls.add((YKS_URL, '0.9', 'daily'))
    urls.add((f"{YKS_URL}?tab=lisans", '0.9', 'daily'))
    urls.add((f"{YKS_URL}?tab=onlisans", '0.9', 'daily'))

    # Education Types (AÖF, Uzaktan, Örgün) under yks.html
    for tip in ['AÖF', 'Uzaktan', 'Örgün']:
        urls.add((f"{YKS_URL}?tab=lisans&tur={enc(tip)}", '0.85', 'weekly'))
        urls.add((f"{YKS_URL}?tab=onlisans&tur={enc(tip)}", '0.85', 'weekly'))

    # Score Types (TYT belongs to onlisans, SAY/EA/SÖZ/DİL belong to lisans) under yks.html
    urls.add((f"{YKS_URL}?tab=onlisans&puan=TYT", '0.85', 'weekly'))
    for puan in ['SAY', 'EA', 'SÖZ', 'DİL']:
        urls.add((f"{YKS_URL}?tab=lisans&puan={enc(puan)}", '0.85', 'weekly'))

    # Add all Cities for YKS
    for city in sorted(cities):
        q_city = enc(city)
        urls.add((f"{YKS_URL}?tab=lisans&sehir={q_city}", '0.8', 'weekly'))
        urls.add((f"{YKS_URL}?tab=onlisans&sehir={q_city}", '0.8', 'weekly'))

    # Add all Universities for YKS
    for univ in sorted(universities):
        q_univ = enc(univ)
        urls.add((f"{YKS_URL}?tab=lisans&q={q_univ}", '0.8', 'weekly'))
        urls.add((f"{YKS_URL}?tab=onlisans&q={q_univ}", '0.75', 'weekly'))

    # Add Lisans Departments explicitly under tab=lisans
    for dept in sorted(lisans_depts):
        q_dept = enc(dept)
        urls.add((f"{YKS_URL}?tab=lisans&q={q_dept}", '0.8', 'weekly'))

    # Add Önlisans Departments explicitly under tab=onlisans
    for dept in sorted(onlisans_depts):
        q_dept = enc(dept)
        urls.add((f"{YKS_URL}?tab=onlisans&q={q_dept}", '0.8', 'weekly'))

    # Major Cities + Score Types
    major_cities = ['İstanbul', 'Ankara', 'İzmir', 'Bursa', 'Antalya', 'Adana', 'Konya', 'Eskişehir', 'Kocaeli', 'Gaziantep', 'Samsun', 'Trabzon', 'Kayseri', 'Osmaniye']
    for mc in major_cities:
        if mc in cities:
            q_mc = enc(mc)
            urls.add((f"{YKS_URL}?tab=onlisans&sehir={q_mc}&puan=TYT", '0.75', 'weekly'))
            for puan in ['SAY', 'EA', 'SÖZ']:
                urls.add((f"{YKS_URL}?tab=lisans&sehir={q_mc}&puan={enc(puan)}", '0.75', 'weekly'))

    # ============================================================
    # 6. 2026 DGS (Dikey Geçiş Sınavı) URLs (under dgs.html)
    # ============================================================
    DGS_URL = f"{BASE_URL}dgs.html"
    urls.add((DGS_URL, '0.95', 'daily'))
    urls.add((f"{DGS_URL}?ek=only_ek", '0.9', 'daily'))
    for puan in ['SAY', 'EA', 'SÖZ']:
        urls.add((f"{DGS_URL}?puan={enc(puan)}", '0.85', 'weekly'))
        urls.add((f"{DGS_URL}?ek=only_ek&puan={enc(puan)}", '0.85', 'weekly'))
    for tur in ['Devlet', 'Vakıf', 'KKTC']:
        urls.add((f"{DGS_URL}?tur={enc(tur)}", '0.8', 'weekly'))

    # Load DGS Mapping for Önlisans Mezuniyet Alanları
    DGS_MAPPING_JS = os.path.join(REPO_ROOT, 'data', 'dgs_mapping.js')
    if os.path.exists(DGS_MAPPING_JS):
        with open(DGS_MAPPING_JS, 'r', encoding='utf-8') as f:
            dgs_text = f.read()
        m = re.search(r'window\.DATA_DGS_MEZUNIYET_ALANLARI\s*=\s*(\[.*?\]);?\s*$', dgs_text, re.DOTALL)
        if m:
            dgs_mezuniyet = json.loads(m.group(1))
            for item in dgs_mezuniyet:
                name = item.get('name', '')
                if name and len(name) > 2:
                    urls.add((f"{DGS_URL}?mezuniyet={enc(name)}", '0.8', 'weekly'))

    # ============================================================
    # 7. 2026 TUS (Tıpta Uzmanlık Eğitimi Giriş Sınavı) URLs
    # ============================================================
    TUS_URL = f"{BASE_URL}tus.html"
    urls.add((TUS_URL, '0.95', 'daily'))
    urls.add((f"{TUS_URL}?kont=ek_var", '0.95', 'daily'))
    urls.add((f"{TUS_URL}?kont=ek_yer_var", '0.95', 'daily'))
    urls.add((f"{TUS_URL}?kont=ek_bos_var", '0.9', 'daily'))
    urls.add((f"{TUS_URL}?kont=ek_genel", '0.9', 'daily'))
    urls.add((f"{TUS_URL}?kont=ek_yabanci", '0.85', 'daily'))
    urls.add((f"{TUS_URL}?pt=K", '0.85', 'weekly'))
    urls.add((f"{TUS_URL}?pt=T", '0.85', 'weekly'))
    urls.add((f"{TUS_URL}?kont=bos_var", '0.9', 'daily'))

    TUS_PROGRAMS_JS = os.path.join(REPO_ROOT, 'data', 'tus_programs.js')
    if os.path.exists(TUS_PROGRAMS_JS):
        with open(TUS_PROGRAMS_JS, 'r', encoding='utf-8') as f:
            tus_text = f.read()
        m = re.search(r'window\.DATA_TUS_PROGRAMS\s*=\s*(\[.*?\]);?\s*$', tus_text, re.DOTALL)
        if m:
            tus_data = json.loads(m.group(1))
            tus_branches = set()
            tus_cities = set()
            for prog in tus_data:
                b = prog.get('brans', '')
                c = prog.get('city', '') or prog.get('sehir', '')
                if b: tus_branches.add(b)
                if c: tus_cities.add(c)
            for b in sorted(tus_branches):
                urls.add((f"{TUS_URL}?brans={enc(b)}", '0.8', 'weekly'))
            for c in sorted(tus_cities):
                urls.add((f"{TUS_URL}?sehir={enc(c)}", '0.75', 'weekly'))

    # ============================================================
    # 8. 2026 Mühendislik Tamamlama & ÖZYES URLs
    # ============================================================
    urls.add((f"{BASE_URL}muhendislik.html", '0.9', 'daily'))
    urls.add((f"{BASE_URL}muhendislik.html?durum=placed2026", '0.85', 'weekly'))
    urls.add((f"{BASE_URL}muhendislik.html?durum=empty2026", '0.85', 'weekly'))

    urls.add((f"{BASE_URL}ozyes.html", '0.95', 'daily'))
    urls.add((f"{BASE_URL}ozyes.html?durum=only_ek", '0.95', 'daily'))
    urls.add((f"{BASE_URL}ozyes.html?kategori=erkek", '0.85', 'weekly'))
    urls.add((f"{BASE_URL}ozyes.html?kategori=kadin", '0.85', 'weekly'))
    urls.add((f"{BASE_URL}ozyes.html?kategori=milli", '0.8', 'weekly'))
    urls.add((f"{BASE_URL}ozyes.html?kategori=engelli", '0.8', 'weekly'))

    # ============================================================
    # 9. 2026 DUS 2. Dönem & 2026 EUS URLs
    # ============================================================
    DUS_URL = f"{BASE_URL}dus.html"
    urls.add((DUS_URL, '0.95', 'daily'))
    urls.add((f"{DUS_URL}?tur={enc('ÜNİ')}", '0.9', 'daily'))
    urls.add((f"{DUS_URL}?tur=YBU", '0.85', 'weekly'))

    DUS_PROGRAMS_JS = os.path.join(REPO_ROOT, 'data', 'dus_programs.js')
    if os.path.exists(DUS_PROGRAMS_JS):
        with open(DUS_PROGRAMS_JS, 'r', encoding='utf-8') as f:
            dus_text = f.read()
        m = re.search(r'window\.DATA_DUS_PROGRAMS\s*=\s*(\[.*?\]);?\s*$', dus_text, re.DOTALL)
        if m:
            dus_data = json.loads(m.group(1))
            dus_branches = sorted({p.get('brans', '') for p in dus_data if p.get('brans')})
            dus_cities = sorted({p.get('city', '') for p in dus_data if p.get('city')})
            for b in dus_branches:
                urls.add((f"{DUS_URL}?brans={enc(b)}", '0.85', 'weekly'))
            for c in dus_cities:
                urls.add((f"{DUS_URL}?sehir={enc(c)}", '0.75', 'weekly'))

    EUS_URL = f"{BASE_URL}eus.html"
    urls.add((EUS_URL, '0.95', 'daily'))
    urls.add((f"{EUS_URL}?tur=Devlet", '0.85', 'weekly'))
    urls.add((f"{EUS_URL}?tur={enc('Vakıf')}", '0.8', 'weekly'))

    # ============================================================
    # 10. 2026/2 KPSS URLs
    # ============================================================
    KPSS_URL = f"{BASE_URL}kpss.html"
    urls.add((KPSS_URL, '0.95', 'daily'))
    for lvl in ['lisans', 'onlisans', 'ortaogretim']:
        urls.add((f"{KPSS_URL}?level={lvl}", '0.9', 'daily'))
    for nit in ['4001', '3001', '2001', '6225', '7257', '7300', '6551']:
        urls.add((f"{KPSS_URL}?nit={nit}", '0.85', 'daily'))
    for tk in ['MERKEZ', 'TAŞRA']:
        urls.add((f"{KPSS_URL}?teskilat={enc(tk)}", '0.8', 'weekly'))

    KPSS_HTML = os.path.join(REPO_ROOT, 'kpss.html')
    if os.path.exists(KPSS_HTML):
        with open(KPSS_HTML, 'r', encoding='utf-8') as f:
            kpss_text = f.read()
        km = re.search(r'<script id="kpss-data" type="application/json">(.*?)</script>', kpss_text, re.DOTALL)
        if km:
            kpss_raw = json.loads(km.group(1))
            kpss_ils = set()
            kpss_kurums = set()
            kpss_unvans = set()
            for lvl in ['lisans', 'onlisans', 'ortaogretim']:
                for r in kpss_raw.get('kadrolar', {}).get(lvl, []):
                    if r.get('il'): kpss_ils.add(r['il'])
                    if r.get('u'): kpss_kurums.add(r['u'])
                    if r.get('t'): kpss_unvans.add(r['t'])
            for il in sorted(kpss_ils):
                urls.add((f"{KPSS_URL}?il={enc(il)}", '0.8', 'weekly'))
            for kurum in sorted(kpss_kurums):
                urls.add((f"{KPSS_URL}?kurum={enc(kurum)}", '0.8', 'weekly'))
            for unvan in sorted(kpss_unvans):
                urls.add((f"{KPSS_URL}?unvan={enc(unvan)}", '0.8', 'weekly'))
            # Top Lisans & Onlisans mezuniyet codes by matching quota
            for lvl in ['lisans', 'onlisans']:
                nit_map = kpss_raw.get('nitelik', {}).get(lvl, {})
                mezun_map = kpss_raw.get('mezun', {}).get(lvl, {})
                m_to_n = {}
                for nc, info in nit_map.items():
                    for mc in info.get('m', []):
                        m_to_n.setdefault(mc, set()).add(nc)
                counts = {}
                for r in kpss_raw.get('kadrolar', {}).get(lvl, []):
                    row_nits = set(r.get('n', []))
                    for mc, nset in m_to_n.items():
                        if row_nits & nset:
                            counts[mc] = counts.get(mc, 0) + r.get('a', 0)
                top_mc = sorted(counts.items(), key=lambda x: -x[1])[:40]
                for mc, _ in top_mc:
                    if mc in mezun_map:
                        urls.add((f"{KPSS_URL}?level={lvl}&mezun={enc(mc)}", '0.8', 'weekly'))

    # ============================================================
    # 11. KPSS-2026/3 Sağlık Bakanlığı URLs (kpss-saglik.html)
    # ============================================================
    KPSS_SAGLIK_URL = f"{BASE_URL}kpss-saglik.html"
    urls.add((KPSS_SAGLIK_URL, '0.95', 'daily'))
    for lvl in ['lisans', 'onlisans', 'ortaogretim']:
        urls.add((f"{KPSS_SAGLIK_URL}?level={lvl}", '0.9', 'daily'))
    for tab in ['analiz', 'sozluk']:
        urls.add((f"{KPSS_SAGLIK_URL}?tab={tab}", '0.85', 'weekly'))

    KPSS_SAGLIK_HTML = os.path.join(REPO_ROOT, 'kpss-saglik.html')
    if os.path.exists(KPSS_SAGLIK_HTML):
        with open(KPSS_SAGLIK_HTML, 'r', encoding='utf-8') as f:
            ks_text = f.read()
        ksm = re.search(r'<script id="kpss-saglik-data" type="application/json">(.*?)</script>', ks_text, re.DOTALL)
        if ksm:
            ks_raw = json.loads(ksm.group(1).replace('<\\/', '</'))
            for il in sorted(set(ks_raw.get('iller', []))):
                if il:
                    urls.add((f"{KPSS_SAGLIK_URL}?il={enc(il)}", '0.8', 'weekly'))
            for unvan in sorted(set(ks_raw.get('unvanlar', []))):
                if unvan:
                    urls.add((f"{KPSS_SAGLIK_URL}?unvan={enc(unvan)}", '0.8', 'weekly'))

    print(f"Total unique URLs generated in sitemap (Portal + KPSS + KPSS Sağlık + YKS + DGS + TUS + DUS + EUS + Mühendislik + ÖZYES): {len(urls)}")

    # Write XML
    xml_lines = ['<?xml version="1.0" encoding="UTF-8"?>']
    xml_lines.append('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">')

    sorted_urls = sorted(list(urls), key=lambda x: (0 if x[0] == BASE_URL else 1, -float(x[1]), x[0]))

    for loc, priority, changefreq in sorted_urls:
        escaped_loc = urllib.parse.quote(loc, safe=':/?&=%')
        xml_loc = escaped_loc.replace('&', '&amp;')
        xml_lines.append('  <url>')
        xml_lines.append(f'    <loc>{xml_loc}</loc>')
        xml_lines.append(f'    <lastmod>{TODAY}</lastmod>')
        xml_lines.append(f'    <changefreq>{changefreq}</changefreq>')
        xml_lines.append(f'    <priority>{priority}</priority>')
        xml_lines.append('  </url>')

    xml_lines.append('</urlset>\n')

    with open(OUTPUT_SITEMAP, 'w', encoding='utf-8') as f:
        f.write('\n'.join(xml_lines))

    print(f"Successfully generated {OUTPUT_SITEMAP} with {len(sorted_urls)} URLs!")

if __name__ == '__main__':
    build_sitemap()
