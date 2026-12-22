# LugatUp

Duolingo temposunda eski kelimeleri öğreten web uygulaması. Kelime kaynağı `data/kelime_anlam_duzeltilmis.json` dosyasıdır.

## Özellikler

- Öğrenme yolu, üniteler ve kilitli dersler
- Anlam seçme, kelime seçme, yazma, doğru/yanlış, dinleme ve eşleştirme
- Can, XP, seri, elmas ve günlük hedef
- Zayıf kelimeler için pratik
- Aranabilir sözlük
- İlerleme tarayıcıda saklanır
- Günlük ezber kelimeleri kayıtlı e-posta adresine gönderilir

## Kurulum

```bash
npm install
npm run prepare-data
npm run dev
```

Uygulama varsayılan olarak `http://localhost:5173` adresinde açılır. `npm run dev` hem arayüzü hem de günlük mail sunucusunu başlatır.

## Günlük e-posta

1. `.env.example` dosyasını `.env` olarak kopyala.
2. SMTP bilgilerini yaz. Gmail için uygulama şifresi gerekir.
3. Profil veya karşılama ekranından e-posta adresini kaydet.
4. Sunucu her gün `DAILY_EMAIL_HOUR` saatinden sonra listeyi gönderir.

SMTP yoksa uygulama listeyi hazırlar ve önizleme üretir; gerçek gelen kutusuna düşmesi için SMTP gerekir.

## Veri

Ham sözlük `data/kelime_anlam_duzeltilmis.json` içindedir. `npm run prepare-data` bu listeyi öğrenmeye uygun kısa maddelere ayırır ve `public/data/words.json` dosyasını üretir.

## Komutlar

- `npm run dev` geliştirme sunucusu
- `npm run build` üretim derlemesi
- `npm run preview` derlemeyi önizleme
