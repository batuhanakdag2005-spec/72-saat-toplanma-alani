# 72 Saat: Toplanma Alanı

**72 Saat: Toplanma Alanı**, Çekmeköy / Taşdelen’de geçen kısa bir deprem hazırlık oyunudur. Büyük bir sarsıntıdan sonra oyuncu evden gerekli eşyaları toplar, mahallede yürür ve ailesinin beklediği toplanma alanına ulaşır. Oyun Three.js ile, derleme adımı olmayan ES modülleri olarak yazılmıştır.

Canlı sürüm: https://batuhanakdag2005-spec.github.io/72-saat-toplanma-alani/

Masaüstü tarayıcı için tasarlandı (mobil/dokunmatik desteklenmez).

## Nasıl açılır?

`index.html` dosyasına çift tıklamak modülleri yüklemez. Proje klasöründe PowerShell açın:

```powershell
npx.cmd http-server -p 8000 -c-1
```

Tarayıcıda `http://localhost:8000` adresini açın. Sunucuyu durdurmak için pencerede `Ctrl+C` kullanın.

## Kontroller

| Tuş | Ne yapar |
|---|---|
| WASD / ok tuşları | Yürü |
| Fare | Bak |
| E | Eşya al, kapı, sokakta komşuyla konuş |
| B | Çanta |
| T | Telefon |
| C | Artçıda ve eğilen direkte çömel |
| V | Sokakta kamerayı değiştir |
| Shift | Sokakta koş |
| Esc | Duraklat |

## Kaynaklar

Hazırlık bilgisi ve karar metinleri resmi AFAD ve e-Devlet sayfalarından gelir. Metinler `content/` klasöründedir.

Şarjın %15 ile başlaması, 100 puan, sokak düzeni ve hasar görüntüsü oyun tasarımıdır. Bunlar AFAD önerisi değildir.

Oyunda gerçek ev adresi, apartman adı, kapı numarası veya gerçek sokak adı yoktur.

## Ders

Web Tasarımı ve Programlama dersi öğrenci projesi — Batuhan Akdağ.
