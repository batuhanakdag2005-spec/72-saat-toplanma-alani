# KURGU — 72 Saat: Toplanma Alanı (3D sürüm)

**Son güncelleme:** 7 Aralık 2026 (Batuhan'ın 7 Aralık kararları işlendi). Önceki sürüm: `old/KURGU.2026-12-06.md`.
Bu dosya "oyun ne anlatıyor, oyuncu ne yapıyor" sorusunun tek kaynağıdır. Teknik kurallar `AGENTS.md`'de, günlük plan `PLAN.md`'de.

> **Altın kural (değişmedi):** Hazırlık bilgisi **yalnızca AFAD / e-Devlet** kaynaklıdır ve `content/esyalar-ve-kararlar.md` dosyasından birebir gelir. Oyun tasarımı (oda düzeni, şarj kuralları, puan, kontroller) AFAD kaynağı **değildir** ve öyle sunulmaz.

---

## 1. Hikâye ve amaç

İstanbul'da büyük bir deprem oldu, elektrikler kesik. Oyuncu, **Çekmeköy Taşdelen**'de yaşayan bir karakteri oynar. Evde bakış birinci şahıstır ve karakter görünmez. Sokakta kamera karakterin arkasındadır; basit bir figür görünür. V ile sokakta birinci şahısa geçilir. Karakter evdedir. Ailesi ise mahalledeki **toplanma alanındadır**. Telefon **%15** şarjlıdır, iletişim imkânları sınırlıdır.

**Amaç:** Evden gerekli eşyaları toplamak, evden çıkmak, mahalledeki rotayı takip etmek ve ailenin bulunduğu toplanma alanına ulaşmak.

Oyunun asıl amacı sadece hayatta kalmak değil; oyuncuya **afete hazırlıklı olmanın ve doğru karar vermenin** önemini yaşatmaktır. Ton: sakin, saygılı, öğretici. Şok görüntü, yıkılmış bina, yaralı/ölü figür yok; sokakta basit, stilize yüzlü, basit şekilli (kutu/silindir), sağlıklı insan figürleri yürür ve toplanır; sokakta orta düzey hasar gösterilir (küçük parça kümeleri, düşmüş parçalar, çatlaklar).

Ödevde şöyle anlatılabilir: *"Deprem sonrası hazırlık ve tahliye karar simülasyonu (serious game)."* Fizik simülasyonu **değildir**: bina yıkılması, deprem hesabı yok.

**Süre:** Hedef oynanış süresi **10–15 dakika**. Gerçekçi tahmin: küçük harita nedeniyle **5–10 dakika**. Uzatmanın en ucuz yolu eşya aramayı biraz zorlaştırmaktır, yeni harita eklemek değil.

## 2. Ekran akışı

| # | Ekran | Ne oluyor | Teknik not |
|---|-------|-----------|------------|
| 1 | **Başlangıç ekranı** (var) | Başlık, Taşdelen, "Şarj: %15", **Başla** düğmesi, kısa kontrol bilgisi | HTML, 3D yok |
| 2 | **Ev (3D)** | 2 odalı küçük hayali ev. Eşyalara bakıp **E** ile çantaya alırsın, çıkış kapısından sokağa çıkarsın | Three.js, PointerLockControls |
| 3 | **Mahalle (3D)** | Sadeleştirilmiş küçük 3D mahalle, gerçek bir Taşdelen rotasından esinlenmiş. Toplanma alanına yürürsün | Three.js. **Ayrıntılar fotoğraflardan sonra** (bölüm 6) |
| 4 | **Aileye kavuşma** | Toplanma alanına varınca kısa bir kavuşma sahnesi | 3D veya HTML kartı; basit tutulur |
| 5 | **Sonuç ekranı** | Puana göre değişen sonuç (bölüm 7) | HTML |

Ekranlar arasında kısa HTML geçiş kartı olur ("Evden çıkıyorsun…"). Sahne değişince eski sahne `dispose()` ile temizlenir.

**v1'den çıkarıldı:** Gerçek toplanma alanı haritası (Leaflet + OpenStreetMap). İleride eklenebilir, şimdi planda yok. Oyuncuyu gerçek toplanma alanı için AFAD'ın e-Devlet sorgusuna yönlendiren bir link sonuç ekranında yer alabilir (içerik dosyasındaki resmi kaynak).

## 3. Kontroller (masaüstü tarayıcı)

| Tuş | İş |
|-----|----|
| **W A S D** veya **ok tuşları** | Yürü (← → yana adım) |
| **Fare** (PointerLock) | Etrafa bak. Sayfaya tıklayınca fare kilitlenir |
| **E** | Bakılan şeyle etkileşim (eşya al, kapıdan çık; sokakta: yardım isteyen komşu) |
| **B** | Çantayı aç/kapat |
| **T** | Telefonu aç/kapat |
| **Esc** | Duraklat. Fare serbest kalır, odaklanabilir **"Devam et"** düğmesi çıkar |
| **C** | Yalnızca mahalledeki artçı sarsıntıda, basılı tutulunca çömelme |

- Ekranda her zaman kısa bir ipucu satırı olur. Çalışan tuşları gösterir (adım 1'de sadece WASD, fare, Esc).
- Çanta, telefon, geri bildirim ve duraklatma ekranı normal HTML `<button>`'lardır: Tab ile gezilir, odak görünür.
- **Kapsam dışı (dürüstçe yazılır):** mobil/dokunmatik oynanış, ekran okuyucuyla 3D gezinme. README'de "Masaüstü tarayıcı için tasarlandı" yazar.
- Tarayıcı notu: Esc ile fare kilidi çıkınca tarayıcı kısa süre yeniden kilitlemeyi reddedebilir. "Devam et" düğmesine tıklamak (kullanıcı hareketi) bunu çözer; kilit alınamazsa ekran açık kalır, hata vermez.

## 4. Telefon ve şarj sistemi

> **Durum: ONAYLANDI (7 Aralık 2026, Batuhan).** Aşağıdaki sayılar ve kurallar **oyun tasarımıdır**, AFAD kaynağı değildir ve öyle sunulmaz. Değişirse yalnızca bu bölüm ve `battery.js` sabitleri değişir.

Pil **tek bir yerde** tutulur (`js/core/battery.js`), **%15** ile başlar, **0'ın altına inmez**. Ekranda hep metin olarak da görünür: "Şarj: %X". **T** tuşu telefon ekranını (HTML) açar.

| Telefon özelliği | Şarj | Ne yapar | Not |
|------------------|------|----------|-----|
| **Fener** | Her odaya **ilk** girişte **%1** (2 oda = toplam **%2**) | Odayı aydınlatır. Aynı odaya dönmek bedava | Başlangıç odası da ilk giriş sayılır |
| **Harita kontrolü** | Her açılışta **%2** | Rotayı ve toplanma alanını **oyun içi basit mini harita** olarak gösterir. Leaflet veya gerçek harita **değildir** | Sokakta kullanılır, evde kapalı (onaylandı). Rota verisi fotoğraflardan sonra |
| **Aileye SMS** | **%1** | "Güvendeyim, toplanma alanına geliyorum" gibi hazır mesaj gönderir | İlk SMS puan getirir; ikinci SMS gönderilmez (şarj harcamaz) |
| **Sesli arama** | **%3** | **Bağlanmaz**: "Hatlar yoğun, arama bağlanamadı." Arama tekrar denenebilir ama her seferinde şarj harcar | Bağlanmama **oyun tasarımıdır**; arkasındaki AFAD tavsiyesi aşağıda |
| **%0 şarj** | — | Telefon **kapanır**: harita ve mesaj kullanılamaz, ekranda "Telefon kapalı" yazar | **Oyun yine bitirilebilir** (yürümek bedava) |

**AFAD bağlantısı (içerik dosyasından):** 2. karar noktası: «İletişim sistemlerinin kilitlenmemesi amacıyla operatörünüz üzerinden arama yapmayın. SMS ve internet tabanlı uygulamaları tercih edin.» Bu cümle aramanın neden **bağlanmadığının gerekçesi değildir**; oyunda aramanın bağlanmaması, AFAD'ın tavsiyesini yaşatmak için yapılmış bir **oyun tasarımı sonucudur** ve öyle etiketlenir. İlk arama veya ilk SMS'ten sonra, 2. karar noktasının açıklaması (içerik dosyasından **aynen**) gösterilir.

**Diğer şarj kuralları:**

- Eşya almak/çıkarmak **bedava**. Yürümek **bedava**.
- **Yanlış seçim şarjı değiştirmez ve ek ceza yoktur.** AFAD kaynaklarında yanlış kararın pil kaybına yol açtığı yazmıyor. Telefon özelliklerinin maliyeti yalnızca kullandığın özelliğin bedelidir.
- Başlangıç %15; fener −%2 → evden çıkarken **%13**. Geriye telefon için **13 puanlık bütçe** kalır. Örnek: harita 2× (4) + SMS (1) = %8 kalır. Arama yapıp (3) bağlanamadığını görmek ve haritayı sürekli açmak şarjı hızla eritir. Bu bilinçli bir gerilimdir.
- Dengeyi test ederken değişecek yerler: harita maliyeti (%2) ve arama maliyeti (%3). Oyuncu hiçbir hâlde ev + SMS + 1 harita için şarjsız kalmamalı.
- İçerik dosyası notu: «%15'lik pil göstergesi oyun kurgusu olarak kalabilir; AFAD tavsiyesi gibi sunulmamalıdır.» Bu kurala uyuyoruz.

## 5. Ev (3D): küçük, hayali 2 odalı ev

Gerçek evin **değil**, hayalidir (mahremiyet). Gereksiz ayrıntı yok: düz renkli duvarlar, kutu eşyalar, tavan 2,6 m.

**Odalar (oyun tasarımı, kaynak değil):**

- **Yatak Odası** (başlangıç odası, yaklaşık 4×4 m)
- **Salon-Mutfak** (tek mekân, yaklaşık 5×4 m): **Evden çık** kapısı burada

İki oda arasında açık bir kapı boşluğu vardır. Başlangıç ipucu: "Karanlık. Telefonun feneri açık." Her odaya ilk girişte kısa mesaj: "Fenerle odaya girdin (−%1)".

**14 eşyanın 2 odaya dağılımı:** AFAD metinlerinde eşyaların hangi odada durduğu geçmez. İçerik dosyasındaki **"Oda" sütunu 6 odalı eski taslak için yapılmış bir oyun tasarımı tercihiydi** (Mutfak, Salon, Antre, Banyo, Yatak Odası, Çalışma Odası). Ev 2 odaya inince eşyalar **yeniden dağıtıldı**. Bu dağılım yalnızca `js/data/houseData.js` içindeki `room` alanında yaşar; içerik dosyasındaki eski oda sütunu kaynak sayılmaz (dosyaya bu yönde bir not düşülecek, adım 2).

| Oda | Eşya | Doğru/Yanlış |
|-----|------|--------------|
| **Salon-Mutfak** (7) | İçme suyu | ✓ |
| | Konserve ve kuru meyve | ✓ |
| | Bir miktar nakit para | ✓ |
| | Düdük, çakı ve küçük makas | ✓ |
| | Pilli radyo, el feneri ve yedek piller | ✓ |
| | Porselen yemek takımı | ✕ |
| | Oyun konsolu / tablet | ✕ |
| **Yatak Odası** (7) | Kimlik ve önemli belge fotokopileri | ✓ |
| | Düzenli kullanılan ilaçlar | ✓ |
| | Uyku tulumu veya battaniye | ✓ |
| | İlk yardım çantası | ✓ |
| | Hijyen malzemeleri (sabun, dezenfektan, ıslak mendil, tuvalet kâğıdı) | ✓ |
| | Saç kurutma makinesi | ✕ |
| | Ütü | ✕ |

Toplam **14 eşya: 10 doğru, 4 yanlış**; her odada 5 doğru + 2 yanlış (dengeli). Eşya adları, doğru/yanlış bilgisi ve geri bildirim metinleri `content/esyalar-ve-kararlar.md`'den **aynen** gelir.

**Alma akışı:** Nişangâha (ekran ortası) bak, eşya vurgulanır ve "E: Al — <eşya adı>" yazar. E'ye basınca eşya çantaya girer ve **geri bildirim paneli** açılır: "✓ Doğru" veya "✕ Yanlış" (simge + kelime + renk, yalnız renk değil) ve açıklama metni (aynen). Yanlış eşyalarda yalnızca şu cümle gösterilir: «AFAD’ın afet çantası listesinde yer almıyor.»

**Çanta:** "Çanta: x/10". **En fazla 10 eşya.** 10 doluyken yeni eşya alınmaz: "Çanta dolu (10/10). Yeni eşya eklemek için çantadaki bir eşyayı çıkarabilirsin." **B** ile çanta listesi açılır; "Çıkar" düğmesi eşyayı **kendi yerine geri koyar**. Eşya almak/çıkarmak şarj harcamaz.

**Çıkış:** Salon-Mutfak'taki kapıya bakıp E: "Çantanda x/10 eşya var. Evden çıkmak istiyor musun?" (Evet / Hayır). Evet → mahalle.

## 6. Mahalle (3D): fotoğraflar gelene kadar belirsiz

**Sadeleştirilmiş küçük bir 3D mahalle**, gerçek bir Taşdelen rotasından **esinlenmiş**. İlk sürümde Taşdelen'in tamamı yok, yalnızca seçilen rotanın gerekli bölümü var (yaklaşık 300–500 m ve oyunda birkaç dakika; kesin değerler fotoğraflardan sonra).

> **Bilinmeyenler (uydurulmaz):** Gerçek rota, sokak düzeni, bina yerleşimi, yol genişlikleri, başlangıç noktası, toplanma alanının yeri, **1–2 yol engeli** ve **alternatif rota** henüz **belli değil**. Batuhan rota fotoğraflarını **sokak aşamasından önce (yaklaşık 10–11 Aralık)** gönderecek. Fotoğraflar gelmeden sokak hakkında bilgi varmış gibi yazılmaz ve kod yazılmaz.

**Fotoğraflar geldikten sonra sırayla:** (1) analiz, (2) neyin doğrudan modellenebileceği, neyin basitleştirileceği, hangi ek görüntü gerektiği, (3) tek bir uygulanabilir yöntem önerisi (elle yerleşim veya OpenStreetMap verisi gibi seçenekler o zaman değerlendirilir), (4) engeller ve alternatif rota seçimi, (5) küçük oynanabilir harita.

**Görsel üslup:** Önce **basit renkli kutu** çevre. Gerçek fotoğraflar **sonraki aşamada** bina cepheleri ve çevre dokusu olarak değerlendirilir. Hazır paket (ör. Kenney) kullanılacaksa **lisansı önce doğrulanır**, kaynağı ve lisansı README'ye yazılır; lisansı doğrulanmayan paket kullanılmaz.

### AFAD'ın 3 karar noktası (içerik dosyasında hazır)

Üçü de oyunda **kullanılabilir** durumdadır. Rotada **nerede ve nasıl** görüneceği, engellerle nasıl birleşeceği fotoğraflardan sonra belirlenir. Seçenek metinleri, doğru seçenek ve açıklamalar içerik dosyasından **aynen** gelir.

| # | AFAD kararı | Oyundaki olası bağlantı |
|---|-------------|--------------------------|
| 1 | İlk 6 saat araçla değil **yürüyerek** gitmek | Yol engeli veya rota seçimiyle birleşebilir (TBD) |
| 2 | Arama yerine **SMS / internet mesajı** | **Telefon sistemine bağlanır** (bölüm 4): arama mı SMS mi |
| 3 | **Hasarlı binalardan ve enerji nakil hatlarından uzak durmak** | Engel veya alternatif rotayla birleşebilir (TBD) |

Yanlış seçimde oyuncu **cezalandırılmaz** ve oyun **uydurma sonuç üretmez**: doğru açıklama gösterilir, yürüyüş devam eder. Bina ve sokak hasarı gösterilecekse **orta düzey** olur (küçük parça kümeleri, düşmüş balkon/cephe parçaları, çatlak duvarlar, eğik direkler, sarkan kablolar, kırık camlar, devrilmiş çöp kutuları, yol çatlakları); yıkılmış bina, yaralı/ölü insan olmaz, gerçek bir binanın fotoğrafı değil.

**Toplanma alanına varış:** Giriş noktasında tetik alanı → aileye kavuşma sahnesi → sonuç ekranı.

## 7. Aileye kavuşma ve sonuç ekranı

**Aileye kavuşma:** Toplanma alanında ailenin bulunduğu kısa, sakin bir sahne ("Ailene ulaştın."). Karmaşık animasyon yok; yüz ve gerçek kişi yok.

**Puan (onaylandı 7 Aralık 2026; oyun tasarımı, AFAD değil):**

| Bileşen | Puan |
|---------|------|
| Çantadaki **doğru eşyalar** | Her doğru eşya 4 puan (en çok 40). Yanlış eşya 0 puan, düşürmez; sadece yer kaplar |
| **Yol kararları** (engeller ve 1./3. karar noktası) | Her doğru karar 15 puan (en çok 30) |
| **Aileye haber verildi mi** | Bir SMS gönderildiyse 20. Sadece arama denendiyse 0 |
| **Kalan şarj** | Kalan her %1 için 1 puan (en çok 10) |
| **Toplam** | En çok **100** |

Sonuç mesajı puana göre 3 kademeden biri olur (eşikler adım 6'da, deneyerek belirlenir). Mesajlar **yargılayıcı olmaz** ve **yeni tavsiye uydurmaz**: çantaya alınmayan doğru eşyaların adları ve karar açıklamaları içerik dosyasından aynen gösterilir. Düğmeler: **Tekrar oyna**.

## 8. Oyun tasarımı mı, AFAD mı?

| Şey | Kaynak |
|-----|--------|
| 14 eşya, doğru/yanlış, açıklamalar | **AFAD** (içerik dosyası) |
| 3 karar noktası: durum, seçenekler, doğru seçenek, açıklama | **AFAD** (içerik dosyası) |
| Yürüyerek gitmek; SMS / internet tabanlı mesajlaşma tercih etmek, arama yapmamak | **AFAD** (içerik dosyası) |
| %15 şarj, fener/harita/SMS/arama maliyetleri, aramanın bağlanmaması, telefonun %0'da kapanması | Oyun tasarımı (onaylandı) |
| Evin 2 odalı düzeni ve eşyaların odalara dağılımı | Oyun tasarımı |
| Puanlama, kavuşma sahnesi, kontroller | Oyun tasarımı |
| Sokak şekli, binalar, engeller | Fotoğraflardan sonra belli olacak |

## 9. Fotoğraf isteği (Batuhan için, sokak aşamasından önce)

Fotoğraflar **bana analiz için** gönderilir; ben istemeden analiz edilmiş gibi davranılmaz. Rota netleşince şunlar istenecek: rota boyunca sokak başı/sonu görünümleri, kavşaklar, bina cepheleri, yol genişliğini gösteren kareler, toplanma alanı girişi.

**Kural #1: Google Maps / Street View görüntüsü yok.** İnternetten bulunan fotoğraf yok (açıkça serbest lisanslı değilse). Sadece **kendi telefonunla** çektiklerin.

**Mahremiyet (zorunlu):**

- **Yüz ve insan yok.** Biri kadraja girdiyse tekrar çek.
- **Araç plakası yok.**
- **Ev numarası, kapı zili/isim tabelası, kendi evin/cephen yok.**
- **Konum bilgisi (GPS/EXIF) kaldırılmalı**, repo public olacak. Telefon kamerasında konum etiketini kapat veya [Squoosh](https://squoosh.app/) ile yeniden dışa aktar.
- **Hasarlı bina fotoğrafı çekme.** Başkasının gerçek hasarlı yapısı oyunda kullanılmaz; hasar dokusu kodla çizilir.

Fotoğraflar repoya **doku olarak kullanılmaya karar verilene kadar** eklenmez. Doku olacaklar için boyut yaklaşık 512 px, ≤200 KB, JPG; klasör `assets/textures/`.

## 10. Kapsam sınırları (2 hafta, ilk proje için)

**Var:** evde birinci şahıs, sokakta arkadan takip (V ile birinci şahıs), 2 odalı hayali ev (14 eşya), basit envanter (çanta), telefon ve şarj sistemi, küçük sadeleştirilmiş 3D mahalle, 1–2 engel + alternatif rota/karar noktası, toplanma alanı, başlangıç/görev/kavuşma/sonuç ekranları, masaüstü tarayıcı.

**Yok (bilerek):** NPC yapay zekâsı, savaş sistemi, kapsamlı hayatta kalma mekanikleri, büyük/açık dünya, çok oyunculu, mobil kontroller, gerçek toplanma alanı haritası (v1'den çıkarıldı), oyun kaydetme, hazır veya iskeletli karakter modeli/animasyonu (basit, stilize yüzlü sokak figürleri ve sokaktaki basit oyuncu figürü hariç), ses ve müzik (isteğe bağlı bonus, kesilebilir), fizik gerçekçiliği, oyun içi AI/chatbot, Google görselleri.

**Kesme listesi (geride kalırsan bu sırayla):**

1. Cephe fotoğrafı dokuları → düz renkli kutu binalar.
2. Aileye kavuşma sahnesi → sonuç ekranında tek cümle.
3. Süsler: kamera sarsıntısı, yön oku, ses.
4. Mini harita → rotayı gösteren basit düz metin/ok.
5. 3D ev → **2D prototip** (git etiketi `v0-2d-prototype` ile saklı). Son çare.

**Asla kesilmeyenler:** AFAD içerik dosyası ve kaynakları, tek şarj kaynağı, 14 eşya (10/4) ve geri bildirimleri, 3 karar noktasının içeriği, atıflar.
