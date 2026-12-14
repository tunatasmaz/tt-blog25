'use client'

import { useState } from 'react'

interface Book {
  id: number
  title: string
  author: string
  description?: string
}

/** Kitaplar: ince çizgili bir dizin; açıklaması olanlar yerinde açılır */
export default function BookList({ books }: { books: Book[] }) {
  const [open, setOpen] = useState<number | null>(null)

  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-gray-400">
        <span>okuma listesi</span>
        <span>{books.length} kitap</span>
      </div>
      <ul className="border-t border-gray-900">
        {books.map((book, i) => {
          const isOpen = open === book.id
          const hasDesc = Boolean(book.description)
          return (
            <li
              key={book.id}
              className="animate-rise border-b border-gray-200 motion-reduce:animate-none"
              style={{ animationDelay: `${200 + Math.min(i, 14) * 45}ms` }}
            >
              <button
                type="button"
                disabled={!hasDesc}
                aria-expanded={hasDesc ? isOpen : undefined}
                onClick={() => setOpen(isOpen ? null : book.id)}
                className="group flex w-full items-baseline justify-between gap-6 py-3.5 text-left disabled:cursor-default"
              >
                <span className="min-w-0">
                  <span className="block text-lg font-medium leading-tight tracking-tight transition-transform duration-300 group-enabled:group-hover:translate-x-1 md:text-xl">
                    {book.title}
                  </span>
                  <span className="mt-1 block font-mono text-[10px] uppercase tracking-[0.16em] text-gray-400">
                    {book.author}
                  </span>
                </span>
                {hasDesc && (
                  <span
                    aria-hidden
                    className={`shrink-0 font-mono text-xs text-gray-400 transition-transform duration-300 group-hover:text-gray-900 ${
                      isOpen ? 'rotate-45 text-gray-900' : ''
                    }`}
                  >
                    +
                  </span>
                )}
              </button>
              {hasDesc && (
                <div
                  className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.2,0.7,0.2,1)] ${
                    isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="max-w-xl pb-4 text-[15px] italic leading-relaxed text-gray-600">{book.description}</p>
                  </div>
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
