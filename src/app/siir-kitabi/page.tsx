import { Metadata } from 'next'
import Image from 'next/image'
import PageShell from '@/components/page-shell'

export const metadata: Metadata = {
  title: 'Bir ki cümle Şiir Kitabı · Tuna Taşmaz',
  description: 'Yazdığım şiirler ve düşünceler',
}

const PDF = '/pdf/bir-ki-cumle-kitap.pdf'

export default function PoemsPage() {
  return (
    <PageShell
      current="/siir-kitabi"
      title="Bir ki cümle"
      intro={
        <>
          <p>2015 yılında çıkmış olan &lsquo;Bir Ki Cümle&rsquo; kitabımı kendi sitemde yayınlamaya karar verdim.</p>
          <p>22 yaşında iken hayallerimden birini gerçekleştirmiş oldum. Yıl 2024 ve hala yazmaya devam ediyorum.</p>
          <p>İkinci kitap için hala yazacak çok şey olduğunu düşünüyorum.</p>
          <p>
            Kitabı 2015 yılındaki aynı ruhla yani, kitap üzerindeki yazım hatalarıyla, basıma giden haliyle paylaşıyorum.
          </p>
          <p className="italic text-gray-900">Keyifli okumalar...</p>
        </>
      }
    >
      <div className="mb-2 flex items-baseline justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-gray-400">
        <span>şiir kitabı</span>
        <span>2015</span>
      </div>
      <div className="border-t border-gray-900 pt-8">
        <div className="flex flex-col items-start gap-8 sm:flex-row sm:items-end">
          {/* Kapak: haritadaki polaroid gibi hafif eğik */}
          <a
            href={PDF}
            target="_blank"
            rel="noopener noreferrer"
            className="group block w-56 shrink-0 animate-rise motion-reduce:animate-none"
            style={{ animationDelay: '250ms' }}
          >
            <span className="block rotate-[-2deg] bg-white p-1.5 pb-2 shadow-[0_12px_32px_-8px_rgba(0,0,0,0.3)] ring-1 ring-black/5 transition-transform duration-500 group-hover:rotate-0 group-hover:scale-[1.02]">
              <Image
                src="/image/bir-ki-cumle-kitap.jpg"
                alt="Bir Ki Cümle kitap kapağı"
                width={448}
                height={597}
                className="block aspect-[3/4] w-full object-cover"
                priority
              />
              <span className="mt-1.5 block text-center font-mono text-[8px] uppercase tracking-[0.18em] text-gray-400">
                bir ki cümle · 2015
              </span>
            </span>
          </a>

          <div className="animate-rise motion-reduce:animate-none" style={{ animationDelay: '350ms' }}>
            <div className="text-2xl font-medium leading-none tracking-tight">Bir ki cümle</div>
            <div className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-gray-400">Tuna Taşmaz · şiir</div>
            <div className="mt-5 flex flex-wrap gap-2">
              <a
                href={PDF}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-gray-900 px-3 py-1.5 text-[13px] font-medium text-white transition-colors hover:bg-gray-700"
              >
                <span aria-hidden>↗</span> kitabı oku
              </a>
              <a
                href={PDF}
                download
                className="inline-flex items-center gap-1.5 rounded-full border border-gray-300 px-3 py-1.5 text-[13px] font-medium text-gray-700 transition-colors hover:border-gray-900 hover:text-gray-900"
              >
                <span aria-hidden>↓</span> pdf indir
              </a>
            </div>
          </div>
        </div>

        {/* Masaüstünde kitap sayfada da okunabilir */}
        <div
          className="mt-12 hidden animate-rise border border-gray-900 bg-white shadow-[6px_6px_0_0_rgba(17,17,17,0.08)] motion-reduce:animate-none md:block"
          style={{ animationDelay: '450ms' }}
        >
          <iframe src={PDF} title="Bir ki cümle" className="block aspect-[1/1.3] w-full" style={{ border: 'none' }} />
        </div>
      </div>
    </PageShell>
  )
}
