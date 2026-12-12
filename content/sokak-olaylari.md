# 72 Saat: Toplanma Alanı — Sokak olayları (Step 5a2) için doğrulanmış AFAD metinleri

> **Bu dosya repoya senin kopyalamanla girer.** Onaylarsan şu komutla `content/` klasörüne koy (proje klasöründe):
>
> ```powershell
> Copy-Item "$HOME\Downloads\SOKAK-OLAYLARI-content.md" ".\content\sokak-olaylari.md"
> ```
>
> Cursor `content/` klasörünü değiştirmez; sadece bu dosyayı okur ve metinleri **aynen** kopyalar (AGENTS.md kuralı).

- **Kontrol tarihi:** 12 Aralık 2026
- **Biçim:** `content/esyalar-ve-kararlar.md` ile aynı (durum / seçenekler / doğru seçenek / açıklama / AFAD alıntısı / kaynak URL).
- **Nasıl doğrulandı (dürüst not):** Bu kontrolde `afad.gov.tr` sayfalarını doğrudan açmayı denedim: araç 500 hatası verdi, `curl` ise sunucunun sertifika zinciri eksik olduğu için TLS hatası verdi (60). Bu yüzden alıntılar, arama aracının **afad.gov.tr sayfalarından getirdiği metin parçalarıyla** karşılaştırıldı. Aşağıdaki cümleler bu parçalarda **aynen** göründü. Yine de teslimden önce bir kez tarayıcıda şu iki sayfayı açıp cümleleri gözle kontrol et.
- **Kaynak sayfalar:**
  - [A] [Deprem Öncesi, Anı ve Sonrası Alabileceğiniz Önlemleri Biliyor Musunuz?](https://www.afad.gov.tr/deprem-oncesi-ani-ve-sonrasi-alabileceginiz-onlemleri-biliyor-musunuz) (05.03.2018)
  - [B] [Deprem Anında Neler Yapmalısınız?](https://www.afad.gov.tr/deprem-aninda-neler-yapmalisiniz) (28.02.2018)
  - [C] [AFADEM — Deprem](https://www.afad.gov.tr/afadem/deprem) (aynı metin, ikinci kaynak)
  - [D] [1–7 Mart Deprem Haftası'nı Hazırlık İle Değerlendirin — Basın Bülteni](https://www.afad.gov.tr/1-7-mart-deprem-haftasini-hazirlik-ile-degerlendirin) (01.03.2021)
  - [E] Mevcut Karar 3 kaynağı: [A] (`content/esyalar-ve-kararlar.md`)

---

## Olay 1: Artçı sarsıntı (kamera sarsıntısı + «çömel» tuşu)

**Oyun tasarımı (AFAD değil, öyle sunulmaz):** Sokakta yürürken yaklaşık yolun ortasında kısa bir sarsıntı olur. Ekranda ipucu çıkar, oyuncu **C tuşunu basılı tutarak çömelir**.

- **Ekran ipucu (oyun tasarımı):** «Artçı sarsıntı! C tuşunu basılı tut: çömel.»
- **Ipucu satırı (oyun tasarımı):** «C: basılı tut = çömel»
- **Doğru davranış (oyun kuralı):** sarsıntı süresince C en az 2 sn basılı kalırsa «✓ Doğru», aksi halde «✕ Yanlış». Ceza yok (KURGU §6: yanlış seçim cezalandırılmaz).
- **Oyuncuya gösterilecek açıklama (iki durumda da aynı):** Açık arazide çömelerek etraftan gelen tehlikelere karşı hazırlıklı olunmalıdır. Artçı depremler sırasında da ana depremde yapılması gerekenler yapılmalıdır.
- **AFAD alıntısı:** «Açık arazide çömelerek etraftan gelen tehlikelere karşı hazırlıklı olunmalıdır.» [A, C — «Deprem anında açık alandaysanız». [B] aynı cümleyi emir kipinde yazar: «…hazırlıklı olun.», oyunda [A]/[C] biçimi kullanılır] ve «Artçı depremler sırasında da ana depremde yapılması gerekenler yapılmalıdır.» [A, C — «Deprem sonrasında»]
- **Kaynak URL:** https://www.afad.gov.tr/deprem-oncesi-ani-ve-sonrasi-alabileceginiz-onlemleri-biliyor-musunuz

**Neden «Çök-Kapan-Tutun» demiyoruz?** AFAD'ın web sayfalarında «diz üstü ÇÖK, başı ve enseyi koruyacak şekilde KAPAN, düşmemek için sabit bir yere TUTUN» cümlesi **bina içi** başlığının altındadır [A, B, D]. **Açık alan** için web sayfaları yalnızca «çömelerek … hazırlıklı olunmalıdır» der. Açık alanda «ÇÖK-KAPAN» ifadesi AFAD eğitim sunumunun eğitmen notunda geçer (Zonguldak AFAD sunumu); o dosyayı bu kontrolde yeniden açamadım. Bu yüzden oyunun eylemi **«çömel»** olarak adlandırıldı. Karar sende: «Çök-Kapan-Tutun» adını kullanmak istersen önce bu cümleyi eğitim sunumundan yeniden doğrula.

---

## Olay 2: Döküntüyle daralmış yol (engel)

**Oyun tasarımı (AFAD değil):** Rotada yol, dökülmüş cephe parçası ve sarkan kabloyla daralmıştır. Geçilebilen bir boşluk vardır; hasarlı duvara ve kablolara yakın taraf kısa ama tehlikeli, uzak taraf birkaç metre daha uzundur.

- **Yaklaşırken ekran ipucu (oyun tasarımı):** «Yol döküntüyle daralmış. Dikkatli geç.»
- **Tehlikeli tarafa girersen (AFAD cümlesi aynen):** Hasarlı binalardan ve enerji nakil hatlarından uzak durun.
- **Güvenli taraftan geçersen (oyun tasarımı + AFAD cümlesi):** «✓ Doğru: hasarlı yerden uzak durdun. Hasarlı binalardan ve enerji nakil hatlarından uzak durun.»
- **Ceza yok.** Kayıt olarak yalnızca «güvenli taraf / tehlikeli taraf» tutulur.
- **AFAD alıntısı:** «Hasarlı binalardan ve enerji nakil hatlarından uzak durun.» [A, C — «Deprem sonrasında, açık alandaysanız»]
- **Kaynak URL:** https://www.afad.gov.tr/deprem-oncesi-ani-ve-sonrasi-alabileceginiz-onlemleri-biliyor-musunuz

---

## Olay 3: Komşu (Karar 3, mevcut içerik **aynen**)

Bu olay için **yeni metin yazılmadı**. `content/esyalar-ve-kararlar.md` içindeki **«3. Karar noktası: Artçı sarsıntı ve hasarlı bina»** bölümü, durum, seçenekler, doğru seçenek ve açıklamasıyla **birebir** kullanılır (oyunda «komşu» zaten bu metnin içinde: «bir komşun unuttuğu eşyayı almak için içeri girmeyi düşünüyor»).

- **Oyun sahnesi (oyun tasarımı):** Hasarlı bir bina girişinin önünde işaret (figür yok). Oyuncu yaklaşınca çok kısa bir hafif sarsıntı olur (durum metni «artçı sarsıntı hissediyorsun» dediği için) ve karar paneli açılır.
- **Doğru seçenek:** B (içerik dosyasındaki gibi).
- **Kaynak URL:** https://www.afad.gov.tr/deprem-oncesi-ani-ve-sonrasi-alabileceginiz-onlemleri-biliyor-musunuz

**Kullanılmayan, doğrulanmış cümle (karar sende):** AFAD aynı sayfada «Önce yakın çevrenizde acil yardıma gerek duyanlara yardım edin. Sonra mahalle toplanma noktanıza gidin.» der [A]. Komşunun «acil yardıma gerek duyması» (yaralı vb.) oyunda **gösterilmediği** için (yaralı figür yok) ve Karar 3 «eşyayı almak için binaya girmek» üzerine kurulu olduğu için bu cümle olaya konmadı.

---

## Doğrulanamayanlar / kullanılmayanlar

1. **«Düşen kablolara dokunmayın»**: AFAD web sayfalarında bulunamadı (yalnızca eğitim sunumu eğitmen notunda). Oyuna konmadı; engel olayında yalnızca «enerji nakil hatlarından uzak durun» cümlesi var.
2. **Açık alanda «ÇÖK-KAPAN»**: web sayfalarında yok (yukarıya bak).
3. **Artçı sarsıntının süresi, kaç saniye çömelinmesi gerektiği**: AFAD kaynağında yok. «3,5 sn sarsıntı, en az 2 sn çömelme» **oyun tasarımıdır**.
4. **Oyundaki 3 olayın puanı**: KURGU §7 «Yol kararları» için 2 doğru karar × 15 puan (en çok 30) der; olay sayısı 3. Hangilerinin puan sayılacağı henüz belli değil (bkz. PROMPT-3D-STEP5A2.md, Batuhan'ın kararları).
