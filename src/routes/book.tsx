import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { ArrowUpRight, BookOpen, ExternalLink, X } from 'lucide-react';
import { SiteLayout } from '@/components/site/Layout';
import { supabase } from '@/integrations/supabase/client';
import { seo } from '@/lib/seo';

export const Route = createFileRoute('/book')({
  head: () =>
    seo({
      path: '/book',
      title: 'Publication | Anmay Art',
      description: 'Read published books and PDFs by Anmay Saha.',
    }),
  component: BookPage,
});

type BookItem = {
  id: string;
  title: string;
  summary?: string | null;
  cover_image: string;
  pdf_url: string | null;
  pdf_name?: string | null;
};

function BookPage() {
  const [books, setBooks] = useState<BookItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [readerBook, setReaderBook] = useState<BookItem | null>(null);

  useEffect(() => {
    let active = true;
    const untypedSupabase = supabase as unknown as {
      from: (table: string) => {
        select: (columns: string) => {
          filter: (column: string, operator: string, value: string) => {
            order: (column: string, options: { ascending: boolean }) => Promise<{ data: unknown[] | null }>;
          };
        };
      };
    };

    untypedSupabase
      .from('books')
      .select('id, title, summary, cover_image, pdf_url, pdf_name')
      .filter('is_published', 'eq', 'true')
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (!active) return;
        setBooks((data ?? []) as unknown as BookItem[]);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <SiteLayout>
      <section className="bg-cream py-14 md:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-primary">Publication</p>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-ink">Books</h1>

          {loading ? (
            <p className="mt-8 text-sm text-muted-foreground">Loading books…</p>
          ) : books.length === 0 ? (
            <div className="mt-10 rounded-3xl border border-dashed border-forest-deep/20 bg-white p-12 text-center">
              <BookOpen className="mx-auto text-primary/60" size={32} />
              <p className="mt-3 text-sm text-muted-foreground">No books published yet.</p>
            </div>
          ) : (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {books.map((book) => (
                <button
                  key={book.id}
                  type="button"
                  onClick={() => book.pdf_url && setReaderBook(book)}
                  disabled={!book.pdf_url}
                  className="group flex flex-col overflow-hidden rounded-3xl border border-forest-deep/10 bg-white text-left shadow-sm transition hover:-translate-y-1 hover:shadow-lg disabled:cursor-default disabled:opacity-80"
                >
                  <div className="aspect-4/5 w-full overflow-hidden bg-stone">
                    <img
                      src={book.cover_image}
                      alt={book.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex w-full items-center justify-between gap-3 p-5">
                    <h2 className="font-serif text-xl font-semibold text-ink">{book.title}</h2>
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-cream text-forest-deep transition group-hover:bg-forest-deep group-hover:text-cream">
                      <ArrowUpRight size={18} />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {readerBook?.pdf_url && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={readerBook.title}
          className="fixed inset-0 z-50 flex flex-col bg-black/75 p-3 backdrop-blur-xs md:p-6"
        >
          <div className="mx-auto flex h-full w-full max-w-6xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between gap-4 border-b border-border px-4 py-3">
              <h2 className="truncate font-serif text-lg font-semibold text-ink">{readerBook.title}</h2>
              <div className="flex items-center gap-2">
                <a
                  href={readerBook.pdf_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-border px-3.5 py-1.5 text-xs font-semibold text-ink hover:bg-stone"
                >
                  <ExternalLink size={14} /> Open PDF
                </a>
                <button
                  type="button"
                  onClick={() => setReaderBook(null)}
                  aria-label="Close PDF reader"
                  className="grid h-9 w-9 place-items-center rounded-full border border-border hover:bg-stone"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
            <iframe
              src={readerBook.pdf_url}
              title={readerBook.title}
              className="h-full w-full flex-1 bg-stone"
            />
          </div>
        </div>
      )}
    </SiteLayout>
  );
}