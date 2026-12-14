import { Metadata } from 'next'
import { getBooks } from '@/lib/db'
import PageShell from '@/components/page-shell'
import BookList from './book-list'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Kitap Tavsiyeleri · Tuna Taşmaz',
  description: 'Okuduğum ve tavsiye ettiğim kitaplar',
}

export default async function BooksPage() {
  const { data: books, error } = await getBooks()
  if (error) console.error('Error fetching books:', error)

  return (
    <PageShell
      current="/kitap-tavsiyeleri"
      title="Kitap Tavsiyeleri"
      intro={
        <>
          <p>Okuduğum ya da okuma listemde olan kitapları burada listeliyorum.</p>
          <p className="italic text-gray-900">Keyifli okumalar...</p>
        </>
      }
    >
      {error ? (
        <p className="text-gray-600">Kitaplar yüklenirken bir hata oluştu.</p>
      ) : !books || books.length === 0 ? (
        <p className="text-gray-600">Henüz kitap tavsiyesi eklenmemiş.</p>
      ) : (
        <BookList books={books} />
      )}
    </PageShell>
  )
}
