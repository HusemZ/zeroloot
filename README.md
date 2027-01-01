# ZeroLoot

Steam, Epic Games ve GOG'da ücretsiz dağıtılan oyunları kütüphanene ekleyen Chrome/Edge/Brave eklentisi.

## Kurulum

1. `chrome://extensions` sayfasını aç ve **Geliştirici modu**nu etkinleştir.
2. **Paketlenmemiş öğe yükle** ile `extension` klasörünü seç.
3. Açılan karşılama sayfasında onay ver. Onaydan önce hiçbir şey çalışmaz.
4. Aynı tarayıcıda Steam, Epic Games ve GOG hesaplarına giriş yap.

Eklenti tarayıcı açılınca ve 6 saatte bir kontrol eder (ayarlardan kapatılabilir). Dil ilk kurulumda tarayıcıdan alınır, ayarlardan değiştirilir. Steam ve GOG oyunlarını sekme açmadan ekler. Epic oyunlarını kısa süreli bir arka plan sekmesinde ekler.

## Davranış

- Steam: yalnızca %100 indirimli (kalıcı) oyunlar eklenir. Ek içerikler de denenir; Steam ana oyunu şart koşuyorsa atlanır.
- Epic: düğmede tam olarak "Get" yazmalı. Ödeme ekranında ya ücretsiz oyunlara özgü "Add to library" düğmesi olmalı ya da toplam 0 olmalı. Ücretli bir toplam görünürse işlem durur.
- GOG: aynı anda tek bir hediye oyun olur. Hediyeyi almak GOG'un tanıtım e-postalarına kaydolmana yol açabilir; GOG hesap ayarlarından kapatabilirsin.
- Robot doğrulaması çıkarsa sekme kapanır ve bildirim gelir; bildirime tıklayınca oyun sayfası açılır. Tamamlanmayan oyun yaklaşık bir gün sonra yeniden denenir.

## Test

`npm test`

## Yayımlama

`npm run package` mağazaya yüklenecek ZIP dosyasını `dist` klasöründe oluşturur. Mağaza metinleri, görseller ve gizlilik politikası `store` klasöründedir.
