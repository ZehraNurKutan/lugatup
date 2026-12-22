# LugatUp mağaza yayını

Uygulama kimliği: `com.lugatup.app`  
Görünen ad: `LugatUp`

Bu bilgisayarda Android debug paketi üretilebilir. App Store paketi için Mac ve Xcode gerekir. Mağazaya yükleme, senin geliştirici hesapların ve imza anahtarların olmadan yapılamaz.

## Android / Google Play

1. [Google Play Console](https://play.google.com/console) hesabı aç.
2. Yayın anahtarı oluştur:

```bash
keytool -genkey -v -keystore lugatup-release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias lugatup
```

3. `android/keystore.properties` dosyasına şunları yaz (bu dosyayı git'e ekleme):

```
storeFile=../lugatup-release.jks
storePassword=...
keyAlias=lugatup
keyPassword=...
```

4. `android/app/build.gradle` içine release imzasını bağla.
5. Paketi üret:

```bash
npm run build:mobile
cd android
.\gradlew.bat bundleRelease
```

6. Play Console'da yeni uygulama oluştur, `app-release.aab` dosyasını yükle.
7. Gizlilik politikası adresi olarak `privacy.html` sayfasını yayınla.
8. Ekran görüntüleri, kısa açıklama ve içerik derecelendirmesini doldur.

## iPhone / App Store

1. Mac üzerinde Xcode kur.
2. [Apple Developer](https://developer.apple.com) hesabı aç.
3. Bu projeyi Mac'e alıp şunu çalıştır:

```bash
npm install
npm run build:mobile
npx cap open ios
```

4. Xcode'da Team seç, Bundle ID'yi `com.lugatup.app` yap.
5. Archive alıp App Store Connect'e yükle.
6. Gizlilik politikası, yaş sınırı ve ekran görüntülerini ekle.

## Bu bilgisayarda deneme

```bash
npm run build:mobile
cd android
.\gradlew.bat assembleDebug
```

Çıkan dosya: `android/app/build/outputs/apk/debug/app-debug.apk`

Telefona USB ile bağlayıp Android Studio veya `adb install` ile kurabilirsin.
