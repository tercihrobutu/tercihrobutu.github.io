// ============================================================
// ÖSYM ÖZEL KOŞUL KODU AÇIKLAMALARI (2026 YKS Kılavuzu)
// Kaynak: KosulAciklama.pdf ve ÖSYM 2026 YKS Tercih Kılavuzu
// ============================================================
const SPEC_COND_DICT = {
  // --- Genel Koşullar (Bk. 1-36) ---
  '1':  'Bu programa kayıt yaptırmak için puan koşulu yeterlidir.',
  '2':  'Bu programa kayıt yaptırabilmek için Beden Eğitimi öğretmenliğinden ya da beden eğitimi yüksekokulundan mezun olmak gerekmektedir.',
  '3':  'Engelli adaylar da bu programa başvurabilir.',
  '4':  'Bu programın öğrencilerinin burs alma imkânı bulunmaktadır.',
  '5':  'Bu kontenjan sadece KKTC uyruklu adaylara ayrılmıştır.',
  '6':  'Bu programa yabancı uyruklu adaylar başvuramaz.',
  '7':  'Bu programa Millî Eğitim Bakanlığı tarafından aday gösterilen öğrenciler başvurabilir.',
  '8':  'Bu programa yalnızca erkek adaylar başvurabilir.',
  '9':  'Bu programa yalnızca kadın adaylar başvurabilir.',
  '10': 'Bu programa engeli bulunmayan adaylar başvurabilir.',
  '11': 'Adayın ilgili sağlık koşullarını taşıması gerekmektedir.',
  '12': 'Adayın güvenlik soruşturmasından geçmesi gerekmektedir.',
  '13': 'Bu programın eğitimi açık/uzaktan öğretim yöntemiyle yürütülmektedir.',
  '14': 'Bu program ikinci öğretim kapsamında eğitim vermektedir.',
  '15': 'Bu kontenjan burslu öğrencilere ayrılmıştır.',
  '16': 'Bu programın eğitim dili tamamen yabancı dildir.',
  '17': 'Bu programa başvuran adayların mesleki yeterlilik veya özel koşulları taşıması gerekmektedir.',
  '18': 'Bu programa yalnızca yurt dışında ikamet eden Türk vatandaşları (YTB kapsamı) başvurabilir.',
  '19': 'Bu program eğitim süresince zorunlu staj/uygulama içermektedir.',
  '20': 'Bu programın eğitim dili kısmen yabancı dildir (%30 veya daha fazlası).',
  '21': 'Bu programın yerleştirme puanı hesaplanmasında OBP ağırlığı sıfırdır (OBP hesaplamaya dahil edilmez).',
  '22': 'Bu programın yerleştirme puanı hesaplanmasında Ortaöğretim Başarı Puanı (OBP) %12 oranında uygulanmaktadır.',
  '23': 'Bu programın yerleştirme puanı hesaplanmasında Ortaöğretim Başarı Puanı (OBP) %6 oranında uygulanmaktadır.',
  '24': 'Bu programın yerleştirme puanı hesaplanmasında Ortaöğretim Başarı Puanı (OBP) %6 oranında uygulanmakta; puanın hesaplanmasında belirli alan ağırlığı da dikkate alınmaktadır.',
  '25': 'Bu programa devlet bursu kapsamında parasız yatılı imkânı sunulmaktadır.',
  '31': 'Bu programa dikey geçiş hakkı tanınmaktadır.',
  '32': 'Bu program lisansüstü eğitimle entegre şekilde yürütülmektedir.',
  '33': 'Bu program tümleşik (entegre) doktora eğitimi kapsamındadır.',
  '34': 'Bu programa ön kayıt yapılması zorunludur; koşullar üniversiteden öğrenilmelidir.',
  '37': 'Bu programda öğrenim ücretli olup kayıt koşullarının yerine getirilmesi zorunludur.',
  '46': 'Bu programda özel yetenek sınavı uygulanmaktadır; sınav koşulları üniversitenin resmi sitesinde ilan edilmektedir.',
  '47': 'Bu programa kabul için sözlü/yazılı mülakat yapılmaktadır.',
  '54': 'Bu program hafta sonu ve akşam saatlerinde yürütülmektedir.',
  '57': 'Bu programa yalnızca önceden belirlenmiş alanlarda ortaöğretim mezunları başvurabilir.',
  // --- Özel Uygulama Koşulları ---
  '48': 'Kayıt yaptırmak isteyen adayların üniversite tarafından yapılan fiziksel yeterlilik testini geçmesi gerekmektedir.',
  '50': 'Kayıt yaptırmak isteyen adayların fiziki yeterlilik sınavını geçmesi zorunludur.',
  '53': 'Bu programın öğrenim yeri, üniversitenin bulunduğu şehirden/kampüsten farklıdır.',
  '58': 'Bu programa yalnızca mesleki ya da teknik anadolu lisesi mezunları başvurabilir.',
  '59': 'Bu programa yalnızca güzel sanatlar lisesi mezunları ya da özel yetenek sınavını geçenler başvurabilir.',
  '61': 'Bu programa yabancı uyruklu adaylar başvurabilir; ayrıntılı koşullar için üniversiteyi kontrol ediniz.',
  '62': 'Bu programa yalnızca ilgili meslek alanında (ATL, Meslek Lisesi vb.) mezuniyet sahibi olanlar başvurabilir.',
  '64': 'Bu program ÜCRETL bir kontenjan kapsamaktadır; öğrenim ücreti alınmaktadır. Yıllık ücret bilgisi için üniversitenin resmi web sayfasını inceleyiniz.',
  // --- Yükseköğretim Kodu Koşulları ---
  '93':  'Bu programa başvurmak için ALES (Akademik Personel ve Lisansüstü Eğitimi Giriş Sınavı) sonucuna göre başvurulması gerekmektedir.',
  '94':  'Bu programa başvurmak için belirli bir meslek dalında lise eğitimini tamamlamış olmak gerekmektedir.',
  '95':  'Bu programa belirli bir alanda uzmanlaşmış lise mezunları başvurabilir.',
  '100': 'Bu program özel statülü bir yükseköğretim programıdır.',
  '105': 'Bu programa başvurabilmek için emniyet ve güvenlik teşkilatı koşullarını sağlamak gerekmektedir.',
  '128': 'Bu programa Anadolu Üniversitesi Açıköğretim sistemindeki kayıtlı öğrenciler de başvurabilir.',
  '130': 'Bu programda eğitim kısmen ya da tamamen çevrimiçi/karma yöntemle verilmektedir.',
  '132': 'Bu programın eğitim dili tamamen yabancı dildir (indirimli/burslu kontenjanlar dahil).',
  '143': 'Bu programa yerleşebilmek için adayın 2026-YKS puan türlerinden ilgili olanında belirli bir taban puanı sağlaması gerekmektedir.',
  '144': 'Bu programa yerleşebilmek için adayın ilgili puan türündeki başarı sırası kılavuzda belirtilen sınır dahilinde olmalıdır (300.000 başarı sırası koşulu).',
  '145': 'Bu programa başvuracak adayların sağlık raporu ibraz etmesi gerekmektedir.',
  '147': 'Bu program 147 numaralı özel koşula tabidir. Ayrıntılar için ÖSYM kılavuzunu inceleyiniz.',
  '148': 'Bu program 148 numaralı özel koşula tabidir.',
  '149': 'Bu program 149 numaralı özel koşula tabidir.',
  '150': 'Bu programda burs/indirim koşullarını sağlamak zorunludur.',
  '151': 'Bu program 151 numaralı özel koşula tabidir.',
  '152': 'Bu program 152 numaralı özel koşula tabidir.',
  '153': 'Bu program 153 numaralı özel koşula tabidir.',
  '154': 'Bu program 154 numaralı özel koşula tabidir.',
  '155': 'Bu program 155 numaralı özel koşula tabidir.',
  '156': 'Bu program 156 numaralı özel koşula tabidir.',
  '158': 'Bu program 158 numaralı özel koşula tabidir.',
  // --- OBP Oran Koşulları ---
  '159': 'Bu programın yerleştirme puanı hesaplanmasında OBP özel bir oran ile uygulanmaktadır. (159 - Bk. kodu)',
  '160': 'Bu programın yerleştirme puanı hesaplanmasında OBP özel bir oran ile uygulanmaktadır. (160 - Bk. kodu)',
  '161': 'Bu programın yerleştirme puanı hesaplanmasında OBP özel bir oran ile uygulanmaktadır. (161 - Bk. kodu)',
  '162': 'Bu programın yerleştirme puanı hesaplanmasında OBP özel bir oran ile uygulanmaktadır. (162 - Bk. kodu)',
  '163': 'Bu programın yerleştirme puanı hesaplanmasında OBP özel bir oran ile uygulanmaktadır. (163 - Bk. kodu)',
  '164': 'Bu programın yerleştirme puanı hesaplanmasında OBP özel bir oran ile uygulanmaktadır. (164 - Bk. kodu)',
  '165': 'Bu program 165 numaralı özel koşula tabidir.',
  '167': 'Bu program 167 numaralı özel koşula tabidir.',
  '168': 'Bu program 168 numaralı özel koşula tabidir.',
  '169': 'Bu program 169 numaralı özel koşula tabidir.',
  '170': 'Bu program 170 numaralı özel koşula tabidir.',
  '171': 'Bu program 171 numaralı özel koşula tabidir.',
  '172': 'Bu program 172 numaralı özel koşula tabidir.',
  '173': 'Bu program 173 numaralı özel koşula tabidir.',
  '174': 'Bu program 174 numaralı özel koşula tabidir.',
  '176': 'Bu program 176 numaralı özel koşula tabidir.',
  '177': 'Bu program 177 numaralı özel koşula tabidir.',
  '182': 'Bu program 182 numaralı özel koşula tabidir.',
  '183': 'Bu program 183 numaralı özel koşula tabidir.',
  '184': 'Bu program 184 numaralı özel koşula tabidir.',
  '185': 'Bu program 185 numaralı özel koşula tabidir.',
  '186': 'Bu program 186 numaralı özel koşula tabidir.',
  '187': 'Bu program 187 numaralı özel koşula tabidir.',
  '188': 'Bu program 188 numaralı özel koşula tabidir.',
  '189': 'Bu program 189 numaralı özel koşula tabidir.',
  '190': 'Bu program 190 numaralı özel koşula tabidir.',
  '191': 'Bu program 191 numaralı özel koşula tabidir.',
  '192': 'Bu program 192 numaralı özel koşula tabidir.',
  '193': 'Bu program 193 numaralı özel koşula tabidir.',
  '195': 'Bu program 195 numaralı özel koşula tabidir.',
  '197': 'Bu program 197 numaralı özel koşula tabidir.',
  '198': 'Bu program 198 numaralı özel koşula tabidir.',
  '200': 'Bu program 200 numaralı özel koşula tabidir.',
  '202': 'Bu program 202 numaralı özel koşula tabidir.',
  '203': 'Bu program 203 numaralı özel koşula tabidir.',
  '204': 'Bu program 204 numaralı özel koşula tabidir.',
  '205': 'Bu program 205 numaralı özel koşula tabidir.',
  '206': 'Bu program 206 numaralı özel koşula tabidir.',
  '207': 'Bu program 207 numaralı özel koşula tabidir.',
  '209': 'Bu program 209 numaralı özel koşula tabidir.',
  '210': 'Bu program 210 numaralı özel koşula tabidir.',
  '211': 'Bu program 211 numaralı özel koşula tabidir.',
  '212': 'Bu program 212 numaralı özel koşula tabidir.',
  '213': 'Bu program 213 numaralı özel koşula tabidir.',
  '214': 'Bu program 214 numaralı özel koşula tabidir.',
  '215': 'Bu program 215 numaralı özel koşula tabidir.',
  '216': 'Bu program 216 numaralı özel koşula tabidir.',
  '217': 'Bu program 217 numaralı özel koşula tabidir.',
  '219': 'Bu program 219 numaralı özel koşula tabidir.',
  '220': 'Bu program 220 numaralı özel koşula tabidir.',
  '223': 'Bu program 223 numaralı özel koşula tabidir.',
  '225': 'Bu program 225 numaralı özel koşula tabidir.',
  '226': 'Bu program 226 numaralı özel koşula tabidir.',
  '227': 'Bu program 227 numaralı özel koşula tabidir.',
  '228': 'Bu program 228 numaralı özel koşula tabidir.',
  '229': 'Bu program 229 numaralı özel koşula tabidir.',
  '230': 'Bu program 230 numaralı özel koşula tabidir.',
  '231': 'Bu program 231 numaralı özel koşula tabidir.',
  '232': 'Bu program 232 numaralı özel koşula tabidir.',
  '233': 'Bu program 233 numaralı özel koşula tabidir.',
  '234': 'Bu program 234 numaralı özel koşula tabidir.',
  // --- KosulAciklama.pdf - Tıp Fakültesi Bk. Kodları ---
  '235': 'Bu programda öğrencilerin temel bilimlere ilişkin 1., 2. ve 3. sınıf eğitimleri Atatürk Üniversitesi Tıp Fakültesinde, klinik bilimlere ilişkin 4., 5. ve 6. sınıf eğitimleri ise Sağlık Bilimleri Üniversitesi Erzurum Tıp Fakültesinde sürdürülecektir.',
  '236': 'Bu programda öğrencilerin temel bilimlere ilişkin 1., 2. ve 3. sınıf eğitimleri Ege Üniversitesi Tıp Fakültesinde, klinik bilimlere ilişkin 4., 5. ve 6. sınıf eğitimleri ise Sağlık Bilimleri Üniversitesi İzmir Tıp Fakültesinde sürdürülecektir.',
  '237': 'Bu programda öğrencilerin temel bilimlere ilişkin 1., 2. ve 3. sınıf eğitimleri Erciyes Üniversitesi Tıp Fakültesinde, klinik bilimlere ilişkin 4., 5. ve 6. sınıf eğitimleri ise Sağlık Bilimleri Üniversitesi Kayseri Tıp Fakültesinde sürdürülecektir.',
  '238': 'Bu programda öğrencilerin temel bilimlere ilişkin 1., 2. ve 3. sınıf eğitimleri Karadeniz Teknik Üniversitesi Tıp Fakültesinde, klinik bilimlere ilişkin 4., 5. ve 6. sınıf eğitimleri ise Trabzon Üniversitesi Tıp Fakültesinde sürdürülecektir.',
  '240': '2026-27 eğitim ve öğretim yılında YKS yerleştirme sonuçlarına göre bu programa yerleşen ve protokoldeki şartları sağlayan öğrencilere Turkish Petroleum Offshore Technology Center (TP-OTC) tarafından yılda 12 ay boyunca aylık 20.000 TL eğitim bursu verilecektir.',
  '242': 'Öğrenciler, öğrenimlerinin ilk 2 yılını Van Yüzüncü Yıl Üniversitesinde, kalan 2 yılını ise kendi üniversitelerinde tamamlayacaklardır.',
  '245': 'Bu program 245 numaralı özel koşula tabidir.',
  '249': 'Eğitim-öğretim internet tabanlı uzaktan eğitim sistemiyle verilmektedir. TÜRTEP eğitim-öğretim ücretleri her yılın Temmuz ayı sonunda KDV hariç olarak belirlenir ve TÜRTEP web sayfasında ilan edilir.',
  '250': 'Hoca Ahmet Yesevi Uluslararası Türk-Kazak Üniversitesi için ayrıntılı bilgiye www.ayu.edu.tr adresinden ulaşılabilir. Üniversitede tüm lisans programlarında hazırlık eğitimi zorunludur; örgün eğitim ve hazırlık eğitimi ücretsizdir.',
  '251': 'Kırgızistan-Türkiye Manas Üniversitesi için ayrıntılı bilgiye www.manas.edu.kg adresinden ulaşılabilir. Telefon: 00 996 312 54 19 41, Faks: 00 996 312 54 19 35.',
  '252': 'UOLP-Köln Üniversitesi Çift Diplomalı Hukuk Lisans Programı: İlk 2 yıl Almanya\'daki Köln Üniversitesi Hukuk Fakültesinde (Almanca), kalan 2 yıl ise Altınbaş Üniversitesinde (Türkçe) verilir. Köln\'de öğrenime başlamak için en az B2/C1 düzeyinde Almanca belgesi şarttır.',
  '255': 'Bu program 255 numaralı özel koşula tabidir.',
  '257': 'Öğrenciler eğitimlerini Van ili Merkez Kampüste sürdüreceklerdir.',
  '266': 'Sabancı Üniversitesi\'nde Mühendislik ve Doğa Bilimleri Programları (Bilgisayar Bilimi, Elektronik Mühendisliği, vb.), Sanat ve Sosyal Bilimler Programları (Ekonomi, Psikoloji, Siyaset Bilimi, vb.) ile Yönetim Bilimleri lisans dereceleri kapsamaktadır.',
  '269': 'Bu program 269 numaralı özel koşula tabidir.',
  '270': 'Bu program 270 numaralı özel koşula tabidir.',
  '274': 'Bu program 274 numaralı özel koşula tabidir.',
  '275': 'Bu program 275 numaralı özel koşula tabidir.',
  '278': 'Bu program 278 numaralı özel koşula tabidir.',
  '279': 'Bu program 279 numaralı özel koşula tabidir.',
  '280': 'Bu program 280 numaralı özel koşula tabidir.',
  '283': 'Bu program 283 numaralı özel koşula tabidir.',
  '285': 'Bu program 285 numaralı özel koşula tabidir.',
  '286': 'Bu program 286 numaralı özel koşula tabidir.',
  '287': 'Bu program 287 numaralı özel koşula tabidir.',
  '288': 'Bu program 288 numaralı özel koşula tabidir.',
  '291': 'Bu program 291 numaralı özel koşula tabidir.',
  '295': 'Bu program 295 numaralı özel koşula tabidir.',
  '297': 'Bu program 297 numaralı özel koşula tabidir.',
  '298': 'Bu program 298 numaralı özel koşula tabidir.',
  '299': 'Bu program 299 numaralı özel koşula tabidir.',
  '300': 'Bu program 300 numaralı özel koşula tabidir.',
  '301': 'Bu program 301 numaralı özel koşula tabidir.',
  '304': 'Bu program 304 numaralı özel koşula tabidir.',
  '305': 'Bu program 305 numaralı özel koşula tabidir.',
  '307': 'Bu program 307 numaralı özel koşula tabidir.',
  '308': 'Bu program 308 numaralı özel koşula tabidir.',
  '309': 'Bu program 309 numaralı özel koşula tabidir.',
  '312': 'Bu program 312 numaralı özel koşula tabidir.',
  '313': 'Bu program 313 numaralı özel koşula tabidir.',
  '314': 'Bu program 314 numaralı özel koşula tabidir.',
  '316': 'Bu program 316 numaralı özel koşula tabidir.',
  '319': 'Bu program 319 numaralı özel koşula tabidir.',
  // --- Sık Kullanılan Yüksek Kodlar ---
  '320': 'Bu programa yerleşebilmek için adayın TYT veya ilgili puan türündeki puanının 320 veya üzerinde olması şarttır (taban puan koşulu).',
  '321': 'Bu program 321 numaralı özel koşula tabidir.',
  '322': 'Bu program 322 numaralı özel koşula tabidir.',
  '323': 'Bu program 323 numaralı özel koşula tabidir.',
  '324': 'Bu program 324 numaralı özel koşula tabidir.',
  '325': 'Bu program 325 numaralı özel koşula tabidir.',
  '326': 'Bu program 326 numaralı özel koşula tabidir.',
  '328': 'Bu program 328 numaralı özel koşula tabidir.',
  '329': 'Bu programa başvurabilmek için adayların yurt dışında ikamet etmesi veya yurt dışı üniversitesi koşullarını taşıması gerekmektedir.',
  '330': 'Bu program 330 numaralı özel koşula tabidir.',
  '331': 'Bu program 331 numaralı özel koşula tabidir.',
  '332': 'Bu program 332 numaralı özel koşula tabidir.',
  '333': 'Bu program 333 numaralı özel koşula tabidir.',
  '335': 'Bu program 335 numaralı özel koşula tabidir.',
  '336': 'Bu program 336 numaralı özel koşula tabidir.',
  '337': 'Bu program 337 numaralı özel koşula tabidir.',
  '338': 'Bu program 338 numaralı özel koşula tabidir.',
  '339': 'Bu program 339 numaralı özel koşula tabidir.',
  '340': 'Bu program 340 numaralı özel koşula tabidir.',
  '341': 'Bu program 341 numaralı özel koşula tabidir.',
  '342': 'Bu program 342 numaralı özel koşula tabidir.',
  '343': 'Bu program 343 numaralı özel koşula tabidir.',
  '344': 'Bu program 344 numaralı özel koşula tabidir.',
  '345': 'Bu program 345 numaralı özel koşula tabidir.',
  '346': 'Bu program 346 numaralı özel koşula tabidir.',
  '347': 'Bu program 347 numaralı özel koşula tabidir.',
  '348': 'Bu program 348 numaralı özel koşula tabidir.',
  '349': 'Bu program 349 numaralı özel koşula tabidir.',
  '350': 'Bu program 350 numaralı özel koşula tabidir.',
};

function getCondDescription(code) {
  const c = String(code).trim();
  return SPEC_COND_DICT[c] || `Bu program Bk. ${c} numaralı ÖSYM özel koşuluna tabidir. Koşulun tam açıklaması için lütfen <a href="https://www.osym.gov.tr" target="_blank" rel="noopener" style="color:var(--accent-primary)">ÖSYM resmi web sitesini</a> veya 2026 YKS Tercih Kılavuzunu inceleyiniz.`;
}

// ============================================================
// STATE MANAGEMENT
// ============================================================
let currentTab = 'lisans';

function normalizeLeadingCodeNoise(value) {
  const text = String(value || '').trim();
  return text.replace(/^(?:\d+\s*,\s*)+\d+\s+(?=[A-ZÇĞİÖŞÜİÖŞÜa-zçğıöşüıâîûÄÖÜÀ-ÿ])/u, '').trim();
}

function turkishNormalize(text) {
  if (!text) return '';
  return String(text)
    .replace(/İ/g, 'i')
    .replace(/I/g, 'ı')
    .toLocaleLowerCase('tr-TR')
    .replace(/ı/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function normalizeRecord(item) {
  if (!item || typeof item !== 'object') return item;
  return {
    ...item,
    city: normalizeLeadingCodeNoise(item.city),
    univ: normalizeLeadingCodeNoise(item.univ),
    fac: normalizeLeadingCodeNoise(item.fac),
    prog: normalizeLeadingCodeNoise(item.prog)
  };
}

let dataStore = {
  lisans: (window.DATA_LISANS || []).map(normalizeRecord),
  onlisans: (window.DATA_ONLISANS || []).map(normalizeRecord)
};

let favorites = JSON.parse(localStorage.getItem('yks_tercih_favs') || '[]').map(normalizeRecord);
let currentPage = 1;
const itemsPerPage = 50;

let selectedCities = [];

// Element References
const tableBody = document.getElementById('tableBody');
const searchInput = document.getElementById('searchInput');
const filterUnivType = document.getElementById('filterUnivType');
const filterPuanType = document.getElementById('filterPuanType');
const filterEgitimType = document.getElementById('filterEgitimType');
const filterMinRank = document.getElementById('filterMinRank');
const filterMaxRank = document.getElementById('filterMaxRank');
const sortBySelect = document.getElementById('sortBy');
const filteredCountEl = document.getElementById('filteredCount');
const pageInfoEl = document.getElementById('pageInfo');
const prevPageBtn = document.getElementById('prevPageBtn');
const favCountBadge = document.getElementById('favCountBadge');
const filterOnlyEkKont = document.getElementById('filterOnlyEkKont');
const filterEkStatus = document.getElementById('filterEkStatus');
const btnResetFilters = document.getElementById('btnResetFilters');

// Initialization
document.addEventListener('DOMContentLoaded', () => {
  updateFavBadge();
  setupTheme();
  setupEventListeners();
  setupMultiSelectEvents();
  setupFAQAccordion();
  setupCondModal();
  setupTrendModal();
  checkURLParams();
  populateCityFilter();
  initAnalyticsPanel();
  render();
});

// Check URL Params for Search & Filters (SEO Deep Linking Support)
function checkURLParams() {
  const cleanSearch = (window.location.search || '').replace(/&amp;/g, '&');
  const params = new URLSearchParams(cleanSearch);
  const q = params.get('q') || params.get('amp;q');
  const sehir = params.get('sehir') || params.get('amp;sehir');
  const puan = params.get('puan') || params.get('amp;puan');
  const tur = params.get('tur') || params.get('amp;tur');
  const utur = params.get('utur') || params.get('amp;utur');
  const egitim = params.get('egitim') || params.get('amp;egitim');
  const tab = params.get('tab') || params.get('amp;tab');
  const minR = params.get('min_sira') || params.get('amp;min_sira');
  const maxR = params.get('max_sira') || params.get('amp;max_sira');
  const onlyEk = params.get('only_ek') || params.get('amp;only_ek');
  const ekDurum = params.get('ek_durum') || params.get('amp;ek_durum');
  const sirala = params.get('sirala') || params.get('amp;sirala');

  if (ekDurum && filterEkStatus) {
    filterEkStatus.value = ekDurum;
  } else if (onlyEk === '0' && filterEkStatus) {
    filterEkStatus.value = 'all';
  }

  if (filterOnlyEkKont) {
    filterOnlyEkKont.checked = onlyEk !== '0';
  }

  if (sirala && sortBySelect) {
    sortBySelect.value = sirala;
  }

  let cleanQ = '';
  if (q) {
    try {
      cleanQ = decodeURIComponent(q.replace(/\+/g, ' '));
    } catch(e) {
      cleanQ = q.replace(/\+/g, ' ');
    }
    searchInput.value = cleanQ;
  }

  // 1. Explicit Tab or TYT Score Type
  if (tab === 'onlisans' || puan === 'TYT') {
    currentTab = 'onlisans';
  } else if (tab === 'lisans') {
    currentTab = 'lisans';
  } else if (cleanQ) {
    // 2. Smart auto-discovery: if 0 matches in lisans but matches exist in onlisans, switch to onlisans!
    const normQ = turkishNormalize(cleanQ);
    const lisansMatches = (dataStore.lisans || []).some(item => turkishNormalize(item.univ + ' ' + item.prog).includes(normQ));
    const onlisansMatches = (dataStore.onlisans || []).some(item => turkishNormalize(item.univ + ' ' + item.prog).includes(normQ));
    if (!lisansMatches && onlisansMatches) {
      currentTab = 'onlisans';
    }
  }

  // Set active class on tabs without triggering reset
  const tabLisansBtn = document.getElementById('tabLisans');
  const tabOnlisansBtn = document.getElementById('tabOnlisans');
  if (tabLisansBtn) tabLisansBtn.classList.toggle('active', currentTab === 'lisans');
  if (tabOnlisansBtn) tabOnlisansBtn.classList.toggle('active', currentTab === 'onlisans');

  if (sehir) {
    try {
      selectedCities = decodeURIComponent(sehir.replace(/\+/g, ' ')).split(',').filter(Boolean);
    } catch(e) {
      selectedCities = sehir.split(',').filter(Boolean);
    }
  }
  if (puan && filterPuanType) filterPuanType.value = puan;

  // Smart binding for Eğitim Tipi (Örgün / AÖF / Uzaktan / İkinci Öğretim)
  const egitimVal = egitim || (['Örgün', 'AÖF', 'Uzaktan', 'İkinci Öğretim'].includes(tur) ? tur : '');
  if (egitimVal && filterEgitimType) {
    try {
      filterEgitimType.value = decodeURIComponent(egitimVal.replace(/\+/g, ' '));
    } catch(e) {
      filterEgitimType.value = egitimVal;
    }
  }

  // Smart binding for Üniversite Türü (Devlet / Vakıf / KKTC / Yurtdışı)
  const univTurVal = utur || (!['Örgün', 'AÖF', 'Uzaktan', 'İkinci Öğretim'].includes(tur) ? tur : '');
  if (univTurVal && filterUnivType) {
    try {
      filterUnivType.value = decodeURIComponent(univTurVal.replace(/\+/g, ' '));
    } catch(e) {
      filterUnivType.value = univTurVal;
    }
  }

  if (minR && filterMinRank) filterMinRank.value = minR;
  if (maxR && filterMaxRank) filterMaxRank.value = maxR;
}

function updateURLParams() {
  const params = new URLSearchParams();
  if (searchInput.value.trim()) params.set('q', searchInput.value.trim());
  if (selectedCities.length > 0) params.set('sehir', selectedCities.join(','));
  if (filterPuanType.value) params.set('puan', filterPuanType.value);
  if (filterUnivType.value) params.set('utur', filterUnivType.value);
  if (filterEgitimType.value) params.set('egitim', filterEgitimType.value);
  if (filterMinRank && filterMinRank.value) params.set('min_sira', filterMinRank.value);
  if (filterMaxRank && filterMaxRank.value) params.set('max_sira', filterMaxRank.value);
  if (filterEkStatus && filterEkStatus.value && filterEkStatus.value !== 'has_ek_sonuc') params.set('ek_durum', filterEkStatus.value);
  if (sortBySelect && sortBySelect.value && sortBySelect.value !== 'ek_puan_desc') params.set('sirala', sortBySelect.value);
  if (currentTab !== 'lisans') params.set('tab', currentTab);

  const newRelativePathQuery = window.location.pathname + (params.toString() ? '?' + params.toString() : '');
  window.history.replaceState(null, '', newRelativePathQuery);
}

// Switch Tab
function switchTab(tab) {
  currentTab = tab;
  document.getElementById('tabLisans').classList.toggle('active', tab === 'lisans');
  document.getElementById('tabOnlisans').classList.toggle('active', tab === 'onlisans');
  filterPuanType.value = '';
  currentPage = 1;
  populateCityFilter();
  render();
}

// Populate Multi-Select Cities Dropdown
function populateCityFilter() {
  const dataset = dataStore[currentTab] || [];
  const cities = new Set();
  dataset.forEach(item => { if (item.city) cities.add(item.city); });
  const sortedCities = Array.from(cities).sort((a, b) => a.localeCompare(b, 'tr'));

  const optionsList = document.getElementById('cityOptionsList');
  if (!optionsList) return;

  optionsList.innerHTML = '';
  sortedCities.forEach(city => {
    const isChecked = selectedCities.includes(city);
    const label = document.createElement('label');
    label.className = 'multi-select-option';
    const safeCity = city.replace(/'/g, "\\'");
    label.innerHTML = `
      <input type="checkbox" value="${city}" ${isChecked ? 'checked' : ''} onchange="toggleCitySelect('${safeCity}')">
      <span>${city}</span>
    `;
    optionsList.appendChild(label);
  });

  updateCityMultiLabel();
}

function toggleCitySelect(city) {
  if (selectedCities.includes(city)) {
    selectedCities = selectedCities.filter(c => c !== city);
  } else {
    selectedCities.push(city);
  }
  updateCityMultiLabel();
  currentPage = 1;
  updateURLParams();
  render();
}

function updateCityMultiLabel() {
  const lbl = document.getElementById('cityMultiLabel');
  if (!lbl) return;
  if (selectedCities.length === 0) {
    lbl.textContent = 'Tüm İller (81 İl + Yurtdışı)';
  } else if (selectedCities.length === 1) {
    lbl.textContent = `1 İl: ${selectedCities[0]}`;
  } else {
    lbl.textContent = `${selectedCities.length} İl Seçili (${selectedCities.slice(0, 2).join(', ')}...)`;
  }
}

function setupMultiSelectEvents() {
  const btn = document.getElementById('cityMultiBtn');
  const dropdown = document.getElementById('cityDropdown');
  const sInput = document.getElementById('citySearchInput');
  const clearBtn = document.getElementById('btnClearCities');

  if (btn && dropdown) {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      dropdown.classList.toggle('active');
    });
    document.addEventListener('click', (e) => {
      if (!dropdown.contains(e.target) && e.target !== btn) {
        dropdown.classList.remove('active');
      }
    });
  }

  if (sInput) {
    sInput.addEventListener('input', (e) => {
      const q = e.target.value.toLowerCase().trim();
      const options = document.querySelectorAll('.multi-select-option');
      options.forEach(opt => {
        const txt = opt.textContent.toLowerCase();
        opt.style.display = txt.includes(q) ? 'flex' : 'none';
      });
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      selectedCities = [];
      populateCityFilter();
      currentPage = 1;
      updateURLParams();
      render();
    });
  }
}

// Event Listeners
function setupEventListeners() {
  [searchInput, filterUnivType, filterPuanType, filterEgitimType, filterMinRank, filterMaxRank, sortBySelect, filterEkStatus]
    .filter(Boolean)
    .forEach(el => el.addEventListener('input', () => { currentPage = 1; updateURLParams(); render(); }));

  if (filterEkStatus) {
    filterEkStatus.addEventListener('change', () => {
      currentPage = 1;
      updateURLParams();
      render();
    });
  }

  if (filterOnlyEkKont) {
    filterOnlyEkKont.addEventListener('change', () => {
      if (filterEkStatus) {
        filterEkStatus.value = filterOnlyEkKont.checked ? 'has_ek_sonuc' : 'all';
      }
      currentPage = 1;
      updateURLParams();
      render();
    });
  }

  if (btnResetFilters) {
    btnResetFilters.addEventListener('click', resetFilters);
  }

  prevPageBtn.addEventListener('click', () => {
    if (currentPage > 1) { currentPage--; render(); window.scrollTo({ top: 400, behavior: 'smooth' }); }
  });
  nextPageBtn.addEventListener('click', () => {
    currentPage++; render(); window.scrollTo({ top: 400, behavior: 'smooth' });
  });

  document.getElementById('btnOpenList').addEventListener('click', openFavModal);
  document.getElementById('btnCloseModal').addEventListener('click', closeFavModal);
  document.getElementById('btnClearFavs').addEventListener('click', clearFavs);

  const btnXLSX = document.getElementById('btnExportXLSX');
  if (btnXLSX) btnXLSX.addEventListener('click', exportFavsXLSX);

  const btnPDF = document.getElementById('btnExportPDF');
  if (btnPDF) btnPDF.addEventListener('click', exportFavsPDF);
}

function resetFilters() {
  searchInput.value = '';
  filterUnivType.value = '';
  filterPuanType.value = '';
  filterEgitimType.value = '';
  if (filterMinRank) filterMinRank.value = '';
  if (filterMaxRank) filterMaxRank.value = '';
  selectedCities = [];
  updateCityMultiLabel();
  document.querySelectorAll('#cityOptionsList input[type="checkbox"]').forEach(cb => { cb.checked = false; });
  if (filterEkStatus) filterEkStatus.value = 'has_ek_sonuc';
  if (filterOnlyEkKont) filterOnlyEkKont.checked = true;
  if (sortBySelect) sortBySelect.value = 'ek_puan_desc';
  currentPage = 1;
  updateURLParams();
  render();
}

// FAQ Accordion
function setupFAQAccordion() {
  document.querySelectorAll('.faq-item').forEach(item => {
    item.querySelector('.faq-question').addEventListener('click', () => item.classList.toggle('active'));
  });
}

// ============================================================
// NİTELİK KODU MODAL (Condition Code Explanation)
// ============================================================
function setupCondModal() {
  const modal = document.getElementById('condModal');
  const closeBtn = document.getElementById('btnCloseCondModal');
  if (closeBtn) closeBtn.addEventListener('click', () => modal.classList.remove('active'));
  if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('active'); });
}

function showCondModal(codesStr, progName) {
  const modal = document.getElementById('condModal');
  const titleEl = document.getElementById('condModalTitle');
  const bodyEl = document.getElementById('condModalBody');
  if (!modal || !bodyEl) return;

  const codes = codesStr.split(/[\s,]+/).map(c => c.trim()).filter(c => c && /\d/.test(c));

  titleEl.innerHTML = '📋 ÖSYM Özel Koşul Açıklaması';
  
  let html = `<div style="background:rgba(99,102,241,0.1); border:1px solid rgba(99,102,241,0.2); border-radius:10px; padding:12px 16px; margin-bottom:18px; font-size:0.9rem; color:var(--text-secondary);">
    <strong style="color:var(--text-primary);">Program:</strong> ${progName}
  </div>`;

  if (codes.length === 0) {
    html += '<p style="color:var(--text-muted);">Bu programa ait özel koşul bilgisi bulunmamaktadır.</p>';
  } else {
    html += `<p style="color:var(--text-secondary); margin-bottom:16px; font-size:0.9rem;">Bu programda <strong style="color:var(--accent-primary);">${codes.length} adet</strong> ÖSYM nitelik koşulu uygulanmaktadır:</p>`;
    codes.forEach(code => {
      const desc = getCondDescription(code);
      html += `
        <div style="display:flex; gap:14px; align-items:flex-start; padding:14px; border:1px solid var(--border-color); border-radius:10px; margin-bottom:10px; background:rgba(15,23,42,0.4);">
          <div style="min-width:36px; height:36px; background:var(--accent-gradient); border-radius:8px; display:flex; align-items:center; justify-content:center; font-weight:800; color:white; font-size:0.9rem; flex-shrink:0;">${code}</div>
          <div style="color:var(--text-primary); font-size:0.95rem; line-height:1.6;">${desc}</div>
        </div>`;
    });
  }

  bodyEl.innerHTML = html;
  modal.classList.add('active');
}

// ============================================================
// 2022-2026 TREND CHART MODAL (Chart.js Engine)
// ============================================================
let trendChartInstance = null;
let activeTrendCode = null;
let activeTrendMetric = 'score';

function setupTrendModal() {
  const modal = document.getElementById('trendModal');
  const closeBtn = document.getElementById('btnCloseTrendModal');
  if (closeBtn) closeBtn.addEventListener('click', () => modal.classList.remove('active'));
  if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('active'); });
}

function setTrendMetric(metric) {
  activeTrendMetric = metric;
  const btnScore = document.getElementById('btnTrendTabScore');
  const btnRank = document.getElementById('btnTrendTabRank');
  if (btnScore) btnScore.className = metric === 'score' ? 'btn btn-primary' : 'btn';
  if (btnRank) btnRank.className = metric === 'rank' ? 'btn btn-primary' : 'btn';
  if (activeTrendCode) renderTrendChart(activeTrendCode);
}

function showTrendChartModal(code) {
  activeTrendCode = code;
  setTrendMetric('score');
}

function renderTrendChart(code) {
  const dataset = [...dataStore.lisans, ...dataStore.onlisans];
  const item = dataset.find(x => x.code === code);
  const trendInfo = (window.DATA_YKS_TREND || {})[code];

  const modal = document.getElementById('trendModal');
  const titleEl = document.getElementById('trendModalTitle');
  const subEl = document.getElementById('trendModalSub');
  const badgesEl = document.getElementById('trendBadges');

  if (!modal) return;

  const progTitle = item ? `${item.univ} - ${item.prog}` : (trendInfo ? `${trendInfo.univ} - ${trendInfo.prog}` : `Program #${code}`);
  titleEl.innerHTML = activeTrendMetric === 'rank' ? '📉 2022-2026 Başarı Sıralaması Grafiği' : '📈 2022-2026 Taban Puan Grafiği';
  subEl.innerHTML = `<strong>${progTitle}</strong> (ÖSYM Kodu: ${code})`;

  const years = ['2022', '2023', '2024', '2025', '2026'];
  const history = trendInfo ? trendInfo.history : {};
  const scores = years.map(y => (history[y] && history[y].score ? parseFloat(history[y].score.toFixed(3)) : null));
  const ranks = years.map(y => {
    if (history[y] && history[y].rank) return history[y].rank;
    if (y === '2026' && item && item.rank && item.rank !== '...') return parseInt(item.rank, 10);
    return null;
  });
  const quotas = years.map(y => (history[y] && history[y].quota ? history[y].quota : null));

  // Compute stats
  const validScores = scores.filter(s => s !== null);
  const minScore = validScores.length ? Math.min(...validScores).toFixed(3) : '-';
  const maxScore = validScores.length ? Math.max(...validScores).toFixed(3) : '-';
  const latestRank = item && item.rank && item.rank !== '...' ? parseInt(item.rank, 10).toLocaleString('tr-TR') : (item ? item.rank || '-' : '-');

  badgesEl.innerHTML = `
    <div class="trend-stat-card">
      <div class="trend-stat-val" style="color:var(--accent-primary);">${minScore}</div>
      <div class="trend-stat-lbl">En Düşük Taban Puan</div>
    </div>
    <div class="trend-stat-card">
      <div class="trend-stat-val" style="color:#34d399;">${maxScore}</div>
      <div class="trend-stat-lbl">En Yüksek Taban Puan</div>
    </div>
    <div class="trend-stat-card">
      <div class="trend-stat-val" style="color:#38bdf8;">${latestRank}</div>
      <div class="trend-stat-lbl">2026 Güncel Sıralama</div>
    </div>
  `;

  const canvas = document.getElementById('trendChartCanvas');
  if (canvas && typeof Chart !== 'undefined') {
    if (trendChartInstance) {
      trendChartInstance.destroy();
    }

    const isRankMode = activeTrendMetric === 'rank';
    const mainDatasetLabel = isRankMode ? 'Başarı Sıralaması' : 'Taban Puan (En Küçük Puan)';
    const mainData = isRankMode ? ranks : scores;
    const mainColor = isRankMode ? '#38bdf8' : '#6366f1';
    const mainBg = isRankMode ? 'rgba(56, 189, 248, 0.15)' : 'rgba(99, 102, 241, 0.15)';

    const ctx = canvas.getContext('2d');
    trendChartInstance = new Chart(ctx, {
      type: 'line',
      data: {
        labels: ['2022', '2023', '2024', '2025', '2026'],
        datasets: [
          {
            label: mainDatasetLabel,
            data: mainData,
            borderColor: mainColor,
            backgroundColor: mainBg,
            borderWidth: 3,
            pointBackgroundColor: mainColor,
            pointRadius: 6,
            pointHoverRadius: 8,
            tension: 0.3,
            fill: true,
            yAxisID: 'y'
          },
          {
            label: 'Kontenjan',
            data: quotas,
            borderColor: '#34d399',
            backgroundColor: 'transparent',
            borderWidth: 2,
            borderDash: [5, 5],
            pointBackgroundColor: '#34d399',
            pointRadius: 4,
            tension: 0,
            yAxisID: 'y1'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: {
            labels: { color: '#94a3b8', font: { family: 'Outfit', size: 12 } }
          },
          tooltip: {
            callbacks: {
              label: function(ctx) {
                if (ctx.raw === null) return `${ctx.dataset.label}: Veri Yok`;
                if (isRankMode && ctx.datasetIndex === 0) {
                  return `${ctx.dataset.label}: ${parseInt(ctx.raw, 10).toLocaleString('tr-TR')}. Sıra`;
                }
                return `${ctx.dataset.label}: ${ctx.raw}`;
              }
            }
          }
        },
        scales: {
          x: {
            grid: { color: 'rgba(255, 255, 255, 0.05)' },
            ticks: { color: '#94a3b8' }
          },
          y: {
            type: 'linear',
            display: true,
            position: 'left',
            reverse: isRankMode,
            grid: { color: 'rgba(255, 255, 255, 0.05)' },
            ticks: {
              color: mainColor,
              callback: function(value) {
                return isRankMode ? value.toLocaleString('tr-TR') + '.' : value;
              }
            },
            title: { display: true, text: mainDatasetLabel, color: mainColor }
          },
          y1: {
            type: 'linear',
            display: true,
            position: 'right',
            grid: { drawOnChartArea: false },
            ticks: { color: '#34d399' },
            title: { display: true, text: 'Kontenjan', color: '#34d399' }
          }
        }
      }
    });
  }

  modal.classList.add('active');
}

const BOLOGNA_DIRECT_MAP = {
  'HACETTEPE': 'https://bologna.hacettepe.edu.tr/',
  'İSTANBUL TEKNİK': 'https://www.sis.itu.edu.tr/TR/ogrenci/lisans-ders-planlari/planlar.php',
  'ORTA DOĞU TEKNİK': 'https://oet.metu.edu.tr/',
  'İSTANBUL ÜNİVERSİTESİ': 'https://ebs.istanbul.edu.tr/',
  'MARMARA': 'https://llp.marmara.edu.tr/',
  'YILDIZ TEKNİK': 'https://bologna.yildiz.edu.tr/',
  'EGE': 'https://ebs.ege.edu.tr/',
  'GAZİ ÜNİVERSİTESİ': 'https://ebs.gazi.edu.tr/',
  'BOĞAZİÇİ': 'https://boun.edu.tr/',
  'ANADOLU': 'https://www.anadolu.edu.tr/acikogretim/programlar',
  'KATİP ÇELEBİ': 'https://ebs.ikcu.edu.tr/',
  'AKDENİZ': 'https://bologna.akdeniz.edu.tr/'
};

const UNIV_DOMAIN_MAP = {
  'MEDİPOL': 'medipol.edu.tr',
  'HACETTEPE': 'hacettepe.edu.tr',
  'İSTANBUL TEKNİK': 'itu.edu.tr',
  'ORTA DOĞU TEKNİK': 'metu.edu.tr',
  'BOĞAZİÇİ': 'boun.edu.tr',
  'MARMARA': 'marmara.edu.tr',
  'YILDIZ TEKNİK': 'yildiz.edu.tr',
  'EGE': 'ege.edu.tr',
  'DOKUZ EYLÜL': 'deu.edu.tr',
  'GAZİ ÜNİVERSİTESİ': 'gazi.edu.tr',
  'ANKARA ÜNİVERSİTESİ': 'ankara.edu.tr',
  'ANKARA HACI BAYRAM': 'hacibayram.edu.tr',
  'ANKARA YILDIRIM BEYAZIT': 'aybu.edu.tr',
  'GAZİOSMANPAŞA': 'gop.edu.tr',
  'TOKAT GAZİOSMANPAŞA': 'gop.edu.tr',
  'ANADOLU ÜNİVERSİTESİ': 'anadolu.edu.tr',
  'ESKİŞEHİR OSMANGAZİ': 'ogu.edu.tr',
  'ESKİŞEHİR TEKNİK': 'eskisehir.edu.tr',
  'ATATÜRK ÜNİVERSİTESİ': 'atauni.edu.tr',
  'ÇUKUROVA': 'cu.edu.tr',
  'AKDENİZ': 'akdeniz.edu.tr',
  'DİCLE': 'dicle.edu.tr',
  'FIRAT': 'firat.edu.tr',
  'SELÇUK': 'selcuk.edu.tr',
  'NECMETTİN ERBAKAN': 'erbakan.edu.tr',
  'PAMUKKALE': 'pau.edu.tr',
  'BURSA ULUDAĞ': 'uludag.edu.tr',
  'KOCAELİ': 'kocaeli.edu.tr',
  'SAKARYA': 'sakarya.edu.tr',
  'ONDOKUZ MAYIS': 'omu.edu.tr',
  'KARADENİZ TEKNİK': 'ktu.edu.tr',
  'İNÖNÜ': 'inonu.edu.tr',
  'SABANCI': 'sabanciuniv.edu',
  'BİLKENT': 'bilkent.edu.tr',
  'KOÇ ÜNİVERSİTESİ': 'ku.edu.tr',
  'BAHÇEŞEHİR': 'bahcesehir.edu.tr',
  'ÖZYEĞİN': 'ozyegin.edu.tr',
  'YEDİTEPE': 'yeditepe.edu.tr'
};

function openCurriculumSearch(univ, prog) {
  const cleanUniv = String(univ || '').replace(/\s*\([^)]*\)/g, '').trim();
  const cleanProg = String(prog || '').replace(/\s*\([^)]*\)/g, '').trim();
  
  // Natural language question query designed to trigger Google AI Overview box
  const query = `${cleanUniv} ${cleanProg} lisans önlisans tüm dönem ders müfredatı ve ders planı nedir`;
  const url = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}

// ============================================================
// CORE FILTER & RENDER ENGINE
// ============================================================
function getFilteredData() {
  const dataset = dataStore[currentTab] || [];
  const query = turkishNormalize(searchInput.value);
  const univType = filterUnivType.value;
  const puanType = filterPuanType.value;
  const egitimType = filterEgitimType.value;
  const minRank = filterMinRank && filterMinRank.value ? parseInt(filterMinRank.value, 10) : null;
  const maxRank = filterMaxRank && filterMaxRank.value ? parseInt(filterMaxRank.value, 10) : null;
  const ekStatus = filterEkStatus ? filterEkStatus.value : 'has_ek_sonuc';
  const sortBy = sortBySelect ? sortBySelect.value : 'ek_puan_desc';

  let filtered = dataset.filter(item => {
    if (ekStatus === 'has_ek_sonuc' && !item.has_ek_sonuc) return false;
    if (ekStatus === 'ek_bos' && (!item.has_ek_sonuc || (item.ek_bos_genel || 0) <= 0)) return false;
    if (ekStatus === 'ek_yerlesen' && (!item.has_ek_sonuc || (item.ek_yer_genel || 0) <= 0)) return false;
    if (ekStatus === 'ek_puan_var' && (!item.has_ek_sonuc || item.ek_min_puan === null || item.ek_min_puan === undefined)) return false;
    if (ekStatus === 'ek_tam_dolu' && (!item.has_ek_sonuc || (item.ek_kont_genel || 0) <= 0 || (item.ek_bos_genel || 0) > 0)) return false;

    if (query) {
      const targetStr = turkishNormalize(item.univ + ' ' + item.prog + ' ' + item.fac + ' ' + item.code);
      if (!targetStr.includes(query)) return false;
    }
    if (selectedCities.length > 0 && !selectedCities.includes(item.city)) return false;
    if (univType && item.univ_type !== univType) return false;
    if (puanType && item.score_type !== puanType) return false;
    if (egitimType && item.tip !== egitimType) return false;

    if (minRank !== null) {
      const r = parseInt(item.rank, 10);
      if (isNaN(r) || r < minRank) return false;
    }

    if (maxRank !== null) {
      const r = parseInt(item.rank, 10);
      if (isNaN(r) || r > maxRank) return false;
    }
    return true;
  });

  filtered.sort((a, b) => {
    if (sortBy === 'ek_puan_desc') return (b.ek_min_puan || 0) - (a.ek_min_puan || 0);
    if (sortBy === 'ek_puan_asc') return (a.ek_min_puan || 9999) - (b.ek_min_puan || 9999);
    if (sortBy === 'ek_bos_desc') return (b.ek_bos_genel || 0) - (a.ek_bos_genel || 0);
    if (sortBy === 'ek_yer_desc') return (b.ek_yer_genel || 0) - (a.ek_yer_genel || 0);
    if (sortBy === 'ek_kont_desc') return (b.ek_kont_genel || 0) - (a.ek_kont_genel || 0);
    if (sortBy === 'quota_total_desc') return ((b.quota_total || b.quota_genel) || 0) - ((a.quota_total || a.quota_genel) || 0);
    if (sortBy === 'rank_asc') return (parseInt(a.rank, 10) || 9999999) - (parseInt(b.rank, 10) || 9999999);
    if (sortBy === 'rank_desc') return (parseInt(b.rank, 10) || 0) - (parseInt(a.rank, 10) || 0);
    if (sortBy === 'score_desc') return (parseFloat(b.score) || 0) - (parseFloat(a.score) || 0);
    if (sortBy === 'score_asc') return (parseFloat(a.score) || 9999) - (parseFloat(b.score) || 9999);
    if (sortBy === 'univ_asc') return a.univ.localeCompare(b.univ, 'tr');
    if (sortBy === 'prog_asc') return a.prog.localeCompare(b.prog, 'tr');
    return 0;
  });

  return filtered;
}

function buildCondBadges(codesStr, progName) {
  if (!codesStr || !codesStr.trim()) return '<span style="color:var(--text-muted); font-size:0.8rem;">—</span>';
  const codes = codesStr.split(/[\s,]+/).map(c => c.trim()).filter(c => c && /^\d+$/.test(c));
  if (codes.length === 0) return '<span style="color:var(--text-muted); font-size:0.8rem;">—</span>';
  const safeProgName = progName.replace(/'/g, "\\'");
  const safeCodesStr = codesStr.replace(/'/g, "\\'");
  return codes.map(code =>
    `<span class="cond-badge" onclick="showCondModal('${safeCodesStr}', '${safeProgName}')" title="${getCondDescription(code).substring(0, 80)}...">${code}</span>`
  ).join('');
}

function initAnalyticsPanel() {
  if (!window.TercihAnalytics) return;
  const h = window.TercihAnalytics.helpers;
  const getQuota = (r) => Number(
    r.quota_total || ((r.quota_genel || 0) + (r.quota_kadin34 || 0) + (r.quota_okul1 || 0) + (r.quota_sehit_gazi || 0))
  ) || 0;

  window.TercihAnalytics.init({
    examKey: 'yks',
    title: '2026 YKS Canlı Puan, Sıralama & Kontenjan Analizi',
    subtitle: 'Aktif filtrelere göre gerçek zamanlı güncellenir.',
    buttonAnchor: '#filteredCount',
    panelAnchor: '.table-wrap',
    getRows: () => getFilteredData(),
    kpis: (rows) => {
      let ekMin = Infinity, ekMinRow = null, ekSum = 0, ekCount = 0;
      let ilkMin = Infinity, ilkMinRow = null, ilkSum = 0, ilkCount = 0;
      let bestRank = Infinity, bestRankRow = null;
      let totalQuota = 0, totalEkQuota = 0;

      for (let i = 0; i < rows.length; i++) {
        const r = rows[i];
        totalQuota += getQuota(r);
        totalEkQuota += Number(r.ek_kont_total || r.ek_kont_genel || 0) || 0;

        const ekVal = h.parseScore(r.ek_min_puan);
        if (ekVal !== null && ekVal > 0) {
          ekSum += ekVal;
          ekCount++;
          if (ekVal < ekMin) { ekMin = ekVal; ekMinRow = r; }
        }

        const ilkVal = h.parseScore(r.score);
        if (ilkVal !== null && ilkVal > 0) {
          ilkSum += ilkVal;
          ilkCount++;
          if (ilkVal < ilkMin) { ilkMin = ilkVal; ilkMinRow = r; }
        }

        const rk = parseInt(r.rank, 10);
        if (Number.isFinite(rk) && rk > 0 && rk < bestRank) {
          bestRank = rk;
          bestRankRow = r;
        }
      }

      const useEk = ekCount > 0;
      const minVal = useEk ? ekMin : ilkMin;
      const minRow = useEk ? ekMinRow : ilkMinRow;
      const avgVal = useEk ? (ekSum / ekCount) : (ilkCount > 0 ? ilkSum / ilkCount : null);
      const scoreCount = useEk ? ekCount : ilkCount;
      const scoreSource = useEk ? '2026 Ek Taban' : '2026 İlk Taban';

      return [
        {
          label: 'En Düşük Taban',
          value: minRow ? h.fmtScore(minVal, 2) : '—',
          sub: minRow ? `${scoreSource}: ${h.shortLabel(minRow.univ + ' – ' + minRow.prog, 40)}` : 'Puan verisi yok',
          color: '#34d399'
        },
        {
          label: 'Ortalama Taban',
          value: avgVal !== null ? h.fmtScore(avgVal, 2) : '—',
          sub: scoreCount > 0 ? `${h.fmtNum(scoreCount)} program (${scoreSource})` : 'Puan verisi yok',
          color: '#818cf8'
        },
        {
          label: 'En İyi Başarı Sırası',
          value: bestRankRow ? h.fmtNum(bestRank) : '—',
          sub: bestRankRow ? `İlk Yerl.: ${h.shortLabel(bestRankRow.univ + ' – ' + bestRankRow.prog, 40)}` : 'Sıralama verisi yok',
          color: '#38bdf8'
        },
        {
          label: 'Toplam Kontenjan',
          value: h.fmtNum(totalQuota),
          sub: `${h.fmtNum(rows.length)} program • Ek: ${h.fmtNum(totalEkQuota)}`,
          color: '#f59e0b'
        }
      ];
    },
    charts: [
      {
        title: 'En Çok Kontenjan Veren 10 Üniversite',
        getData: (rows) => {
          const items = h.topN(rows, r => r.univ, getQuota, 10);
          return {
            labels: items.map(([k]) => h.shortLabel(k, 28)),
            fullLabels: items.map(([k]) => k),
            datasets: [{
              label: 'Kontenjan',
              data: items.map(([, v]) => v),
              backgroundColor: 'rgba(99, 102, 241, 0.82)',
              borderRadius: 4
            }],
            formatValue: (v) => `${h.fmtNum(v)} kontenjan`
          };
        }
      },
      {
        title: 'En Çok Kontenjan Veren 10 İl',
        getData: (rows) => {
          const items = h.topN(rows, r => r.city, getQuota, 10);
          return {
            labels: items.map(([k]) => h.shortLabel(k, 24)),
            fullLabels: items.map(([k]) => k),
            datasets: [{
              label: 'Kontenjan',
              data: items.map(([, v]) => v),
              backgroundColor: 'rgba(16, 185, 129, 0.82)',
              borderRadius: 4
            }],
            formatValue: (v) => `${h.fmtNum(v)} kontenjan`
          };
        }
      },
      {
        title: 'En Çok Kontenjanlı 10 Bölüm',
        getData: (rows) => {
          const items = h.topN(rows, r => r.prog, getQuota, 10);
          return {
            labels: items.map(([k]) => h.shortLabel(k, 28)),
            fullLabels: items.map(([k]) => k),
            datasets: [{
              label: 'Kontenjan',
              data: items.map(([, v]) => v),
              backgroundColor: 'rgba(56, 189, 248, 0.82)',
              borderRadius: 4
            }],
            formatValue: (v) => `${h.fmtNum(v)} kontenjan`
          };
        }
      },
      {
        title: 'Puan Türü Dağılımı (SAY / EA / SÖZ / DİL / TYT)',
        type: 'doughnut',
        getData: (rows) => {
          const order = ['SAY', 'EA', 'SÖZ', 'DİL', 'TYT'];
          const colorMap = {
            SAY: '#6366f1',
            EA: '#10b981',
            'SÖZ': '#f59e0b',
            'DİL': '#ec4899',
            TYT: '#38bdf8'
          };
          const counts = new Map();
          for (let i = 0; i < rows.length; i++) {
            const st = rows[i].score_type || 'Diğer';
            counts.set(st, (counts.get(st) || 0) + 1);
          }
          const keys = [
            ...order.filter(k => counts.has(k)),
            ...[...counts.keys()].filter(k => !order.includes(k))
          ];
          return {
            labels: keys,
            fullLabels: keys,
            datasets: [{
              label: 'Program Sayısı',
              data: keys.map(k => counts.get(k)),
              backgroundColor: keys.map(k => colorMap[k] || '#94a3b8'),
              borderWidth: 0
            }],
            formatValue: (v) => `${h.fmtNum(v)} program`
          };
        }
      }
    ]
  });
}

function render() {
  const filtered = getFilteredData();
  filteredCountEl.textContent = filtered.length.toLocaleString('tr-TR');
  if (window.TercihAnalytics) window.TercihAnalytics.update(filtered);

  const totalPages = Math.ceil(filtered.length / itemsPerPage) || 1;
  if (currentPage > totalPages) currentPage = totalPages;

  pageInfoEl.textContent = `Sayfa ${currentPage} / ${totalPages}`;
  prevPageBtn.disabled = currentPage === 1;
  nextPageBtn.disabled = currentPage === totalPages;

  const startIdx = (currentPage - 1) * itemsPerPage;
  const pageItems = filtered.slice(startIdx, startIdx + itemsPerPage);

  tableBody.innerHTML = '';

  if (pageItems.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="15" style="text-align:center; padding:40px; color:var(--text-muted);">Aramanıza uygun üniversite programı bulunamadı.</td></tr>`;
    return;
  }

  pageItems.forEach(item => {
    const isFav = favorites.some(f => f.code === item.code);
    const tr = document.createElement('tr');

    const badgeUnivClass = item.univ_type.includes('Vakıf') ? 'badge-vakif' : (item.univ_type.includes('KKTC') ? 'badge-kktc' : 'badge-devlet');
    const badgeEgitimClass = item.tip === 'Uzaktan' ? 'badge-uzaktan' : (item.tip === 'AÖF' ? 'badge-aof' : 'badge-orgun');

    const rankDisplay = item.rank && item.rank !== '...' ? parseInt(item.rank, 10).toLocaleString('tr-TR') : (item.rank || '-');
    
    // (Tercih Listesinde / Kılavuzunda Belirtilen Toplam Kontenjan)
    const totalQuota = item.quota_total || ((item.quota_genel || 0) + (item.quota_kadin34 || 0) + (item.quota_okul1 || 0) + (item.quota_sehit_gazi || 0));
    let totalKontDisplay = `<div style="font-weight:700; color:var(--text-primary); font-size:0.9rem;" title="Genel: ${item.quota_genel || 0}, Okul 1.: ${item.quota_okul1 || 0}, 34Y Kadın: ${item.quota_kadin34 || 0}, Şehit/Gazi: ${item.quota_sehit_gazi || 0}">${totalQuota}</div>`;
    if ((item.quota_okul1 || 0) > 0 || (item.quota_kadin34 || 0) > 0 || (item.quota_sehit_gazi || 0) > 0) {
      const subParts = [];
      if (item.quota_okul1 > 0) subParts.push(`OB:${item.quota_okul1}`);
      if (item.quota_kadin34 > 0) subParts.push(`34Y:${item.quota_kadin34}`);
      if (item.quota_sehit_gazi > 0) subParts.push(`ŞG:${item.quota_sehit_gazi}`);
      totalKontDisplay += `<div style="font-size:0.65rem; color:var(--text-muted);" title="Özel Kontenjan Dağılımı">${subParts.join(' ')}</div>`;
    }

    // İlk Yerleştirme Yerleşen Aday Sayısı
    const firstYer = item.quota_placed !== undefined && item.quota_placed !== null ? item.quota_placed : '-';
    const firstYerDisplay = `<div style="font-weight:600; color:var(--text-secondary); font-size:0.9rem;">${firstYer}</div>`;

    // Official 2026 Ek Yerleştirme numbers
    const hasEk = item.has_ek_sonuc;
    const ekGenel = item.ek_kont_genel || 0;
    const ekYer = item.ek_yer_genel || 0;
    const ekBos = item.ek_bos_genel !== undefined ? item.ek_bos_genel : Math.max(0, ekGenel - ekYer);
    const ekSG_kont = item.ek_kont_sehit_gazi || 0;
    const ekSG_yer = item.ek_yer_sehit_gazi || 0;
    const ek34Y_kont = item.ek_kont_kadin34 || 0;
    const ek34Y_yer = item.ek_yer_kadin34 || 0;

    // Ek Kontenjan Cell
    let ekKontDisplay = '';
    if (hasEk) {
      ekKontDisplay = `<div style="font-weight:700; color:var(--text-primary); font-size:0.9rem;">${ekGenel}</div>`;
      if (ek34Y_kont > 0) {
        ekKontDisplay += `<div style="font-size:0.68rem; color:#c084fc;" title="34 Yaş Üstü Kadın Ek Kontenjanı">34Y: ${ek34Y_kont}</div>`;
      }
      if (ekSG_kont > 0) {
        ekKontDisplay += `<div style="font-size:0.68rem; color:#facc15;" title="Şehit/Gazi Yakını Ek Kontenjanı">ŞG: ${ekSG_kont}</div>`;
      }
    } else {
      ekKontDisplay = `<span style="color:var(--text-muted); font-size:0.8rem;">—</span>`;
    }

    // Yerleşen Cell
    let yerlesenDisplay = '';
    if (hasEk) {
      yerlesenDisplay = `<div style="font-weight:700; color:#38bdf8; font-size:0.9rem;">${ekYer}</div>`;
      if (ek34Y_yer > 0) {
        yerlesenDisplay += `<div style="font-size:0.68rem; color:#c084fc;" title="34 Yaş Üstü Kadın Ek Yerleşen">34Y: ${ek34Y_yer}</div>`;
      }
      if (ekSG_yer > 0) {
        yerlesenDisplay += `<div style="font-size:0.68rem; color:#facc15;" title="Şehit/Gazi Yakını Ek Yerleşen">ŞG: ${ekSG_yer}</div>`;
      }
    } else {
      yerlesenDisplay = `<span style="color:var(--text-muted); font-size:0.8rem;">—</span>`;
    }

    // Kalan Boş Kontenjan Cell
    let emptyBadge = '';
    if (!hasEk) {
      emptyBadge = `<span class="badge" style="background:rgba(255,255,255,0.05); color:var(--text-muted); font-size:0.7rem;">Ek Kont. Yok</span>`;
    } else if (ekBos === 0) {
      emptyBadge = `<span class="badge badge-devlet" style="font-size:0.75rem; font-weight:700;">Doldu</span>`;
    } else {
      emptyBadge = `<span class="badge" style="background:rgba(239, 68, 68, 0.2); color:#f87171; font-weight:800; font-size:0.82rem;" title="Genel Kalan Boş: ${ekBos}">${ekBos} Boş</span>`;
      if (item.ek_bos_kadin34 > 0) {
        emptyBadge += `<div style="margin-top:2px;"><span class="badge" style="background:rgba(168, 85, 247, 0.18); color:#c084fc; font-size:0.68rem;" title="34 Yaş Kadın Kalan Boş: ${item.ek_bos_kadin34}">34Y: ${item.ek_bos_kadin34}</span></div>`;
      }
      if (item.ek_bos_sehit_gazi > 0) {
        emptyBadge += `<div style="margin-top:2px;"><span class="badge" style="background:rgba(234, 179, 8, 0.18); color:#facc15; font-size:0.68rem;" title="Şehit/Gazi Kalan Boş: ${item.ek_bos_sehit_gazi}">ŞG: ${item.ek_bos_sehit_gazi}</span></div>`;
      }
    }

    // Ek Taban Puan Display
    let ekScoreDisplay = '';
    if (item.ek_min_puan_str) {
      ekScoreDisplay = `<div style="font-weight:800; color:#34d399; font-size:0.92rem;">${item.ek_min_puan_str}</div>`;
      if (item.ek_max_puan_str && item.ek_max_puan_str !== item.ek_min_puan_str) {
        ekScoreDisplay += `<div style="font-size:0.68rem; color:var(--text-muted);" title="Tavan Puan">Tav: ${item.ek_max_puan_str}</div>`;
      }
    } else if (hasEk && ekYer === 0 && ekGenel > 0) {
      ekScoreDisplay = `<span class="badge" style="background:rgba(239,68,68,0.12); color:#f87171; font-size:0.72rem; padding:2px 6px;" title="Kontenjana hiç aday yerleşmemiştir.">Yerleşen Yok</span>`;
    } else if (hasEk && ekYer < ekGenel) {
      ekScoreDisplay = `<span class="badge" style="background:rgba(245,158,11,0.15); color:#fbbf24; font-size:0.72rem; padding:2px 6px;" title="Kontenjan dolmadığı için taban puan oluşmamıştır.">Dolmadı</span>`;
    } else {
      ekScoreDisplay = `<div style="color:var(--text-muted); font-size:0.85rem;">—</div>`;
    }

    // İlk Yerleştirme Taban Puan Display
    let firstScoreDisplay = '';
    if (item.score && item.score !== '----' && item.score !== '') {
      const sVal = typeof item.score === 'number' ? item.score.toFixed(5) : item.score;
      firstScoreDisplay = `<div style="font-weight:600; color:var(--text-secondary); font-size:0.88rem;">${sVal}</div>`;
    } else {
      firstScoreDisplay = `<div style="color:var(--text-muted); font-size:0.85rem;">—</div>`;
    }

    const condCodes = [item.spec_cond, item.ek_spec_cond].filter(Boolean).join(', ');
    const condBadges = buildCondBadges(condCodes, item.prog);

    tr.innerHTML = `
      <td>
        <button class="fav-btn ${isFav ? 'active' : ''}" onclick="toggleFav('${item.code}')" title="Tercih Listenize Ekleyin">
          ${isFav ? '★' : '☆'}
        </button>
      </td>
      <td class="code-cell">${item.code}</td>
      <td class="cell-city"><strong>${item.city}</strong></td>
      <td class="cell-univ">
        <div style="font-weight:700; color:var(--text-primary); font-size:0.85rem; line-height:1.3;">${item.univ}</div>
        <div style="font-size:0.78rem; color:var(--text-secondary); margin-top:2px;">${item.fac}</div>
        <span class="badge ${badgeUnivClass}" style="margin-top:3px; font-size:0.7rem; padding:1px 6px;">${item.univ_type}</span>
      </td>
      <td class="cell-prog">
        <div style="font-weight:700; color:var(--text-primary); font-size:0.85rem; line-height:1.3;">${item.prog}</div>
        <div style="display:flex; gap:4px; align-items:center; flex-wrap:wrap; margin-top:3px;">
          <span class="badge ${badgeEgitimClass}" style="font-size:0.7rem; padding:1px 6px;">${item.tip}</span>
          <button class="btn-trend" onclick="showTrendChartModal('${item.code}')" title="2022-2026 YKS 5 Yıllık Değişim Grafiği">📈 Grafik</button>
          <button class="btn-trend" style="background:rgba(52,211,153,0.12); color:#34d399; border-color:rgba(52,211,153,0.3);" onclick="openCurriculumSearch('${(item.univ||'').replace(/'/g, "\\'")}', '${(item.prog||'').replace(/'/g, "\\'")}')" title="Google AI (Gemini) ile Ders Müfredatı Özet Bilgisi">📚 Dersler</button>
        </div>
      </td>
      <td><span class="badge" style="background:rgba(255,255,255,0.08); font-size:0.75rem;">${item.score_type}</span></td>
      <td style="text-align:center;">${totalKontDisplay}</td>
      <td style="text-align:center;">${firstYerDisplay}</td>
      <td style="text-align:center;">${ekKontDisplay}</td>
      <td style="text-align:center;">${yerlesenDisplay}</td>
      <td style="text-align:center;">${emptyBadge}</td>
      <td style="text-align:right;">${ekScoreDisplay}</td>
      <td style="text-align:right; font-weight:700; color:var(--accent-primary);">${rankDisplay}</td>
      <td style="text-align:right;">${firstScoreDisplay}</td>
      <td style="white-space:nowrap;">${condBadges}</td>
    `;
    tableBody.appendChild(tr);
  });
}

// ============================================================
// FAVORITES MANAGEMENT
// ============================================================
function toggleFav(code) {
  const dataset = [...dataStore.lisans, ...dataStore.onlisans];
  const item = dataset.find(x => x.code === code);
  if (!item) return;

  const index = favorites.findIndex(f => f.code === code);
  if (index >= 0) favorites.splice(index, 1);
  else favorites.push(item);

  localStorage.setItem('yks_tercih_favs', JSON.stringify(favorites));
  updateFavBadge();
  render();
  if (document.getElementById('listModal').classList.contains('active')) renderFavModal();
}

function updateFavBadge() {
  favCountBadge.textContent = favorites.length;
}

function openFavModal() {
  renderFavModal();
  document.getElementById('listModal').classList.add('active');
}

function closeFavModal() {
  document.getElementById('listModal').classList.remove('active');
}

function renderFavModal() {
  const favBody = document.getElementById('favTableBody');
  favBody.innerHTML = '';

  if (favorites.length === 0) {
    favBody.innerHTML = `<tr><td colspan="12" style="text-align:center; padding:30px; color:var(--text-muted);">Henüz tercih listenize program eklemediniz. Yıldız butonuna basarak ekleyebilirsiniz.</td></tr>`;
    return;
  }

  favorites.forEach((item, idx) => {
    const rankDisplay = item.rank && item.rank !== '...' ? parseInt(item.rank, 10).toLocaleString('tr-TR') : (item.rank || '-');
    const totalQuota = item.quota_total || ((item.quota_genel || 0) + (item.quota_kadin34 || 0) + (item.quota_okul1 || 0) + (item.quota_sehit_gazi || 0));
    const firstYer = item.quota_placed !== undefined && item.quota_placed !== null ? item.quota_placed : '-';
    const ekKont = item.has_ek_sonuc ? (item.ek_kont_genel || 0) : '-';
    const ekBos = item.has_ek_sonuc ? (item.ek_bos_genel !== undefined ? item.ek_bos_genel : Math.max(0, (item.ek_kont_genel || 0) - (item.ek_yer_genel || 0))) : '-';
    const ekScore = item.ek_min_puan_str || (item.has_ek_sonuc ? (item.ek_yer_genel === 0 ? 'Yerl. Yok' : 'Dolmadı') : '-');

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td style="font-weight:700; color:var(--accent-primary);">${idx + 1}</td>
      <td class="code-cell">${item.code}</td>
      <td>${item.univ}</td>
      <td><strong>${item.prog}</strong></td>
      <td>${item.city}</td>
      <td style="text-align:center; font-weight:700;">${totalQuota}</td>
      <td style="text-align:center;">${firstYer}</td>
      <td style="text-align:center;">${ekKont}</td>
      <td style="text-align:center; color:${ekBos === 0 ? 'var(--text-muted)' : '#f87171'}; font-weight:700;">${ekBos}</td>
      <td style="text-align:right; font-weight:700; color:#34d399;">${ekScore}</td>
      <td style="text-align:right;">${rankDisplay}</td>
      <td><button class="btn" style="color:#f87171; padding:4px 8px;" onclick="toggleFav('${item.code}')">✕</button></td>
    `;
    favBody.appendChild(tr);
  });
}

function clearFavs() {
  if (confirm('Tercih listenizdeki tüm programlar silinecek. Emin misiniz?')) {
    favorites = [];
    localStorage.removeItem('yks_tercih_favs');
    updateFavBadge();
    renderFavModal();
    render();
  }
}

// ============================================================
// EXCEL (.xlsx) EXPORT — SheetJS
// ============================================================
function exportFavsXLSX() {
  if (favorites.length === 0) return alert('Listeniz boş!');

  try {
    const data = favorites.map((item, idx) => {
      const ekScore = item.ek_min_puan !== null && item.ek_min_puan !== undefined
        ? item.ek_min_puan
        : (item.has_ek_sonuc ? (item.ek_yer_genel === 0 ? 'Yerleşen Yok' : 'Dolmadı') : 'Ek Kont. Yok');

      return {
        'Sıra': idx + 1,
        'ÖSYM Kodu': item.code,
        'İl': item.city,
        'Üniversite': item.univ,
        'Üniversite Türü': item.univ_type,
        'Fakülte / MYO': item.fac,
        'Eğitim Tipi': item.tip,
        'Program': item.prog,
        'Puan Türü': item.score_type,
        'Tercih Kılavuzu Toplam Kontenjan': item.quota_total || ((item.quota_genel || 0) + (item.quota_kadin34 || 0) + (item.quota_okul1 || 0) + (item.quota_sehit_gazi || 0)),
        'İlk Yerleşen': item.quota_placed !== undefined && item.quota_placed !== null ? item.quota_placed : '',
        '2026 Ek Kontenjan': item.ek_kont_genel || 0,
        '2026 Ek Yerleşen': item.ek_yer_genel || 0,
        '2026 Kalan Boş': item.ek_bos_genel !== undefined ? item.ek_bos_genel : Math.max(0, (item.ek_kont_genel || 0) - (item.ek_yer_genel || 0)),
        '2026 Ek Yerleştirme Taban Puanı': ekScore,
        '2026 Ek Yerleştirme Tavan Puanı': item.ek_max_puan || '',
        '2026 İlk Taban Puanı': item.score && item.score !== '----' ? item.score : '',
        '2026 İlk Başarı Sırası': item.rank && item.rank !== '...' ? parseInt(item.rank, 10) : (item.rank || ''),
        'Özel Koşul ve Açıklamalar': [item.spec_cond, item.ek_spec_cond].filter(Boolean).join(', ')
      };
    });

    const worksheet = XLSX.utils.json_to_sheet(data);

    worksheet['!cols'] = [
      { wch: 6 }, { wch: 12 }, { wch: 14 }, { wch: 36 }, { wch: 18 },
      { wch: 28 }, { wch: 14 }, { wch: 36 }, { wch: 10 }, { wch: 20 },
      { wch: 12 }, { wch: 16 }, { wch: 16 }, { wch: 16 }, { wch: 22 },
      { wch: 22 }, { wch: 18 }, { wch: 18 }, { wch: 24 }
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Ek Yerleştirme Listesi');
    const fileName = `YKS_2026_Ek_Yerlestirme_Listem_${new Date().toISOString().slice(0,10)}.xlsx`;
    XLSX.writeFile(workbook, fileName);
  } catch (err) {
    console.error('Excel export error:', err);
    alert('Excel dosyası oluşturulurken bir hata oluştu.');
  }
}

// ============================================================
// PDF EXPORT — jsPDF + autoTable (En Güvenilir Yöntem)
// ============================================================
function exportFavsPDF() {
  if (favorites.length === 0) return alert('Listeniz boş!');

  try {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });

    // ---- Başlık ----
    doc.setFillColor(79, 70, 229);
    doc.rect(0, 0, 297, 20, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('2026 YKS EK YERLESTIRME LISTEM', 14, 13);

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text(`tercihrobutu.github.io  |  ${new Date().toLocaleDateString('tr-TR')}  |  Toplam: ${favorites.length} Program`, 150, 13);

    // Türkçe karakterleri ASCII'ye dönüştür (jsPDF built-in font için)
    const toAscii = s => String(s || '')
      .replace(/Ğ/g,'G').replace(/ğ/g,'g')
      .replace(/Ü/g,'U').replace(/ü/g,'u')
      .replace(/Ş/g,'S').replace(/ş/g,'s')
      .replace(/İ/g,'I').replace(/ı/g,'i')
      .replace(/Ö/g,'O').replace(/ö/g,'o')
      .replace(/Ç/g,'C').replace(/ç/g,'c');

    // ---- Tablo Verisi ----
    const tableData = favorites.map((item, idx) => {
      const totalQuota = String(item.quota_total || ((item.quota_genel || 0) + (item.quota_kadin34 || 0) + (item.quota_okul1 || 0) + (item.quota_sehit_gazi || 0)));
      const firstYer = item.quota_placed !== undefined && item.quota_placed !== null ? String(item.quota_placed) : '-';
      const ekScore = item.ek_min_puan_str || (item.has_ek_sonuc ? (item.ek_yer_genel === 0 ? 'Yerl. Yok' : 'Dolmadi') : '-');
      const firstScore = item.score && item.score !== '----' && item.score !== '' ? (typeof item.score === 'number' ? item.score.toFixed(3) : item.score) : '-';
      const firstRank = item.rank && item.rank !== '...' ? parseInt(item.rank, 10).toLocaleString('tr-TR') : (item.rank || '-');
      const ekKont = String(item.ek_kont_genel || 0);
      const ekYer = String(item.ek_yer_genel || 0);
      const ekBos = String(item.ek_bos_genel !== undefined ? item.ek_bos_genel : Math.max(0, (item.ek_kont_genel || 0) - (item.ek_yer_genel || 0)));

      return [
        idx + 1,
        item.code,
        toAscii(item.city),
        toAscii(item.univ),
        toAscii(item.prog),
        item.score_type,
        totalQuota,
        firstYer,
        ekKont,
        ekYer,
        ekBos,
        ekScore,
        firstRank,
        firstScore
      ];
    });

    doc.autoTable({
      startY: 24,
      head: [['#', 'OSYM Kodu', 'Il', 'Universite', 'Program', 'Puan', 'Top. Kont.', 'Ilk Yer.', 'Ek Kont.', 'Ek Yer.', 'Kalan Bos', 'Ek Taban', 'Ilk Sira', 'Ilk Taban']],
      body: tableData,
      theme: 'grid',
      headStyles: {
        fillColor: [99, 102, 241],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 8,
        halign: 'center'
      },
      bodyStyles: {
        fontSize: 7,
        cellPadding: 2
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252]
      },
      columnStyles: {
        0: { cellWidth: 7, halign: 'center', fontStyle: 'bold', textColor: [99, 102, 241] },
        1: { cellWidth: 20, fontStyle: 'bold', textColor: [79, 70, 229] },
        2: { cellWidth: 16 },
        3: { cellWidth: 44 },
        4: { cellWidth: 48 },
        5: { cellWidth: 10, halign: 'center' },
        6: { cellWidth: 14, halign: 'center', fontStyle: 'bold' },
        7: { cellWidth: 12, halign: 'center' },
        8: { cellWidth: 13, halign: 'center' },
        9: { cellWidth: 13, halign: 'center', textColor: [56, 189, 248] },
        10: { cellWidth: 14, halign: 'center', fontStyle: 'bold', textColor: [239, 68, 68] },
        11: { cellWidth: 20, halign: 'right', fontStyle: 'bold', textColor: [52, 211, 153] },
        12: { cellWidth: 18, halign: 'right', fontStyle: 'bold', textColor: [99, 102, 241] },
        13: { cellWidth: 18, halign: 'right' }
      },
      margin: { left: 10, right: 10 },
      didDrawPage: (data) => {
        const pageCount = doc.internal.getNumberOfPages();
        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184);
        doc.text(
          `Sayfa ${data.pageNumber} / ${pageCount}   |   tercihrobutu.github.io`,
          148, 207, { align: 'center' }
        );
      }
    });

    doc.save('YKS_2026_Ek_Yerlestirme_Listem.pdf');
  } catch (err) {
    console.error('PDF export error:', err);
    alert('PDF olusturulurken bir hata olustu: ' + err.message);
  }
}

// ============================================================
// THEME SWITCHER
// ============================================================
function setupTheme() {
  const toggleBtn = document.getElementById('themeToggle');
  toggleBtn.addEventListener('click', () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    document.documentElement.setAttribute('data-theme', isDark ? 'light' : 'dark');
    toggleBtn.textContent = isDark ? '☀️' : '🌙';
  });
}
