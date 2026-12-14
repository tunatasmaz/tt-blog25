import type { MetadataRoute } from 'next'

const BASE = 'https://www.tunatasmaz.com'

// Sitede görünen (menüden ulaşılan) sayfalar
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date()
  return [
    { url: `${BASE}/`, lastModified: now, changeFrequency: 'monthly', priority: 1 },
    { url: `${BASE}/kitap-tavsiyeleri`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${BASE}/siir-kitabi`, lastModified: now, changeFrequency: 'yearly', priority: 0.5 },
  ]
}
