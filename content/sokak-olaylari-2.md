# 72 Saat: Toplanma Alanı — Sokak olayları 2 (Step 5a3) için doğrulanmış AFAD metinleri

> **Bu dosya repoya senin kopyalamanla girer.** Proje klasöründe şu komutla `content/` klasörüne koy:
>
> ```powershell
> Copy-Item "$HOME\Downloads\SOKAK-OLAYLARI-2-content.md" ".\content\sokak-olaylari-2.md"
> ```
>
> Cursor `content/` klasörüne dokunmaz; bu dosyayı yalnızca okur ve metinleri `js/data/streetEventData.js` içine **aynen** kopyalar (AGENTS.md kuralı).

- **Kontrol tarihi:** 12 Aralık 2026
- **Biçim:** `content/esyalar-ve-kararlar.md` ve `content/sokak-olaylari.md` ile aynı (durum / seçenekler / doğru seçenek / açıklama / AFAD alıntısı / kaynak URL).
- **Nasıl doğrulandı (dürüst not):** Bu kontrolde AFAD sayfaları **doğrudan indirildi** ve metin içinde arandı (`curl`, yalnızca okuma için; sunucunun sertifika zinciri eksik olduğu için TLS doğrulaması kapatılarak). Sayfalar 200 döndü; aşağıdaki cümleler sayfa metninde **harfi harfine** bulundu. Aynı sayfaların arama sonuçlarındaki metinleri de aynı cümleleri gösteriyor. Not: Bu doğrudan okuma, `content/sokak-olaylari.md` (5a2) içindeki [A] cümlelerini de doğruladı («Açık arazide çömelerek…», «Artçı depremler sırasında da…», «Hasarlı binalardan ve enerji nakil hatlarından uzak durun.»).
- **Kaynak sayfalar:**
  - [A] [Deprem Öncesi, Anı ve Sonrası Alabileceğiniz Önlemleri Biliyor Musunuz?](https://www.afad.gov.tr/deprem-oncesi-ani-ve-sonrasi-alabileceginiz-onlemleri-biliyor-musunuz) (05.03.2018)
  - [F] [İstanbul AFAD — Deprem Sonrası İlk 6 Saate Dikkat (Basın Bülteni)](https://istanbul.afad.gov.tr/deprem-sonrasi-ilk-6-saate-dikkat---basin-bulteni) (02.03.2021), Karar 2'nin mevcut kaynağı. Aynı metin: https://www.afad.gov.tr/deprem-sonrasi-ilk-6-saate-dikkat---basin-bulteni
  - [G] [Afetlerde İlk 6 Saatte Aracınızla Yolları Meşgul Etmeyin](https://www.afad.gov.tr/afetlerde-ilk-6-saatte-aracinizla-yollari-mesgul-etmeyin) (07.03.2021)
  - [B] [Deprem Anında Neler Yapmalısınız?](https://www.afad.gov.tr/deprem-aninda-neler-yapmalisiniz) (28.02.2018), yalnızca "kullanılmayanlar" için
  - [C] [AFADEM — Deprem](https://www.afad.gov.tr/afadem/deprem), yalnızca karşılaştırma için

> **Kural:** «…» içindeki cümleler AFAD'dır ve aynen kopyalanır. **(Oyun tasarımı)** etiketli metinler AFAD değildir; oyunda AFAD tavsiyesi gibi sunulmaz.

---

## Olay 4: Panikle koşan grup (yalnızca oyun tasarımı, AFAD metni YOK)

- **Ne olur (oyun tasarımı):** Birkaç yüzsüz figür oyuncunun yanından koşarak geçer. Karar paneli yok, puan yok.
- **Ekran mesajı (oyun tasarımı, AFAD değil):** «Bir grup insan panikle koşarak yanından geçti.»
- **AFAD metni:** **Yok.** Açık alanda, deprem **sonrasında** paniğe dair bir AFAD cümlesi bulunamadı (aşağıda "Kullanılmayanlar").

## Olay 5: Telefon, arama mı SMS mi (mevcut **Karar 2**, aynen)

Bu olay için **yeni AFAD metni yazılmadı.** `content/esyalar-ve-kararlar.md` içindeki **«2. Karar noktası: Aileyle iletişim kurma»** bölümü (durum, A/B/C seçenekleri, doğru seçenek **B**, açıklama) **birebir** kullanılır. AGENTS.md'deki tek istisna geçerlidir: durum metnindeki `%15` canlı şarj değeriyle değiştirilebilir.

- **Olayı başlatan mesaj (oyun tasarımı, AFAD değil):** «Ailene haber vermek istiyorsun.»
- **Kaynakta yeniden doğrulandı [F]:** «İletişim sistemlerinin kilitlenmemesi amacıyla operatörünüz üzerinden arama yapmayın. SMS ve internet tabanlı uygulamaları tercih edin.» (sayfa metninde aynen var)
- **İsteğe bağlı ek cümle [G] (doğrulandı, varsayılan olarak KULLANILMAZ):** «Vatandaşlar, SMS ve internet tabanlı hatlar üzerinden yakınlarına güvendeyim mesajı atmalıdır.» Karar 2 açıklaması zaten yeterli. Bu cümle ileride SMS düğmesinin geri bildirimine konabilir (Batuhan'ın kararı).
- **Oyun tasarımı (AFAD değil):** Bu adımda şarj **düşmez**, puan **verilmez**; yalnızca seçim kaydedilir. Telefondaki SMS/arama düğmeleri ve «SMS = 20 puan» kuralı (KURGU §7) telefon adımında bağlanacak.

## Olay 6: Yaşlı komşuya eşlik (yeni karar, açıklaması AFAD)

- **Durum (oyun tasarımı, AFAD değil):** Bastonlu yaşlı bir komşun yavaş yürüyor ve toplanma alanına gitmek için yardım istiyor.
- **Seçenekler (oyun tasarımı, AFAD değil):**
  - A) Ona eşlik edip birlikte toplanma alanına yürümek.
  - B) Yardım etmeden kendi yoluna devam etmek.
- **Doğru seçenek:** A
- **Oyuncuya gösterilecek açıklama (iki seçenekte de aynı, AFAD cümleleri aynen):** Önce yakın çevrenizde acil yardıma gerek duyanlara yardım edin. Sonra mahalle toplanma noktanıza gidin. Yardım çalışmalarına katılın. Özel ilgiye ihtiyacı olan afetzedelere -yaşlılar, bebekler, hamileler, engelliler- yardımcı olun.
- **AFAD alıntısı [A], «DEPREM SONRASINDA YAPILMASI GEREKENLER → AÇIK ALANDAYSANIZ;» listesi, art arda üç madde:** «Önce yakın çevrenizde acil yardıma gerek duyanlara yardım edin.» «Sonra mahalle toplanma noktanıza gidin.» «Yardım çalışmalarına katılın. Özel ilgiye ihtiyacı olan afetzedelere -yaşlılar, bebekler, hamileler, engelliler- yardımcı olun.»
- **Kaynak URL:** https://www.afad.gov.tr/deprem-oncesi-ani-ve-sonrasi-alabileceginiz-onlemleri-biliyor-musunuz
- **Dikkat (sürüm farkı):** [C] AFADEM sayfasında aynı maddeler biraz farklı: «Önce **hemen** yakın çevrenizde…» ve «-yaşlılar, bebekler, **özürlüler**-». Oyunda **yalnızca [A] biçimi** kullanılır.
- **Ceza yok (KURGU §6):** B seçilirse de yürüyüş devam eder, şarj değişmez. ✓/✕ ve açıklama gösterilir.
- **Eşlik ederken (oyun tasarımı):** «Komşun seni takip ediyor.» Varışta: «Komşunla birlikte toplanma alanına ulaştın.»

## Yeni görsel hasar türleri (metin yok)

Su borusu patlamış birikinti, şerit çekilmiş hasarlı bina girişleri, düşmüş kiremitler, araçların üstüne düşmüş parçalar, devrilmiş bahçe duvarı parçaları, eğik ve yazısız tabelalar, dağılmış eşyalar. **Ekranda AFAD cümlesi yok**, yalnızca görüntü. Mevcut «Hasarlı binalardan ve enerji nakil hatlarından uzak durun.» cümlesi (5a2) yeniden kullanılabilir, yeni cümle eklenmez.

---

## Kullanılmayanlar / doğrulanamayanlar

1. **«Kesinlikle panik yapılmamalıdır.»** [A] ve **«Kesinlikle panik yapmayınız.»** [B] sayfada var, ama başlıkları **«Deprem anında bina içerisindeyseniz»**. Sokakta, deprem **sonrası** koşan bir grup için kullanmak bağlamı değiştirir. Bu yüzden kullanılmadı.
2. **«İlk olarak deprem anında sakin kalın.»** [F] var, ama «deprem anında» için. Olay 4 deprem sonrasında geçtiği için kullanılmadı.
3. **«Paniklemeden durumunuzu kontrol edin.»** [A] var, ama başlığı **«Yıkıntı altında mahsur kaldıysanız»**. Kullanılmadı.
4. **«Cadde ve sokakları acil yardım araçları için boş bırakın.»** [A] var, ama başlığı «Deprem sonrasında → **kapalı** alandaysanız». Olay 4'e eklenebilir; bağlam tam uymadığı için **varsayılan olarak eklenmedi** (Batuhan'ın kararı).
5. **«Telefonlar acil durum ve yangınları bildirmek dışında kullanılmamalıdır.»** [A] / «ACİL DURUMLARI ve YANGINLARI bildirmek dışında telefonları KULLANMAYIN.» [B] var, ama başlıkları «deprem anında bina içinde». Telefon olayında Karar 2 kullanıldı.
6. **BTK veya operatör mesajları:** AFAD/e-Devlet dışı olduğu için kullanılmadı.
7. **Koşan grubun sayısı, yaşlı komşunun hızı, bastonu, olayların metre cinsinden yeri:** AFAD'da yok, tamamen **oyun tasarımı**.
