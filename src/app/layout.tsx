import '@fontsource-variable/geist'
import '@fontsource-variable/geist/wght-italic.css'
import '@fontsource-variable/geist-mono'
import './globals.css'
import Header from '@/components/header'
import Footer from '@/components/footer'
import CookieNotice from '@/components/cookie-notice'

export const metadata = {
  metadataBase: new URL('https://www.tunatasmaz.com'),
  title: 'Tuna Taşmaz · Girişimci',
  description: 'Girişimci. iz, connect:list, hi:lumi, Kepp, Synora Games ve Oyuppi’nin kurucu ortağı.',
  verification: {
    google: 'rBbPEmXXfBoWbbJKfzQUGfZ71mjYK15oxQ5zqxxqnIg',
  },
  icons: {
    icon: [
      {
        url: '/image/favicon.png',
        type: 'image/png',
      }
    ]
  },
  openGraph: {
    title: 'Tuna Taşmaz · Girişimci',
    description: 'Girişimci. iz, connect:list, hi:lumi, Kepp, Synora Games ve Oyuppi’nin kurucu ortağı.',
    url: 'https://www.tunatasmaz.com',
    siteName: 'Tuna Taşmaz',
    images: [
      {
        url: '/image/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Tuna Taşmaz',
      },
    ],
    locale: 'tr_TR',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Tuna Taşmaz · Girişimci',
    description: 'Girişimci. iz, connect:list, hi:lumi, Kepp, Synora Games ve Oyuppi’nin kurucu ortağı.',
    images: ['/image/og-image.jpg'],
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <head>
        {/* Google tag (gtag.js) */}
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('consent', 'default', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', wait_for_update: 500 });
try { if (localStorage.getItem('tt-consent') === 'granted') gtag('consent', 'update', { analytics_storage: 'granted' }); } catch (e) {}
gtag('js', new Date());
gtag('config', 'G-5EVD4JYW81');`,
          }}
        />
        <script async src="https://www.googletagmanager.com/gtag/js?id=G-5EVD4JYW81" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Person',
              name: 'Tuna Taşmaz',
              url: 'https://tunatasmaz.com',
              sameAs: [
                'https://instagram.com/tunatasmaz',
                'https://twitter.com/tunatasmaz',
                'https://linkedin.com/in/tunatasmaz',
                'https://unsplash.com/@tunatasmaz'
              ],
              jobTitle: 'Girişimci',
              description: 'Girişimci; iz ve Connectlist başta olmak üzere altı ürünün kurucu ortağı.',
              knowsAbout: ['Girişimcilik', 'Ürün Tasarımı', 'Proje Yönetimi', 'Mobil Uygulama']
            })
          }}
        />
      </head>
      <body className="bg-white text-gray-900 antialiased min-h-screen flex flex-col" suppressHydrationWarning>
        <Header />
        <main className="flex-1">
          {children}
        </main>
        <Footer />
        <CookieNotice />
      </body>
    </html>
  )
}
