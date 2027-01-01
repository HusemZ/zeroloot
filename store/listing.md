# Chrome Web Store metinleri

Panelde ilgili alana kopyalanır. Kategori: **Games** (yoksa **Tools**). Varsayılan dil: **English**.

## Store listing: English

ZeroLoot finds the games that Steam, Epic Games and GOG give away for free and adds them to your library.

HOW IT WORKS
• Checks for new giveaways when your browser starts and every 6 hours, or whenever you press "Check now"
• Adds them using the accounts you are already signed in to
• Tells you when a game is added, or when a store needs you to finish a step yourself

WHAT TO EXPECT
• Steam: only games discounted by 100% that you keep. Free weekends are ignored
• Epic Games: the product page opens briefly in a background tab. If an order is not free, it is not placed
• GOG: the current giveaway, when there is one. Claiming it may sign you up for GOG's promotional emails, which you can turn off in your GOG account
• Security checks are never bypassed. You are notified so you can complete them

PRIVATE BY DESIGN
No account, no analytics, no ads. Your data stays in your browser.

Available in 12 languages. Each store can be turned off in the settings.

Stores may restrict automated actions on accounts, so use ZeroLoot at your own risk. ZeroLoot is an independent project and is not affiliated with, endorsed by or sponsored by Valve (Steam), Epic Games or GOG. All trademarks belong to their owners.

## Store listing: Türkçe

ZeroLoot; Steam, Epic Games ve GOG'un ücretsiz dağıttığı oyunları bulur ve kütüphanene ekler.

NASIL ÇALIŞIR?
• Tarayıcın açılınca, 6 saatte bir ve "Kontrol et"e bastığında yeni hediyelere bakar
• Oyunları zaten giriş yaptığın hesaplarla ekler
• Oyun eklenince veya bir adımı senin tamamlaman gerekince haber verir

NE BEKLEMELİSİN?
• Steam: yalnızca %100 indirimli, sende kalıcı olan oyunlar. Hafta sonu ücretsiz olanlar sayılmaz
• Epic Games: ürün sayfası kısa süreliğine arka plan sekmesinde açılır. Ücretsiz olmayan sipariş verilmez
• GOG: varsa o anki hediye oyun. Hediyeyi almak seni GOG'un tanıtım e-postalarına kaydedebilir; GOG hesabından kapatabilirsin
• Güvenlik doğrulamaları atlatılmaz. Tamamlaman için sana bildirim gelir

GİZLİLİK
Üyelik, analiz ve reklam yok. Verilerin tarayıcında kalır.

12 dilde kullanılabilir. Her mağaza ayarlardan kapatılabilir.

Mağazalar hesaplarda otomatik işlemleri kısıtlayabilir, kullanım riski sana aittir. ZeroLoot bağımsız bir projedir; Valve (Steam), Epic Games veya GOG ile bağlantısı yoktur, onlar tarafından desteklenmez. Tüm markalar sahiplerine aittir.

## Privacy sekmesi (İngilizce doldurulur)

**Single purpose:** Adds games that Steam, Epic Games and GOG give away for free to the user's own library.

| İzin | Gerekçe |
|---|---|
| alarms | Runs the check for new giveaways when the browser starts and every 6 hours. |
| notifications | Tells the user when a game was added, or when a store needs them to sign in or finish a step. |
| scripting | Runs the packaged script epic-step.js in the Epic Games tab the extension opens, to press "Get" and "Add to library" after confirming the order is free. |
| storage | Saves settings, consent and the list of giveaways found, on the user's device. |
| store.steampowered.com | Reads current 100% discounts, checks whether the user owns them, and sends the "Add to Account" request. |
| *.epicgames.com | Reads the free games list and completes the free checkout in the product tab. The checkout and list use different subdomains. |
| www.gog.com | Reads the giveaway banner and sends the claim request. |

**Remote code:** No, I am not using remote code.

**Data usage:** Panel tanımlarına göre seç. Önerim, temkinli davranıp **Authentication information** (Steam oturum kimliği okunup yine Steam'e gönderiliyor), **Location** (Epic'in bildirdiği ülke) ve **Website content** kutularını işaretlemek. Üç onay cümlesini de işaretle.

**Privacy policy URL:** `privacy-policy.html` dosyasının yayımlandığı adres.

## Test instructions

Sign in to Steam, Epic Games or GOG in the same browser. Install ZeroLoot and press "Agree and start" on the welcome page. The popup lists the current giveaways. Without a signed-in account, games show "Waiting for sign-in".
