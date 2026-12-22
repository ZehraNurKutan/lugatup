# LugatUp

Duolingo temposunda eski kelimeleri öğreten web uygulaması. Kelime kaynağı `data/kelime_anlam_duzeltilmis.json` dosyasıdır.

## Özellikler

- Öğrenme yolu, üniteler ve kilitli dersler
- Anlam seçme, kelime seçme, yazma, doğru/yanlış, dinleme ve eşleştirme
- Can, XP, seri, elmas ve günlük hedef
- Zayıf kelimeler için pratik
- Aranabilir sözlük
- İlerleme tarayıcıda saklanır

## Kurulum

```bash
npm install
npm run prepare-data
npm run dev
```

Uygulama varsayılan olarak `http://localhost:5173` adresinde açılır.

## Veri

Ham sözlük `data/kelime_anlam_duzeltilmis.json` içindedir. `npm run prepare-data` bu listeyi öğrenmeye uygun kısa maddelere ayırır ve `public/data/words.json` dosyasını üretir.

## Komutlar

- `npm run dev` geliştirme sunucusu
- `npm run build` üretim derlemesi
- `npm run preview` derlemeyi önizleme
