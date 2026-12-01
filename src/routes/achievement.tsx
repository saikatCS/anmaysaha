import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Award, Expand, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { SiteLayout } from "@/components/site/Layout";
import { useArtworks, useCertificates, useProjects, type Artwork } from "@/lib/remote-content";
import { seo, crumbs } from "@/lib/seo";

export const Route = createFileRoute("/achievement")({
  head: () =>
    seo({
      path: "/achievement",
      title: "Achievements & Creative Journey | Anmay Art",
      description:
        "Explore Anmay Saha’s artistic creations, architectural projects and creative journey.",
      jsonLd: [
        crumbs([
          ["Home", "/"],
          ["Achievements", "/achievement"],
        ]),
      ],
    }),
  component: Achievement,
});

function AutoGallery<T extends {
  image: string;
  title: string;
  slug: string;
  youtubeUrl?: string | null;
  fileType?: string;
}>({
  items,
  kind,
  onArtwork,
}: {
  items: T[];
  kind: "artwork" | "project" | "certificate";
  onArtwork?: (item: T) => void;
}) {
  const [paused, setPaused] = useState(false);
  const [copies, setCopies] = useState(2);
  const [trackDistance, setTrackDistance] = useState(0);
  const resumeTimer = useRef<number | null>(null);
  const windowRef = useRef<HTMLDivElement>(null);
  const sequenceRef = useRef<HTMLDivElement>(null);
  const focusWithin = useRef(false);

  useEffect(
    () => () => {
      if (resumeTimer.current) window.clearTimeout(resumeTimer.current);
    },
    [],
  );

  useEffect(() => {
    const galleryWindow = windowRef.current;
    const sequence = sequenceRef.current;
    if (!galleryWindow || !sequence) return;

    const resizeObserver = new ResizeObserver(() => {
      const width = sequence.scrollWidth;
      const itemSetWidth = width / copies;
      if (!itemSetWidth) return;
      setTrackDistance(width);
      setCopies(Math.max(2, Math.ceil(galleryWindow.clientWidth / itemSetWidth) + 1));
    });
    resizeObserver.observe(galleryWindow);
    resizeObserver.observe(sequence);
    return () => resizeObserver.disconnect();
  }, [copies, items.length]);

  const pauseForInteraction = () => {
    setPaused(true);
    if (resumeTimer.current) window.clearTimeout(resumeTimer.current);
  };
  const resumeAfterInteraction = () => {
    if (resumeTimer.current) window.clearTimeout(resumeTimer.current);
    resumeTimer.current = window.setTimeout(() => {
      if (!focusWithin.current) setPaused(false);
    }, 900);
  };

  if (!items.length) {
    return (
      <p className="rounded-3xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
        No {kind}s are available yet.
      </p>
    );
  }

  const renderItem = (item: T, index: number) => (
    <div key={`${item.title}-${index}`} className="w-[min(78vw,300px)] shrink-0">
      {kind === "artwork" || kind === "certificate" ? (
        <div className="block w-full rounded-[28px] border border-stone-200/80 bg-white p-3 shadow-[0_8px_30px_rgba(44,53,43,0.06)]">
          <div className="relative mx-auto w-fit max-w-full overflow-hidden rounded-[20px] bg-stone-100">
            {kind === "certificate" && item.fileType === "application/pdf" ? (
              <button
                type="button"
                className="grid min-h-[220px] w-full place-items-center bg-stone-100 text-sm font-semibold text-primary"
                onClick={() => onArtwork && onArtwork(item)}
              >
                Open PDF certificate
              </button>
            ) : (
              <button
                type="button"
                className="group flex max-w-full justify-center"
                onClick={() => onArtwork && onArtwork(item)}
                aria-label={`Preview ${item.title}`}
              >
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  className="block h-auto max-h-[360px] max-w-full object-contain transition duration-700 group-hover:scale-[1.02]"
                />
              </button>
            )}
            {kind === "artwork" && item.youtubeUrl && (
              <a
                href={item.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(event) => event.stopPropagation()}
                className="watch-now-link absolute bottom-3 right-3 z-10 rounded px-3 py-2 text-xs font-semibold text-white"
              >
                Watch Now
              </a>
            )}
          </div>
          <div className="p-2 pt-3">
            <p className="truncate font-serif text-base font-bold text-ink">{item.title}</p>
            <span className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
              {kind === "certificate" ? "View Certificate" : "Preview"} <Expand size={13} />
            </span>
          </div>
        </div>
      ) : (
        <div className="block w-full rounded-[28px] border border-stone-200/80 bg-white p-3 shadow-[0_8px_30px_rgba(44,53,43,0.06)]">
          <div className="relative mx-auto w-fit max-w-full overflow-hidden rounded-[20px] bg-stone-100">
            <Link
              to="/projects/$slug"
              params={{ slug: item.slug }}
              className="flex max-w-full justify-center"
            >
              <img
                src={item.image}
                alt={item.title}
                loading="lazy"
                className="block h-auto max-h-[360px] max-w-full object-contain transition duration-700 hover:scale-[1.02]"
              />
            </Link>
            {item.youtubeUrl && (
              <a
                href={item.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="watch-now-link absolute bottom-3 right-3 z-10 rounded px-3 py-2 text-xs font-semibold text-white"
              >
                Watch Now
              </a>
            )}
          </div>
          <div className="p-2 pt-3">
            <Link to="/projects/$slug" params={{ slug: item.slug }} className="block truncate font-serif text-base font-bold text-ink">
              {item.title}
            </Link>
            <span className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
              View project <ArrowRight size={14} className="-rotate-45" />
            </span>
          </div>
        </div>
      )}
    </div>
  );

  if (items.length <= 2) {
    return (
      <div className={`flex justify-center ${items.length === 2 ? "px-5" : ""}`}>
        <div className={`flex flex-col items-center gap-6 ${items.length === 2 ? "sm:flex-row" : ""}`}>
          {items.map(renderItem)}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={windowRef}
      className="media-gallery-window -mx-5 overflow-x-auto px-5 pb-4"
      aria-label={`${kind} gallery, swipe to explore`}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setPaused(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse" && !focusWithin.current) setPaused(false);
      }}
      onPointerDown={pauseForInteraction}
      onPointerUp={resumeAfterInteraction}
      onPointerCancel={resumeAfterInteraction}
      onFocusCapture={() => {
        focusWithin.current = true;
        pauseForInteraction();
      }}
      onBlurCapture={(event) => {
        const nextTarget = event.relatedTarget;
        if (!(nextTarget instanceof Node) || !event.currentTarget.contains(nextTarget)) {
          focusWithin.current = false;
          resumeAfterInteraction();
        }
      }}
    >
      <div
        className={`media-gallery-track ${paused ? "is-paused" : ""}`}
        style={trackDistance ? { animationDuration: `${trackDistance / 10}s` } : undefined}
      >
        {[0, 1].map((set) => (
          <div
            key={set}
            ref={set === 0 ? sequenceRef : undefined}
            className="media-gallery-sequence"
            aria-hidden={set === 1}
            inert={set === 1}
          >
            {Array.from({ length: copies }, (_, copy) => (
              <div key={copy} className="flex shrink-0 gap-6 pr-6">
                {items.map((item, index) => renderItem(item, index))}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function Achievement() {
  const artworks = useArtworks();
  const projects = useProjects();
  const remoteCertificates = useCertificates();
  const [preview, setPreview] = useState<(Artwork & { fileType?: string }) | null>(null);
  const certificates = remoteCertificates.map((certificate) => ({
    slug: `certificate-${certificate.id}`,
    title: certificate.title,
    image: certificate.fileUrl,
    fileType: certificate.fileType,
  }));

  const scrollTo = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <SiteLayout>
      <div className="font-montserrat">
        {/* HERO SECTION */}
        <section className="relative overflow-hidden border-b border-stone-200/80 bg-stone-50 py-20 md:py-28">
          <div
            aria-hidden
            className="grid-lines absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent)] opacity-40"
          />
          <div className="relative mx-auto max-w-7xl px-5 text-center lg:px-8">
            <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary font-bold text-xs tracking-[0.2em] uppercase mb-4">
              Recognition &amp; milestones
            </span>
            <h1 className="mx-auto max-w-3xl text-4xl font-serif font-bold text-ink md:text-6xl leading-[1.15]">
              Achievements &amp; Creative Journey
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground">
              Explore Anmay Saha’s artistic creations, architectural projects and creative journey.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <button
                type="button"
                onClick={() => scrollTo("artworld-gallery")}
                className="inline-flex min-h-12 items-center justify-center rounded-full bg-primary text-white px-8 text-sm font-bold shadow-lg transition-transform active:scale-95"
              >
                ArtWorld
              </button>
              <button
                type="button"
                onClick={() => scrollTo("construction-gallery")}
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-primary/30 px-8 text-sm font-bold text-ink bg-white shadow-sm transition-transform active:scale-95 hover:bg-primary/5"
              >
                Construction
              </button>
            </div>
          </div>
        </section>

        {/* ARTWORLD GALLERY */}
        <section id="artworld-gallery" className="scroll-mt-24 bg-background py-20 md:py-28">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <SectionHeading
              eyebrow="ArtWorld"
              title="ArtWorld Gallery"
              text="Creative studies and artwork from the Anmay Art practice."
            />
            <AutoGallery
              items={artworks}
              kind="artwork"
              onArtwork={(item) => setPreview(item as Artwork)}
            />
            <div className="mt-12 text-center">
              <Link
                to="/artworks"
                className="inline-flex min-h-12 items-center gap-2 rounded-full bg-primary text-white px-8 text-sm font-bold shadow-lg transition hover:opacity-95"
              >
                Load More Artworks <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>

        {/* CONSTRUCTION GALLERY */}
        <section id="construction-gallery" className="scroll-mt-24 bg-background py-20 md:py-28">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <SectionHeading
              eyebrow="Construction"
              title="Construction Gallery"
              text="Architectural and construction projects shaped with purpose."
            />
            <AutoGallery items={projects} kind="project" />
            <div className="mt-12 text-center">
              <Link
                to="/projects"
                className="inline-flex min-h-12 items-center gap-2 rounded-full bg-primary text-white px-8 text-sm font-bold shadow-lg transition hover:opacity-95"
              >
                Load More Projects <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>

        {/* CERTIFICATE GALLERY SECTION */}
        <section className="bg-background py-20 md:py-28 border-t border-stone-200/60">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <SectionHeading
              eyebrow="Credentials & Honors"
              title="Certificate Gallery"
              text="Official recognitions, professional accreditations, and certifications."
            />
            <AutoGallery
              items={certificates}
              kind="certificate"
              onArtwork={(item) => setPreview(item as unknown as Artwork & { fileType?: string })}
            />
          </div>
        </section>
      </div>

      {preview && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${preview.title} enlarged`}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-5 backdrop-blur-sm"
          onClick={() => setPreview(null)}
        >
          <button
            type="button"
            aria-label="Close artwork preview"
            onClick={() => setPreview(null)}
            className="absolute right-6 top-6 grid h-12 w-12 place-items-center rounded-full border border-white/30 text-white transition hover:bg-white/10"
          >
            <X size={20} />
          </button>
          {preview.fileType === "application/pdf" ? (
            <iframe
              src={preview.image}
              title={preview.title}
              className="h-[90vh] w-full max-w-5xl rounded-2xl bg-white"
              onClick={(event) => event.stopPropagation()}
            />
          ) : (
            <div className="relative flex max-h-[90vh] max-w-full items-center justify-center" onClick={(event) => event.stopPropagation()}>
              <img
                src={preview.image}
                alt={preview.title}
                className="max-h-[90vh] max-w-full rounded-2xl object-contain shadow-2xl"
              />
              {preview.youtubeUrl && (
                <a
                  href={preview.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(event) => event.stopPropagation()}
                  className="watch-now-link absolute bottom-4 right-4 z-10 rounded px-3 py-2 text-xs font-semibold text-white"
                >
                  Watch Now
                </a>
              )}
            </div>
          )}
        </div>
      )}
    </SiteLayout>
  );
}

function SectionHeading({
  eyebrow,
  title,
  text,
}: {
  eyebrow: string;
  title: string;
  text: string;
}) {
  return (
    <div className="mb-12 max-w-2xl">
      <p className="text-primary tracking-[0.2em] uppercase font-bold text-xs">{eyebrow}</p>
      <h2
        id={`${title.toLowerCase().replace(/\s+/g, "-")}-heading`}
        className="mt-3 text-3xl font-serif font-bold text-ink md:text-5xl tracking-tight"
      >
        {title}
      </h2>
      <p className="mt-4 text-base leading-relaxed text-muted-foreground">{text}</p>
    </div>
  );
}