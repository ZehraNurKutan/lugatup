# LugatUp

Duolingo temposunda eski kelimeleri öğreten mobil uygulama. Kelime kaynağı `data/kelime_anlam_duzeltilmis.json` dosyasıdır.

Uygulama Android ve iPhone için Capacitor ile paketlenir. Mağaza adımları `STORE.md` içindedir.

## Özellikler

- Öğrenme yolu, üniteler ve kilitli dersler
- Anlam seçme, kelime seçme, yazma, doğru/yanlış, dinleme ve eşleştirme
- Can, XP, seri, elmas ve günlük hedef
- Zayıf kelimeler için pratik
- Aranabilir sözlük
- İlerleme cihazda saklanır
- Günlük ezber kelimeleri profilde görünür; mail için isteğe bağlı sunucu vardır

## Kurulum

```bash
npm install
npm run prepare-data
npm run dev
```

Geliştirme sırasında arayüz tarayıcıda da açılır. Asıl hedef telefon uygulamasıdır.

## Mobil derleme

```bash
npm run build:mobile
```

Android debug APK:

```bash
cd android
.\gradlew.bat assembleDebug
```

iOS projesi bu klasörde durur; derlemek için Mac ve Xcode gerekir.

## Günlük e-posta

1. `.env.example` dosyasını `.env` olarak kopyala.
2. SMTP bilgilerini yaz. Gmail için uygulama şifresi gerekir.
3. Profil veya karşılama ekranından e-posta adresini kaydet.
4. Sunucu her gün `DAILY_EMAIL_HOUR` saatinden sonra listeyi gönderir.

Telefonda mail sunucusu yoksa bugünün kelimeleri uygulama içinde gösterilir.

## Veri

Ham sözlük `data/kelime_anlam_duzeltilmis.json` içindedir. `npm run prepare-data` bu listeyi öğrenmeye uygun kısa maddelere ayırır ve `public/data/words.json` dosyasını üretir.

## Komutlar

- `npm run dev` geliştirme sunucusu
- `npm run build` web derlemesi
- `npm run build:mobile` derle ve native projelere kopyala
- `npm run android` Android Studio'yu aç
- `npm run ios` Xcode'u aç
