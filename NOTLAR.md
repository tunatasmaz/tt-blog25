# Proje Notları (tt-blog25)

Son güncelleme: 14 Aralık 2026
Site: https://www.tunatasmaz.com · Repo: `tunatasmaz/tt-blog25` · Dal: `master`

## Proje
Next.js 15.5 (App Router) + Tailwind 3 + Supabase. Kişisel site. Barındırma **Vercel**.
Yerelde çalıştırma: `npm install` → `npm run dev` → http://localhost:3000

> `.env.local` GitHub'da yok. Supabase ve Unsplash anahtarlarını Vercel
> (Settings → Environment Variables) ve Supabase panelinden alıp elle oluştur.
> Bu dosyaya anahtar yazma, repo herkese açık.

## Sayfalar
| Adres | Ne | Dosya |
|---|---|---|
| `/` | **Yol haritası**: projeler bir haritadaki duraklar | `src/app/page.tsx` → `src/components/route-map.tsx` |
| `/kitap-tavsiyeleri` | Kitap listesi (Supabase `books`) | `src/app/kitap-tavsiyeleri/` |
| `/siir-kitabi` | Bir ki cümle (2015), kapak + PDF | `src/app/siir-kitabi/page.tsx` |
| `/sitemap.xml` | Site haritası (3 sayfa) | `src/app/sitemap.ts` |
| `/hakkimda`, `/index2` | Kalıcı yönlendirme → `/` | `next.config.js` |

Makaleler (`/[slug]`) ve Portfolyo (`/portfolyo`) gizli: hiçbir yerden linklenmiyor ama adresleri açık.
Admin paneli (`/admin`) ve veriler olduğu gibi duruyor; bu sayfalar eski menü ve footer'ı kullanıyor.

## Tasarım
- **Dil:** siyah beyaz, sade. Yazı tipi Geist, küçük etiketler Geist Mono (fontsource ile yerel;
  Google Fonts kullanılmıyor, çünkü Vercel derlemesini düşürüyordu).
- **Arka plan:** silik topografik harita çizgileri, imlece tepki veriyor
  (`src/components/contour-background.tsx`). "Hareketi azalt" ayarında sabit.
- **Künye** (solda): isim, Girişimci, motto, "ayrıca" listesi (kitap, şiir, iletişim) ve sosyal linkler.
  Motto metni bilerek olduğu gibi ("denemden", "Hiç bir", "hala").
- **Ana sayfa haritası:**
  - Yol mottonun bittiği yerden başlıyor, durakları sırayla dolaşıyor, ekranın dışına devam ediyor.
  - Yol ve yürüyen nokta etiketlerin altında kesiliyor (SVG maskesi), yazının üstünden geçmiyor.
  - Durağın üzerine gelince ürün ekranı polaroid olarak çıkıyor. Tıklayınca kart açılıyor:
    ürün görseli, kurucu ortak rolü, yayında/yakında, linkler, önceki/sonraki durak. Esc ile kapanıyor.
  - Açılışta duraklar, yol çizilip onlara vardığı anda beliriyor.
  - 1200 px altı (tablet, telefon): dikey düzen; künye üstte, yol aşağı iniyor, kart alttan açılıyor.
- **Alt sayfalar** ortak iskeleti kullanıyor: `src/components/page-shell.tsx`.
- Ana sayfada ve alt sayfalarda eski header/footer gizli (`src/lib/site.ts` → `BARE_PATHS`).

## Projeler (hepsinde rol: Kurucu ortak)
Veri tek dosyada: `src/lib/projects.ts`. Logolar `public/image/logos/`, ürün görselleri
`public/image/shots/` (640×360 webp), Synora oyun kapakları `public/image/synora/`.

| Proje | Durum | Adres |
|---|---|---|
| iz | yayında | iz.city (App Store `id6795542625`, Google Play `com.izlabs.iz`) |
| connect:list | **yakında** | connectlist.me |
| hi:lumi | yayında | hilumi.me |
| Kepp | yayında | kepp.social |
| Synora Games | yayında | synoragames.com (6 oyun) |
| Oyuppi | yayında | oyuppi.com |

**Yeni proje eklemek:** `projects.ts`'e kayıt ekle, `route-map.tsx` içindeki `STOPS` dizisine
haritadaki yerini (genişlik, yükseklik oranı) ekle. connect:list yayına girince `stage: 'live'` yap.

## Google
- **Search Console:** mülk `https://www.tunatasmaz.com/` (tunatasmaz@gmail.com). Doğrulandı,
  yöntem HTML dosyası: `public/google85944f882a9c186b.html`. **Dosyayı silme.**
  Site haritası gönderildi, durum "Başarılı".
- **Analytics:** `G-5EVD4JYW81`, `layout.tsx` `<head>` içinde.
- **Çerez bildirimi:** Google Consent Mode v2. Analytics varsayılan "reddedildi" başlıyor;
  ziyaretçi seçimi `localStorage` `tt-consent` anahtarında (`src/components/cookie-notice.tsx`).
- Paylaşım bilgileri: başlık "Tuna Taşmaz · Girişimci", `metadataBase` www adresi,
  görsel `public/image/og-image.jpg` ("Tt." logosu).

## Yayın nasıl yapılıyor (önemli)
1. Değişiklikleri `master`'a push et.
2. Vercel Branch Tracking şu an `main` olduğu için `master` push'u **Preview** olarak derleniyor.
   Canlıya almak için: Vercel → Deployments → en üstteki **Ready** satır → **⋯ → Promote to Production**.
3. Canlıyı kontrol et.

Kalıcı çözüm: Vercel → Settings → Environments → Production → Branch Tracking alanına
`master` yaz, **Save**. Sonra her `master` push'u otomatik canlıya çıkar.

## Açık işler (isteğe bağlı)
1. Vercel Branch Tracking'i `master` yap (yukarıda).
2. Gizli sayfalar: `/portfolyo` ve makale adreslerini istenirse `/`'a yönlendir.
3. Teknik borçlar:
   - `/admin/portfolio/*` middleware korumasında değil.
   - Makale/portfolyo içeriği `dangerouslySetInnerHTML` ile temizlenmeden basılıyor.
   - `@supabase/auth-helpers-nextjs` eski (yerine `@supabase/ssr`).
   - `next.config.js`'de `ignoreBuildErrors` açık.
   - `src/types.ts` ile `src/types/index.ts` çakışıyor.
4. Repo temizliği: takipsiz `tt-blog25-main/` (kopya proje), `_claude_tmp/`, `siteyi-ac.bat`, `.claude/`.

## Bilmen gerekenler
- `main` dalı eski ve ayrışmış. Ona push/merge yapma.
- Commit'e girmeyecekler: `.claude/`, `_claude_tmp/`, `siteyi-ac.bat`, `tt-blog25-main/`.
- Yayından önce `npm run build` ile dene (dev sunucusu açıkken çalıştırma, `.next`'i bozar).
