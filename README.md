# 72 Saat: Toplanma Alanı

**72 Saat: Toplanma Alanı**, İstanbul Çekmeköy / Taşdelen'de geçen, tarayıcıda çalışan 3D bir deprem hazırlık ve tahliye karar simülasyonudur (*serious game*).

**Canlı sürüm (GitHub Pages):** https://batuhanakdag2005-spec.github.io/72-saat-toplanma-alani/

> **Not:** Masaüstü tarayıcı için tasarlandı (mobil ve dokunmatik ekran desteklenmez).

---

## Hikâye ve Amaç

İstanbul'da büyük bir deprem olmuştur. Elektrikler kesiktir, telefonun şarjı yalnızca **%15**'tir ve ailen mahalledeki **toplanma alanında** seni beklemektedir.

Oyunun amacı yalnızca hayatta kalmak değil; afete hazırlıklı olmanın, çantaya doğru eşyaları koymanın, panik anında sakin karar vermenin ve deprem sonrası iletişim hatlarını meşgul etmemenin önemini oynayarak deneyimlemektir.

Oyun bilinçli olarak **sakin, saygılı ve öğretici** bir tonda tasarlanmıştır; şok görüntü, yıkılmış bina veya yaralı/ölü figür içermez.

---

## Oyunda Neler Oluyor?

1. **Ev Aşaması (Birinci Şahıs 3D):** Karanlık, 2 odalı hayali evde telefon feneriyle dolaşarak 14 eşya arasından gerçekten gerekli olanları (en fazla 10 eşya) çantaya toplar ve çıkış kapısından mahalleye geçersin.
2. **Mahalle Yolculuğu (Üçüncü Şahıs / Birinci Şahıs 3D):** Deprem sonrası atmosferde — devrilmiş ağaçlar, bina cephesinden düşen sıva parçaları, eğilen sokak lambası direği, artçı sarsıntı, panikle koşan kalabalık, döküntülü yol, hasarlı binaya girmek isteyen komşu ve yardım isteyen yaşlı komşu eşliğinde — iki farklı rotadan toplanma alanına yürür veya koşarsın. Sokakta `V` tuşuyla üçüncü şahıs ve birinci şahıs kamera arasında geçiş yapılabilir.
3. **Telefon ve Şarj Yönetimi (%15):** Evde fener, sokakta ise sesli arama (%3; bağlanmaması oyun tasarımıdır) ile SMS (%1) arasındaki farkı doğrudan yaşarsın.
4. **Aileye Kavuşma ve Sonuç Ekranı (100 Puan):** Toplanma alanına ulaştığında ailene kavuşursun. Sonuç ekranında doğru eşyalar (40), yol kararları (30), aileye SMS (20) ve kalan şarj (10) üzerinden 100 puanlık değerlendirme, çantaya alınmayan doğru eşyaların AFAD notları ve resmi e-Devlet toplanma alanı sorgusu bağlantısı yer alır.

---

## Kontroller

| Tuş | Görev |
| --- | --- |
| **W A S D** / **Ok tuşları** | Yürü |
| **Fare** | Etrafa bak |
| **E** | Eşya al, kapıdan çık, sokakta komşuyla konuş |
| **B** | Çantayı aç / kapat |
| **T** | Telefonu aç / kapat |
| **C** | Artçı sarsıntıda ve eğilen direkte çömel |
| **V** | Sokakta kamerayı değiştir (üçüncü şahıs / birinci şahıs) |
| **Shift** | Sokakta koş |
| **Esc** | Duraklat |

---

## Teknik Özellikler

- **Saf JavaScript (ES Modules)** ve **Three.js 0.187.0** (`importmap` üzerinden yüklenir, derleme/bundler adımı yoktur).
- Harici 3D model veya hazır varlık paketi kullanılmadan; ev, sokak, binalar, araçlar, hasar izleri ve karakter figürleri Three.js temel geometrileriyle kodla üretilmiştir.
- Modüler sahne sözleşmesi (`createXScene` / `dispose()`), klavyeyle erişilebilir HTML paneller ve `prefers-reduced-motion` desteği içerir.

---

## Yerel Olarak Çalıştırma

Oyun ES modülleri (`<script type="module">`) kullandığı için `index.html` dosyasına çift tıklamak (`file://`) modülleri yüklemez. Yerel sunucu üzerinden açmak için proje klasöründe PowerShell açıp şu komutu çalıştırın:

```powershell
npx.cmd http-server -p 8000 -c-1
```

Ardından tarayıcıda `http://localhost:8000` adresini açın. Sunucuyu durdurmak için PowerShell penceresinde `Ctrl+C` tuşlarına basın.

---

## Kaynaklar, Oyun Tasarımı Ayrımı ve Mahremiyet

- **Resmi kaynaklar:** Afet çantası eşyaları, doğru/yanlış bilgileri ve karar açıklamaları resmi **AFAD** ve **e-Devlet** kaynaklarından birebir alınmıştır (`content/`).
- **Oyun tasarımı:** %15 pil sistemi (aramanın bağlanmaması dahil), 100 puanlık değerlendirme, sokak düzeni, görsel hasar unsurları ve panikle koşan grup oyun tasarımıdır; AFAD tavsiyesi olarak sunulmaz.
- **Mahremiyet:** Oyunda gerçek ev adresi, apartman/kapı numarası veya gerçek sokak adları yer almaz.

---

## Proje Bilgisi

**Web Tasarımı ve Programlama** dersi kapsamında hazırlanmış öğrenci projesidir — **Batuhan Akdağ**.
