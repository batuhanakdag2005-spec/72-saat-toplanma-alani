# 72 Saat: Toplanma Alanı

**72 Saat: Toplanma Alanı**, İstanbul Çekmeköy'deki Taşdelen mahallesinde geçen kısa bir deprem hazırlık oyunudur. Oyunda deprem sonrası telefon şarjı %15 iken oyuncunun evden gerekli eşyaları toplayıp mahalle rotasını geçerek ailesinin bulunduğu toplanma alanına ulaşması hedeflenir.

## Nasıl Açılır?

Oyun ES modülleri (`<script type="module">`) kullandığı için `index.html` dosyasına doğrudan çift tıklamak (`file://`) tarayıcı güvenlik kuralları nedeniyle modülleri yüklemez. Bu yüzden oyunun yerel bir sunucu üzerinden açılması gerekir.

1. Proje klasöründe Windows PowerShell açın ve şu komutu çalıştırın:

```powershell
npx.cmd http-server -p 8000 -c-1
```

2. Tarayıcıda `http://localhost:8000` adresini açın.
3. Sunucuyu durdurmak için PowerShell penceresinde `Ctrl+C` tuşlarına basın.

## Proje Notu

Bu çalışma, **Web Tasarımı ve Programlama** dersi kapsamında hazırlanmış bir öğrenci projesidir.
