# Tercih Robotu 2026 — Agent Notları ve Çalışma Kuralları (`AGENTS.md`)

Bu dosya, farklı bir bilgisayardan (`C:\Users\Dell\Documents\GitHub\tercihrobutu.github.io` veya `C:\Users\yakupcontarli\Documents\GitHub\tercihrobutu.github.io`) Antigravity ile projeye devam edildiğinde güncel mimariyi ve **yeni yerleştirme sonuçları işlenirken uyulması gereken standartları** hatırlatmak için repo kökünde tutulur.

---

## 1. Mimari Özeti
- **%100 Statik İstemci Taraflı (Jamstack / GitHub Pages)**: Backend/veritabanı yoktur. Canlı site: `https://tercihrobutu.github.io/`
- **1 Ana Portal + 9 Sınav Modülü**:
  | Modül | Sayfa / Motor | Doğrulama Testi | Analiz Paneli |
  |---|---|---|---|
  | Ana Portal | `index.html` | Tüm `verify_*.js` çapraz link | — |
  | KPSS-2026/3 Sağlık | `kpss-saglik.html` (gömülü `#kpss-saglik-data` JSON) | `scripts/verify_kpss_saglik.js` | Dahili `📊 Grafik & Analiz` sekmesi + `#goAnalizBtn` |
  | KPSS 2026/2 | `kpss.html` (gömülü `#kpss-data` JSON) | `scripts/verify_kpss.js` | Dahili `📊 Grafik & Analiz` sekmesi + `#btnOpenAnaliz` |
  | DUS 2026/2 | `dus.html`, `dus.js`, `data/dus_programs.js` | `scripts/verify_dus.js` | `analytics-panel.js` |
  | EUS 2026 | `eus.html`, `eus.js`, `data/eus_programs.js` | `scripts/verify_eus.js` | `analytics-panel.js` |
  | TUS 2026/2 | `tus.html`, `tus.js`, `data/tus_programs.js` | `scripts/verify_tus.js` | `analytics-panel.js` (İlk/Ek mod duyarlı) |
  | Mühendislik | `muhendislik.html`, `muhendislik.js` | `scripts/verify_muhendislik.js` | `analytics-panel.js` |
  | ÖZYES 2026 | `ozyes.html`, `ozyes.js` | `scripts/verify_ozyes.js` | `analytics-panel.js` (Erkek/Kadın + İlk/Ek duyarlı) |
  | DGS 2026 | `dgs.html`, `dgs.js` | `scripts/verify_dgs.js` | `analytics-panel.js` (İlk/Ek mod duyarlı) |
  | YKS 2026 | `yks.html`, `app.js`, `normalize-data.js` | `scripts/verify_yks_ek_sonuclari.js` | `analytics-panel.js` (21k+ satırda tek geçiş O(n)) |

- **Ortak Canlı Analiz Modülü (`analytics-panel.js`)**:
  - Chart.js yalnızca kullanıcı **`📊 Grafikte Gör [Canlı]`** butonuna tıkladığında lazy-load yüklenir (sayfa açılış hızına 0 ms ek yük).
  - `style.css` koyu / `[data-theme="light"]` temasına otomatik uyum sağlar.
  - `?view=analiz` parametresiyle panel doğrudan açılabilir.

---

## 2. ⚠️ Yeni Tercih / Yerleştirme Sonucu İşlerken Zorunlu Kontrol Listesi

Herhangi bir sınav için **yeni ÖSYM yerleştirme / ek yerleştirme sonucu** işlenirken şu adımlar eksiksiz uygulanmalıdır:

1. **Veri Ayrıştırma & Doğrulama Scripti (`scripts/parse_*.py`)**:
   - PDF'teki tüm program kodlarını birebir eşleştir; yeni açılan veya çıkarılan programları kontrol et.
   - `Kontenjan = Yerleşen + Boş` eşitliğini doğrula; eşit puanlı kontenjan üstü yerleşme (`*`) varsa ayrıca işaretle (ör. DUS'taki `has_overflow_2026_2`).
   - En küçük (taban) ve en büyük (tavan) puanları hem Türkçe metin (`86,50096`) hem sayısal değer (`minVal`/`maxVal`) olarak sakla (uygulama yapısına göre).

2. **Tablo, Filtre ve Sıralama Güncellemesi**:
   - Yeni dönem sonuç sütunlarını (`Kont. / Yer.`, `Taban / Tavan`, varsa `Boş` / `*` rozeti) masaüstü tabloya ve mobil kartlara ekle.
   - **Min / Max Taban Puanı** filtresi ve varsayılan **en güncel taban puanı sıralaması** ekle/güncelle.
   - Detay modalı, Tercih Listem, XLSX/PDF/CSV dışa aktarma ve WhatsApp paylaşım metinlerini yeni sonuçlara göre güncelle.

3. **📊 Canlı Analiz Paneli Güncellemesi (UNUTULMAMALI!)**:
   - İlgili sınavın **`analytics-panel.js` konfigürasyonunu** (KPSS için dahili `Grafik & Analiz` sekmesini) **yeni sonuç alanlarıyla birlikte mutlaka güncelle**:
     - **4 KPI Kartı**: En Düşük Taban, Ortalama Taban, En Yüksek Tavan (YKS'de En İyi Sıralama), Doluluk / Yerleşen (boş ve varsa `*` eş puan sayısı dahil).
     - **4 Etkileşimli Grafik**: En çok kontenjan veren kurum/il/bölüm, branş/dönem ortalamaları veya puan trend çizgisi ve doluluk/tür halka grafiği (`doughnut`).
     - Boş filtre sonucunda (`rows = []`) hatasız çalışmalı (`—` / `0 / 0`).
     - İlk / Ek yerleştirme ayrımı olan sınavlarda (TUS, DGS, ÖZYES vb.) grafikler aktif sekmeye/filtreye duyarlı kalmalı.
   - Kullanıcının paneli fark etmesi için `📊 Grafikte Gör [Canlı]` butonu sonuç sayacı / taban özetinin hemen yanında görünür olmalı.

4. **Portal, SEO ve Sitemap**:
   - `index.html`: İlgili sınavın üst menü rozeti (`Açıklandı`), öne çıkan duyuru bandı ve sınav kartını güncelle.
   - İlgili sınav sayfasının `<title>`, `description`, Open Graph, Twitter Card, JSON-LD (`Dataset`, `WebApplication`, `FAQPage`) ve sayfa içi özet/SSS metinlerini yeni sonuçlara göre güncelle.
   - `canonical` etiketini temiz ana URL'de tut (`?view=analiz` için ayrı `canonical` veya sitemap girişi gerekmez).
   - `python scripts/build_sitemap.py` çalıştırıp `sitemap.xml`'i yenile.

5. **Test ve Sözdizimi Doğrulaması**:
   - Değiştirilen `.py` dosyalarında `python -m py_compile`.
   - Değiştirilen `.js` dosyalarında `node --check`.
   - İlgili `scripts/verify_*.js` testini yeni resmi sayılarla güncelle ve tüm doğrulama paketlerini çalıştır.

---

## 3. Güncel Durum Notu (29 Aralık 2026)
- **KPSS-2026/3 Sağlık Bakanlığı Modülü (`kpss-saglik.html`)** eklendi: `7.761` pozisyon / `29.061` kontenjan (`Lisans 16.857`, `Ön Lisans 9.582`, `Ortaöğretim 2.622`), `77` nitelik kodu, `7` özel açıklama ve `2024/5` (`27.000`), `2025/4` (`15.342`), `2025/5` (`15.247`) karşılaştırmalı canlı grafik/analiz sekmesi (`scripts/verify_kpss_saglik.js`).
- **KPSS 2026/2 Resmi Sonuçları** işlendi: `1.822` kadro / `3.778` yerleşen (`%100` doluluk, `0` boş, ort. taban `86,57`).
- **DUS 2026/2 Resmi Sonuçları** işlendi: `430` kadro / `897` kont. / `918` yerleşen (`19` eş puanlı `*`, `1` boş, `429` taban).
- **EUS 2026 Resmi Sonuçları** işlendi: `9` fakülte / `18` yerleşen (`%100` doluluk, `0` boş, ort. taban `70,58`).
- **Canlı Analiz Paneli (`analytics-panel.js`)** diğer 7 sınava eklendi (`KPSS` ve `KPSS Sağlık` dahili sekmeli).
- `sitemap.xml`: `2.886` URL (`double_pct: 0`, `root_query: 0`).

## 4. Yeni Tercih Modülü Tasarım Standardı (`kpss.html` Referansı)
Bundan sonra eklenecek **yeni sınav / tercih modülleri**, mevcut eski sayfaları bozmadan **`kpss.html` tasarım biçimini** referans alarak oluşturulmalıdır:
- **Görsel Dil & Tema**: Tailwind CSS CDN + Inter font, koyu/açık tema (`dark` sınıfı, `localStorage` kalıcı), yuvarlatılmış modern kartlar (`rounded-2xl`), temiz başlık ve üst navigasyon (masaüstü yatay menü + mobilde yatay kaydırılabilir portal menüsü).
- **Üst Alan (Hero + Duyuru/Paylaşım Şeridi)**: Takvim/sonuç duyuru bandı, WhatsApp paylaşım + filtreli link kopyalama + resmi ÖSYM bağlantısı, 4 adet özet KPI kartı.
- **Sekmeli Görünüm Yapısı**:
  1. `Kadro / Program Arama` (ana filtreler, eşleştirici, Min/Max puan filtresi, çoklu il seçimi, masaüstü tablo + **mobilde kart görünümü**)
  2. `📊 Grafik & Analiz [Canlı]` (4 dinamik özet kartı + 4 Chart.js grafiği + tablo üstünde `📊 Grafikte Gör →` tek tık geçiş butonu)
  3. `Koşul / Nitelik Sözlüğü` (aranabilir özel koşul ve nitelik kodu açıklamaları)
  4. `Tercih Listem (0/30)` (yerel kayıt, sıralama, özel koşul uyarısı, CSV/PDF/yazdırma çıktısı)
- **URL & SEO**: Tüm filtreler `URLSearchParams` ile paylaşılabilir/derin linklenebilir olmalı; `canonical`, Open Graph (`1200x630`), Twitter Card ve `@graph` JSON-LD (`WebSite`, `Dataset`, `WebApplication`, `BreadcrumbList`, `FAQPage`) tam kurulmalı.
- **Mevcut Modüller**: Eski çalışan sayfalar (`dus`, `eus`, `tus`, `dgs`, `yks`, `ozyes`, `muhendislik`) kullanıcı açıkça istemedikçe `kpss.html` tasarımına yeniden yazılmaz; mevcut yapıları ve ortak `analytics-panel.js` modülleri korunur.

## 5. Genel Kurallar
- Kullanıcı açıkça istemedikçe çalışan frontend mantığını veya başka sınav dosyalarını değiştirme.
- Yeni bir yayın yapmadan önce kullanıcı **GitHub Desktop** üzerinden commit & push yapacağını hatırlat (CLI push yetki hatası verebilir).
