# PLAN — 72 Saat: Toplanma Alanı (3D sürüm)

**Güncelleme:** 7 Aralık 2026 (Batuhan'ın 7 Aralık kararları). Önceki sürüm: `old/PLAN.2026-12-06.md`.
Hedefler: **iç hedef 18 Aralık (Cuma)**, kayabilir: **20 Aralık (Pazar)**, **sert sınır 23 Aralık (Çarşamba)**.
**Sınav:** 8 Aralık Salı. O gün iş yok, 7'si ve 9'u hafif başlar.

Teknoloji: HTML/CSS/JS **ES modules** + **Three.js 0.187.0** (importmap, jsDelivr). Derleme/npm yok. Yerel test: `npx.cmd http-server -p 8000 -c-1` (`http://localhost:8000`). Yayın: GitHub Pages. Ayrıntı: `AGENTS.md`, hikâye ve kurallar: `KURGU.md`.

**Süre notu:** Hedef oynanış 10–15 dk; gerçekçi tahmin 5–10 dk. Yeni harita eklemek yerine eşya aramayı biraz zorlaştırmak daha ucuz.

## Her `agy` işinde aynı ritim

1. Proje klasöründe ol (`cd C:\Users\batuhan\Documents\72-saat-toplanma-alani`), `agy --mode=plan`.
2. İngilizce prompt'u yapıştır, **planı bana at**, birlikte kontrol edelim.
3. `accept-edits` (asla `auto`). Planı onayla. agy **git çalıştırmaz**.
4. Yerel sunucuda dene (`npx.cmd http-server -p 8000 -c-1`, `http://localhost:8000`), F12 konsolunda kırmızı hata var mı bak.
5. Çalışıyorsa `git add` / `commit` / `push` (komutları ben veririm). **`C:\Users\batuhan` içinde `git add .` yapma.**

**Kural:** Her faz sonunda **çalışan bir çıktı** olur. Çalışmıyorsa bir sonraki faza geçilmez.

## Faz 0 — Hafif günler (7–8 Aralık)

### 7 Aralık (Pazartesi) — en fazla 30–45 dk
- 2D prototip commit'li ve `v0-2d-prototype` etiketli (**yapıldı**).
- Yeni `AGENTS.md`, `KURGU.md`, `PLAN.md` repoya kopyalanır ve commit'lenir (`PROMPT-3D-STEP1.md` Bölüm 1).
- Yerel sunucu (`npx.cmd http-server -p 8000 -c-1`) ile çalışma doğrulanır.
- Şarj ekonomisini (`KURGU.md` §4) ve puanı (§7) oku; itirazın varsa yaz.
- **Çıktı:** repoda güncel dokümanlar, yerel sunucu (`http://localhost:8000`) hazır.

### 8 Aralık (Salı) — SINAV
- İş yok. İstersen yalnızca başlangıç noktası ve e-Devlet'te görünen toplanma alanının **adını** yaz (ev adresi yazma).

## Faz 1 — 3D temel ve ev (9–12 Aralık)

### 9 Aralık (Çarşamba) — Adım 1: 3D temel + test odası
- Prompt: `PROMPT-3D-STEP1.md`. Modüllere geçiş, importmap, `core/` dosyaları, test odası, Esc duraklatma.
- **Çıktı:** `http://localhost:8000` üzerinde Başla → 3D oda, WASD + fare, Esc/"Devam et", şarj %15 → %14 (bir kez).
- Küçük **GitHub Pages denemesi:** https üzerinde de açılıyor mu (importmap/CDN riski erken yakalanır).

### 10 Aralık (Perşembe) — Adım 2: 2 odalı ev iskeleti
- Yatak Odası + Salon-Mutfak kutu duvarlar, kapı boşluğu, basit çarpışma, oda giriş tetikleri (fener %1, ilk girişte), çıkış kapısı yer tutucusu.
- `houseData.js` → `js/data/houseData.js` (ES modül, `export`, **odalar yeniden dağıtılır**, metinler aynen). İçerik dosyasındaki oda notu.
- **Çıktı:** iki odayı geziyorsun, şarj %15 → %13.
- **Akşam: fotoğraf isteği.** Sokak aşamasından önce rota fotoğraflarını **benden açıkça istenir**. Klasörü hazır tut, gizlilik kuralları `KURGU.md` §9.

### 11 Aralık (Cuma) — Adım 3: Eşyalar ve çanta
- 14 eşya kutusu, nişan + E ile alma, geri bildirim paneli (✓ Doğru / ✕ Yanlış + metin), Çanta x/10, B paneli, 10 doluyken engel. Eski `house.js` mantığı `ui/bag.js`'e taşınır, `house.js` silinir.
- **Çıktı:** evde 14 eşyadan 10'unu seçip çantayı kapatıyorsun, metinler içerik dosyasıyla aynı.
- Fotoğrafları bana gönder (varsa tamamını beklemeden).

### 12 Aralık (Cumartesi) — Adım 4: Telefon + evden çıkış
- T ile telefon: fener bilgisi, SMS, arama (bağlanmaz), şarj kuralları, %0'da kapanma. Harita sekmesi evde kapalı. Çıkış kapısı + onay + "Evden çıkıyorsun…" geçişi, `dispose()`.
- **Bende (aynı gün):** fotoğraf analizi: ne doğrudan modellenebilir, ne basitleştirilir, hangi ek görüntü lazım, önerilen yöntem, 1–2 engel ve alternatif rota önerisi.
- **Çıktı:** evi baştan sona oynuyorsun; telefon kuralları doğru çalışıyor.

## Faz 2 — Mahalle ve kararlar (13–15 Aralık)

> Bu fazın ayrıntısı **fotoğraf analizinden sonra** netleşir. Aşağısı yalnızca iskelet; sokak ve engeller hakkında bilgi uydurulmaz.

### 13 Aralık (Pazar) — Adım 5: Mahalle iskeleti
- Analize göre seçilen yöntemle basit renkli kutu mahalle: yol, binalar, sınır duvarları, başlangıç ve toplanma alanı noktası.
- **Çıktı:** evden çıkıp mahalleye giriliyor, toplanma alanı noktasına yürünebiliyor.

### 14 Aralık (Pazartesi) — Adım 6: Rota, engeller ve mini harita
- 1–2 engel + alternatif rota (fotoğraflara göre), telefon mini haritası (rotayı ve toplanma alanını gösterir, %2).
- **Çıktı:** rota tamamlanabiliyor, engel ve alternatif rota çalışıyor.

### 15 Aralık (Salı) — Adım 7: AFAD karar noktaları
- `decisionData.js` (aynen). Karar 1 (yürümek) ve 3 (hasarlı bina/hatlardan uzak durmak) engellerle birleşir; karar 2 telefondaki arama/SMS ile birleşir.
- **Çıktı:** üç karar çalışıyor, açıklamalar aynen görünüyor.

## Faz 3 — Kavuşma, sonuç, cila (16–18 Aralık)

### 16 Aralık (Çarşamba) — Adım 8: Aileye kavuşma + sonuç ekranı
- Toplanma alanı tetikleyicisi, basit kavuşma sahnesi, puan (`KURGU.md` §7), puana göre sonuç mesajı, Tekrar oyna.
- **Çıktı:** oyun baştan sona oynanıyor (**ilk tam sürüm**).

### 17 Aralık (Perşembe) — Cila ve denge
- Şarj dengesi (harita/arama maliyeti) test edilir, yazım, erişilebilirlik (Tab/Enter, odak), performans (zayıf bilgisayar), kamera/ipucu iyileştirmeleri. Yeni özellik yok.
- **Çıktı:** 10 dakikalık baştan sona temiz oynanış.

### 18 Aralık (Cuma) — İç hedef: README + Pages
- README: ne olduğu, kontroller, **yerel çalıştırma (`npx.cmd http-server -p 8000 -c-1` / `http://localhost:8000`)**, AFAD kaynakları, oyun tasarımı ile AFAD ayrımı, varsa varlık lisansları, fotoğraf kredisi, masaüstü uyarısı, ders bilgisi.
- GitHub Pages canlı linki gizli pencerede dene. Burada "bitti" demek ideal.

## Faz 4 — Tampon (19–23 Aralık)

- **19 Aralık (Cumartesi):** Teslim kontrolü: public repo, canlı link, commit geçmişi, AGENTS.md, content kaynakları, kırık link, konum bilgisi (EXIF) kalmamış mı.
- **20 Aralık (Pazar):** İkinci hedef. 18'de yetişmeyen son adım burada biter. Yeni özellik yok.
- **21–22 Aralık:** Sadece hata düzeltme ve son bakış.
- **23 Aralık (Çarşamba): Teslim.** Repo URL + canlı link. O gün yeni kod yok.

## Geride kalırsan (kesme sırası)

1. Cephe fotoğrafı dokuları → düz renkli binalar.
2. Aileye kavuşma sahnesi → sonuç ekranında tek cümle.
3. Süsler: kamera sarsıntısı, yön oku, ses.
4. Mini harita → basit rota oku/metni.
5. 3D → 2D prototip (etiketten geri getirilir). **Son çare.**

Asla kesilmez: AFAD içerik dosyası ve kaynaklar, tek şarj kaynağı, 14 eşya (10/4), 3 karar noktasının içeriği, atıflar.

## Riskler

| Risk | Önlem |
|------|-------|
| Modüller `file://` ile açılmıyor | `npx.cmd http-server -p 8000 -c-1` (`http://localhost:8000`); README'de yaz; 9 Aralık'ta Pages testi |
| CDN'e erişilemez (okul ağı) | Teslim öncesi gerekirse Three.js'in yerel kopyası (aynı sürüm); yalnızca gerekirse sorarız |
| Fare kilidi (PointerLock) Esc sonrası hemen alınamıyor | "Devam et" düğmesine tıklama kullanıcı hareketidir; ekran açık kalır |
| Fotoğraflar geç gelir | Sokak fazı kayar; tampon günleri kullanılır, kesme listesi 1 ve 4 |
| Rota/engel fotoğraflardan uygulanabilir çıkmaz | Daha basit rota ve tek engel; yeni harita eklenmez |
| 10–15 dk hedefi küçük haritada tutmaz | 5–10 dk kabul; eşya aramayı zorlaştır |
| 3D çok ağır/zor | Her adım küçük, her faz çalışan çıktı; kesme listesi 5 |
| Şarj dengesi sıkıcı/çok zor | 17 Aralık'ta maliyetleri ayarla (yalnız sabitler) |
