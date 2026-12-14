export type ProjectLink = {
  label: string
  href: string
  /** store: indirme linki (siyah dolu) · site: web sitesi (çerçeveli) */
  kind: 'store' | 'site'
}

export type ProjectItem = {
  name: string
  group: string
  status: 'live' | 'test' | 'soon' | 'dev'
  statusLabel: string
  image: string
  links: ProjectLink[]
}

export type Project = {
  name: string
  href: string
  domain: string
  logo: string
  tagline: string
  desc?: string
  /** Haritadaki sembol: app = uygulama, web = web ürünü, studio = oyun stüdyosu */
  type: 'app' | 'web' | 'studio'
  /** 16:9 ürün görseli (640×360) */
  shot: string
  /** Ürünün şu anki durumu */
  stage: 'live' | 'soon'
  /** Senin bu üründeki rolün */
  role: string
  links: ProjectLink[]
  items?: ProjectItem[]
}

const APP_STORE_IZ = 'https://apps.apple.com/app/id6795542625'
const PLAY_STORE_IZ = 'https://play.google.com/store/apps/details?id=com.izlabs.iz'

export const projects: Project[] = [
  {
    name: 'iz',
    stage: 'live',
    role: 'Kurucu ortak',
    type: 'app',
    shot: '/image/shots/iz.webp',
    href: 'https://iz.city',
    domain: 'iz.city',
    logo: '/image/iz/iz-logo-dark.png',
    tagline: 'iz bırakıyoruz, anı biriktiriyoruz!',
    desc: 'Bir fotoğraf, bir şarkı belki bir cümle. Tam o anda bulunduğun yere bir iz bırak.',
    links: [
      { label: 'App Store', href: APP_STORE_IZ, kind: 'store' },
      { label: 'Google Play', href: PLAY_STORE_IZ, kind: 'store' },
      { label: 'iz.city', href: 'https://iz.city', kind: 'site' },
    ],
  },
  {
    name: 'connect:list',
    stage: 'soon',
    role: 'Kurucu ortak',
    type: 'app',
    shot: '/image/shots/connectlist.webp',
    href: 'https://connectlist.me',
    domain: 'connectlist.me',
    logo: '/image/logos/connectlist.png',
    tagline: 'Sevdiğin her şey, tek bir yerde.',
    desc: 'Film, dizi, kitap, müzik, oyun, podcast, mekân ve daha fazlası. Zevkini listele, arkadaşlarınla paylaş, AI ile sana göre olanı keşfet.',
    links: [{ label: 'connectlist.me', href: 'https://connectlist.me', kind: 'site' }],
  },
  {
    name: 'hi:lumi',
    stage: 'live',
    role: 'Kurucu ortak',
    type: 'web',
    shot: '/image/shots/hilumi.webp',
    href: 'https://hilumi.me',
    domain: 'hilumi.me',
    logo: '/image/logos/hilumi.png',
    tagline: 'Her harfte bir ışık.',
    desc: 'Sakin bir yazı masası ve yazılarını okuyan, ışık bırakan bir topluluk.',
    links: [{ label: 'hilumi.me', href: 'https://hilumi.me', kind: 'site' }],
  },
  {
    name: 'Kepp',
    stage: 'live',
    role: 'Kurucu ortak',
    type: 'app',
    shot: '/image/shots/kepp.webp',
    href: 'https://kepp.social',
    domain: 'kepp.social',
    logo: '/image/logos/kepp.png',
    tagline: 'Bizi biz yapan şeyleri biriktirmek.',
    desc: 'Kitapları, filmleri, videoları ve yazıları özel bir kütüphaneye kaydet; en iyilerini takip edilebilir seçkilere dönüştür.',
    links: [
      {
        label: 'App Store',
        href: 'https://apps.apple.com/us/app/kepp-all-your-social-media/id6781835563',
        kind: 'store',
      },
      {
        label: 'Google Play',
        href: 'https://play.google.com/store/apps/details?id=social.kepp.app',
        kind: 'store',
      },
      { label: 'Web uygulaması', href: 'https://app.kepp.social', kind: 'site' },
    ],
  },
  {
    name: 'Synora Games',
    stage: 'live',
    role: 'Kurucu ortak',
    type: 'studio',
    shot: '/image/shots/synora.webp',
    href: 'https://synoragames.com',
    domain: 'synoragames.com',
    logo: '/image/logos/synora.png',
    tagline: 'Eski bir ruhla, yeni dünyalara.',
    links: [{ label: 'synoragames.com', href: 'https://synoragames.com', kind: 'site' }],
    items: [
      {
        name: 'Mahalle Rafları',
        group: 'mobil',
        status: 'live',
        statusLabel: 'yayında',
        image: '/image/synora/mahalle-raflari.webp',
        links: [
          { label: 'App Store', href: 'https://apps.apple.com/tr/app/id6835830047', kind: 'store' },
          {
            label: 'Google Play',
            href: 'https://play.google.com/store/apps/details?id=com.synoragames.mahalleraflari',
            kind: 'store',
          },
        ],
      },
      {
        name: 'Lumicrush',
        group: 'mobil',
        status: 'soon',
        statusLabel: 'yakında',
        image: '/image/synora/lumicrush.webp',
        links: [{ label: 'Sayfa', href: 'https://synoragames.com/games/lumicrush/', kind: 'site' }],
      },
      {
        name: 'LumiVita',
        group: 'mobil',
        status: 'soon',
        statusLabel: 'yakında',
        image: '/image/synora/lumivita.webp',
        links: [{ label: 'Sayfa', href: 'https://synoragames.com/games/lumivita/', kind: 'site' }],
      },
      {
        name: 'lumiWords',
        group: 'mobil',
        status: 'soon',
        statusLabel: 'yakında',
        image: '/image/synora/lumiwords.webp',
        links: [{ label: 'Sayfa', href: 'https://synoragames.com/games/lumiwords/', kind: 'site' }],
      },
      {
        name: 'Notions at Command',
        group: 'pc',
        status: 'dev',
        statusLabel: 'yapımda',
        image: '/image/synora/notions-at-command.webp',
        links: [
          { label: 'Sayfa', href: 'https://synoragames.com/games/notions-at-command/', kind: 'site' },
        ],
      },
      {
        name: 'Ribat',
        group: 'pc',
        status: 'dev',
        statusLabel: 'yapımda',
        image: '/image/synora/ribat.webp',
        links: [{ label: 'Sayfa', href: 'https://synoragames.com/games/ribat/', kind: 'site' }],
      },
    ],
  },
  {
    name: 'Oyuppi',
    stage: 'live',
    role: 'Kurucu ortak',
    type: 'web',
    shot: '/image/shots/oyuppi.webp',
    href: 'https://oyuppi.com',
    domain: 'oyuppi.com',
    logo: '/image/logos/oyuppi.png',
    tagline: 'Çocuk etkinlikleri ve rezervasyon.',
    desc: '1–12 yaş çocuklar için İstanbul’daki oyun gruplarını, sanat, müzik ve hareket atölyelerini keşfet; uygun saati seç, yerini ücretsiz ayır.',
    links: [{ label: 'oyuppi.com', href: 'https://oyuppi.com', kind: 'site' }],
  },
]
