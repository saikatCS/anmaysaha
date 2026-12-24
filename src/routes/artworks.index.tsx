import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUp,
  Brush,
  Columns3,
  Feather,
  Gift,
  Palette,
  Scissors,
  Sparkles,
  Star,
} from 'lucide-react';
import paintbck from '@/assets/paintbck.png';
import { SiteLayout } from '@/components/site/Layout';
import { ART_FOLDERS, ArtGrid, artFolderSlug } from '@/components/site/Sections';
import { useArtworks } from '@/lib/remote-content';
import { crumbs, seo } from '@/lib/seo';

export const Route = createFileRoute('/artworks/')({
  head: () =>
    seo({
      path: '/artworks/painting',
      title: 'Anmay Art Gallery | Artworks by Anmay Saha',
      description: 'Paintings and artwork folders by Anmay Saha.',
      jsonLd: [
        crumbs([
          ['Home', '/'],
          ['Artworks', '/artworks'],
          ['Paintings', '/artworks/painting'],
        ]),
      ],
    }),
  component: PaintingsPage,
});

const FOLDER_ICONS = {
  paintings: Palette,
  'chalk-sculptures': Columns3,
  'waste-sculptures': Feather,
  'clay-sculptures': Brush,
  crafts: Scissors,
  'huge-drawings': Gift,
  'miniature-arts': Sparkles,
  'decorative-works': Star,
} as const;

const DESKTOP_NO_SCROLLBAR =
  'md:[scrollbar-width:none] md:[-ms-overflow-style:none] md:[&::-webkit-scrollbar]:hidden';

function PaintingsPage() {
  const artworks = useArtworks();
  const [activeSlug, setActiveSlug] = useState<string>('paintings');
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setShowScrollTop(window.scrollY > 360);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const paintings = useMemo(
    () => artworks.filter((a) => artFolderSlug(a.medium) === 'paintings'),
    [artworks],
  );

  const scrollToFolder = (slug: string) => {
    setActiveSlug(slug);
    const el = document.getElementById(`folder-${slug}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <SiteLayout>
      {/* Hero section: centered bold white Anmay Art Gallery over transparent paintbck.png */}
      <section className="relative flex min-h-65 items-center justify-center overflow-hidden border-b border-border bg-brand-deep md:min-h-85">
        <img
          src={paintbck}
          alt=""
          aria-hidden
          className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover object-center opacity-35"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-0 bg-brand-deep/45"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-5 py-16 text-center lg:px-8">
          <h1 className="font-serif text-4xl font-extrabold tracking-tight text-white drop-shadow-sm sm:text-5xl md:text-6xl">
            Anmay Art Gallery
          </h1>
        </div>
      </section>

      <div
        className={`relative z-10 mx-auto w-full max-w-7xl px-4 pb-24 pt-6 sm:px-6 lg:px-8 ${DESKTOP_NO_SCROLLBAR}`}
      >
        {/* Centered wrap on mobile; full-width wrapped buttons (no single-line scroll) on desktop */}
        <nav
          aria-label="Artwork folders"
          className="flex w-full flex-wrap items-center justify-center gap-2.5 pb-10 pt-2 md:gap-3 md:pb-12"
        >
          {ART_FOLDERS.map((folder) => {
            const Icon = FOLDER_ICONS[folder.slug as keyof typeof FOLDER_ICONS] ?? Palette;
            const isActive = activeSlug === folder.slug;

            return (
              <button
                key={folder.slug}
                type="button"
                onClick={() => scrollToFolder(folder.slug)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-[13px] font-bold transition md:px-5 md:py-2.5 md:text-sm ${
                  isActive
                    ? 'bg-primary text-white shadow-[0_10px_24px_-6px_rgba(106,46,192,0.55)]'
                    : 'border border-border/80 bg-card text-ink shadow-xs hover:-translate-y-0.5 hover:border-primary/40 hover:text-primary'
                }`}
              >
                <Icon
                  size={15}
                  strokeWidth={2}
                  className={isActive ? 'shrink-0 text-white' : 'shrink-0 text-primary'}
                />
                <span className="whitespace-nowrap">{folder.label}</span>
              </button>
            );
          })}
        </nav>

        <section id="folder-paintings" className={`scroll-mt-28 ${DESKTOP_NO_SCROLLBAR}`}>
          <div className="flex items-center gap-2.5">
            <span aria-hidden className="h-7 w-1 rounded-full bg-primary" />
            <h2 className="font-serif text-2xl font-bold tracking-tight text-ink md:text-3xl">
              1. Paintings
            </h2>
          </div>
          <div className={`mt-5 ${DESKTOP_NO_SCROLLBAR}`}>
            <ArtGrid items={paintings.length ? paintings : artworks} />
          </div>
        </section>

        {ART_FOLDERS.filter((f) => f.slug !== 'paintings').map((folder, index) => {
          const folderItems = artworks.filter(
            (a) => artFolderSlug(a.medium) === folder.slug,
          );
          return (
            <section
              key={folder.slug}
              id={`folder-${folder.slug}`}
              className={`mt-14 scroll-mt-28 ${DESKTOP_NO_SCROLLBAR}`}
            >
              <div className="flex items-center gap-2.5">
                <span aria-hidden className="h-7 w-1 rounded-full bg-primary" />
                <h2 className="font-serif text-2xl font-bold tracking-tight text-ink md:text-3xl">
                  {index + 2}. {folder.label}
                </h2>
              </div>
              <div className={`mt-5 ${DESKTOP_NO_SCROLLBAR}`}>
                {folderItems.length ? (
                  <ArtGrid items={folderItems} />
                ) : (
                  <p className="rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">
                    No items uploaded to {folder.label} yet.
                  </p>
                )}
              </div>
            </section>
          );
        })}
      </div>

      {showScrollTop && (
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Scroll back to top"
          className="fixed bottom-24 right-4 z-40 grid h-12 w-12 place-items-center rounded-full bg-primary text-white shadow-[0_12px_28px_-6px_rgba(106,46,192,0.75)] transition hover:scale-105 active:scale-95 md:hidden"
        >
          <ArrowUp size={20} strokeWidth={2.4} />
        </button>
      )}
    </SiteLayout>
  );
}