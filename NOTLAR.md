# Proje Notları (tt-blog25)

Son güncelleme: 20 Ekim 2026
Site: https://www.tunatasmaz.com · Repo: `tunatasmaz/tt-blog25` · Dal: `master`

## Proje
Next.js (App Router) + Tailwind + Supabase. Kişisel site. Barındırma **Vercel** (Netlify değil).
Yerelde çalıştırma: `npm install` → `npm run dev` → http://localhost:3000

> `.env.local` GitHub'da yok. Supabase ve Unsplash anahtarlarını Vercel
> (Settings → Environment Variables) ve Supabase panelinden alıp elle oluştur.
> Bu dosyaya anahtar yazma, repo herkese açık.

## Yapılanlar
**Anasayfa (`src/app/page.tsx`)**
- Tek ekrana sığan, kaydırma gerektirmeyen minimal düzen. Solda kimlik, sağda projeler.
- Kimlik: Tuna Taşmaz · Girişimci · İstanbul (italik, soluk) + yeni motto.
- **iz.** öne çıkarıldı (canlı: nabız atan nokta, App Store / Google Play butonları).
  Slogan: "iz bırakıyoruz, anı biriktiriyoruz!"
- **connect:list** bilerek silik ("yakında"). Açıldığında koddaki stilini güçlendir.
- Hakkımda sayfasıyla birleştirildi; `/hakkimda` → `/` kalıcı yönlendirme (`next.config.js`).
- Makaleler ve Portfolyo menüden/anasayfadan gizlendi. Sayfalar, veriler ve admin paneli duruyor,
  `/portfolyo` ve `/[makale-slug]` adresleri hâlâ doğrudan açılıyor.
- Header menüsü: Kitap Tavsiyeleri, Bir ki cümle Şiir Kitabı.
- Footer: Instagram eklendi (instagram.com/tunatasmaz). Footer tüm sayfalarda ortak.

**Teknik**
- Next.js 15.1.7 → **15.5.27**. Sebep: Vercel, güvenlik açıklı sürümü derlemeyi reddediyordu.
- Kullanılmayan Google Fonts (Inter) yüklemesi kaldırıldı. Production derlemesi Google'dan
  font indirirken aralıklı düşüyordu. `body` zaten Arial.
- `suppressHydrationWarning` (`html`/`body`): tarayıcı eklentisi (T-Soft DevTools) kaynaklı uyarı.
- **Google Search Console:** meta etiketi (`layout.tsx` → `verification.google`) ve
  `public/google85944f882a9c186b.html` doğrulama dosyası. Dosyayı silme.
- **Google Analytics:** gtag `G-5EVD4JYW81`, `layout.tsx` `<head>` içinde.

## Yayın nasıl yapılıyor (önemli)
`master` push'u Vercel'de **Preview** olarak derleniyor, canlıya otomatik çıkmıyor.
Canlıya almak için: Vercel → Deployments → en üstteki **Ready** satırın **⋯ → Promote to Production**.
Sonra canlıyı kontrol et.

## Açık işler
1. En son derlemeyi Production'a al, canlıda şunları doğrula:
   `/google85944f882a9c186b.html` (200), anasayfada Analytics ve Search Console etiketi.
2. Search Console'da (mülk: `https://www.tunatasmaz.com/`) **Doğrula**'ya bas.
3. Vercel → Settings → Environments → Production → Branch Tracking: Production Branch'i `master` yap.
4. Sayfa başlığı ve paylaşım görselini güncelle: `layout.tsx` metadata ve JSON-LD hâlâ
   "Product Designer", `public/image/og-image.jpg` eski.
5. Çerez/izin bildirimi (Analytics için, AEA/KVKK, isteğe bağlı).
6. Hakkımda/anasayfa metninde "Hiç bir" ve "hala" yazımı (hiçbir, hâlâ) için karar.
7. Repo temizliği: takipsiz `tt-blog25-main/` (kopya proje), `_claude_tmp/`, `siteyi-ac.bat`, `.claude/`.
8. Eski teknik borçlar: `/admin/portfolio/*` middleware korumasında değil, makale/portfolyo içeriği
   `dangerouslySetInnerHTML` ile temizlenmeden basılıyor, `@supabase/auth-helpers-nextjs` eski,
   `next.config.js`'de `ignoreBuildErrors` açık, `src/types.ts` ile `src/types/index.ts` çakışıyor.

## Bilmen gerekenler
- `main` dalı eski ve ayrışmış (27 commit geride). Ona push/merge yapma.
- iz hakkında bilgiler (açıklama, mağaza linkleri) https://iz.city sitesinden alındı:
  App Store `id6795542625`, Google Play `com.izlabs.iz`.
- Connectlist (connectlist.me) şu an "çok yakında" sayfası. Ortak: Alperen Eser.
