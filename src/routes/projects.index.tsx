import { seo, crumbs } from "@/lib/seo";
import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteLayout, PageHero } from "@/components/site/Layout";
import { ProjectGrid } from "@/components/site/Sections";
import {
  normalizeProjectCategory,
  useGreenProjects,
  useProjects,
  youtubeThumbnail,
} from "@/lib/remote-content";
import type { GreenProject } from "@/lib/green-constructions";

export const Route = createFileRoute("/projects/")({
  head: () =>
    seo({
      path: "/projects",
      title: "Projects | Building Planning & Construction Portfolio — Anmay Saha, Tripura",
      description:
        "Residential, commercial and interior projects from the building planning and construction portfolio of Anmay Saha, Civil Engineer in Agartala, Tripura.",
      jsonLd: [
        crumbs([
          ["Home", "/"],
          ["Projects", "/projects"],
        ]),
      ],
    }),
  component: Projects,
});

const UNNATI_FACEBOOK = "https://www.facebook.com/unnati.organization/";
const BOOKS_PDF_PATH: string | null = null;

const filterCategories = [
  "Building Planning",
  "Construction",
  "Interior Planning",
  "Interior Designing",
  "Renovation",
] as const;

type FilterCategory = (typeof filterCategories)[number];
type Category = FilterCategory | "ArtWorld";
type SpecialCategory = "Books" | "Unnati" | "Cretoverse";

const allCategories: readonly (Category | SpecialCategory)[] = [
  ...filterCategories,
  "ArtWorld",
  "Books",
  "Unnati",
  "Cretoverse",
];

const displayCategory = (category: string | null | undefined): FilterCategory | null =>
  normalizeProjectCategory(category);

// Card for a project added in Admin > GC Project. A YouTube link shows as a thumbnail with a play button.
function GcProjectCard({ project }: { project: GreenProject }) {
  const thumb = youtubeThumbnail(project.youtubeUrl);
  const mainImage = project.cover || thumb || undefined;
  const href = `/green-constructions?project=${encodeURIComponent(project.slug)}`;
  return (
    <article className="group min-w-0">
      <div className="relative aspect-4/3 overflow-hidden rounded-3xl bg-stone shadow-soft">
        <a href={href} aria-label={`Open ${project.title}`} className="absolute inset-0 block">
          {mainImage && (
            <img
              src={mainImage}
              alt={project.title}
              loading="lazy"
              className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
            />
          )}
        </a>
        <span className="pointer-events-none absolute left-4 top-4 rounded-full bg-white/95 px-3.5 py-1.5 text-xs font-bold text-primary shadow-sm">
          {project.category}
        </span>
        {project.youtubeUrl && thumb && project.cover && (
          <a
            href={project.youtubeUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Watch ${project.title} on YouTube`}
            className="absolute bottom-4 right-4 z-10 block h-20 w-32 overflow-hidden rounded-xl border-2 border-white shadow-lg"
          >
            <img src={thumb} alt="" loading="lazy" className="h-full w-full object-cover" />
            <span className="absolute inset-0 grid place-items-center bg-black/25">
              <Play size={22} className="fill-white text-white" />
            </span>
          </a>
        )}
        {project.youtubeUrl && thumb && !project.cover && (
          <a
            href={project.youtubeUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Watch ${project.title} on YouTube`}
            className="absolute inset-0 z-10 grid place-items-center bg-black/20"
          >
            <span className="grid h-16 w-16 place-items-center rounded-full bg-white/95 shadow-lg">
              <Play size={26} className="fill-primary text-primary" />
            </span>
          </a>
        )}
      </div>
      <a href={href} className="mt-5 block">
        <h3 className="text-2xl leading-tight">{project.title}</h3>
        {project.location && <p className="mt-2 text-sm text-muted-foreground">{project.location}</p>}
      </a>
    </article>
  );
}

function Projects() {
  const projects = useProjects();
  const gcProjects = useGreenProjects();
  const [category, setCategory] = useState<Category>("Building Planning");
  const filtered =
    category === "ArtWorld"
      ? []
      : projects.filter((project) => displayCategory(project.category) === category);
  const gcFiltered =
    category === "ArtWorld"
      ? []
      : gcProjects.filter((project) => displayCategory(project.category) === category);

  const handleCategoryClick = (selected: Category | SpecialCategory) => {
    if (selected === "ArtWorld") {
      setCategory(selected);
      return;
    }
    if (selected === "Books") {
      if (BOOKS_PDF_PATH) window.open(BOOKS_PDF_PATH, "_blank", "noopener,noreferrer");
      return;
    }
    if (selected === "Unnati") {
      window.open(UNNATI_FACEBOOK, "_blank", "noopener,noreferrer");
      return;
    }
    if (selected === "Cretoverse") {
      window.open("https://cretoverse.com", "_blank", "noopener,noreferrer");
      return;
    }
    setCategory(selected);
  };

  return (
    <SiteLayout>
      <PageHero
        eyebrow="Selected projects"
        title="Spaces with a point of view."
        subtitle="A selection of residential, commercial and interior concepts."
      />
      <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <div className="mb-10 flex flex-wrap gap-2" aria-label="Project categories">
          {allCategories.map((item) => {
            const isFilter = filterCategories.includes(item as FilterCategory);
            const isActive = isFilter
              ? category === item
              : item === "ArtWorld" && category === "ArtWorld";
            const isBooksUnavailable = item === "Books" && !BOOKS_PDF_PATH;

            if (item === "ArtWorld") {
              return (
                <Link
                  key={item}
                  to="/artworks"
                  onClick={() => handleCategoryClick(item)}
                  className={`relative inline-flex h-10 items-center justify-center overflow-hidden rounded-full px-5 text-sm font-semibold transition-all duration-300 ${
                    isActive ? "btn-brand shadow-lift" : "btn-ghost-brand hover:-translate-y-0.5"
                  }`}
                  aria-current={isActive ? "page" : undefined}
                >
                  {item}
                  <span
                    aria-hidden
                    className={`absolute inset-x-5 bottom-1 h-0.5 rounded-full bg-current transition-opacity duration-300 ${
                      isActive ? "opacity-100" : "opacity-0"
                    }`}
                  />
                </Link>
              );
            }

            if (item === "Books") {
              return (
                <Button
                  key={item}
                  type="button"
                  variant={isActive ? "default" : "outline"}
                  className={`relative h-10 overflow-hidden rounded-full px-5 text-sm font-semibold transition-all duration-300 ${
                    isActive ? "btn-brand shadow-lift" : "btn-ghost-brand hover:-translate-y-0.5"
                  } ${isBooksUnavailable ? "cursor-not-allowed opacity-70" : ""}`}
                  onClick={() => handleCategoryClick(item)}
                  disabled={isBooksUnavailable}
                  title={
                    isBooksUnavailable
                      ? "Books PDF unavailable: add the PDF file to public/"
                      : undefined
                  }
                >
                  {item}
                  <span
                    aria-hidden
                    className={`absolute inset-x-5 bottom-1 h-0.5 rounded-full bg-current transition-opacity duration-300 ${
                      isActive ? "opacity-100" : "opacity-0"
                    }`}
                  />
                </Button>
              );
            }

            if (item === "Unnati" || item === "Cretoverse") {
              const href = item === "Unnati" ? UNNATI_FACEBOOK : "https://cretoverse.com";
              return (
                <a
                  key={item}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => handleCategoryClick(item)}
                  className="relative inline-flex h-10 items-center justify-center overflow-hidden rounded-full px-5 text-sm font-semibold btn-ghost-brand transition-all duration-300 hover:-translate-y-0.5"
                >
                  {item}
                  <span
                    aria-hidden
                    className="absolute inset-x-5 bottom-1 h-0.5 rounded-full bg-current opacity-0 transition-opacity duration-300"
                  />
                </a>
              );
            }

            return (
              <Button
                key={item}
                type="button"
                variant={isActive ? "default" : "outline"}
                className={`relative h-10 overflow-hidden rounded-full px-5 text-sm font-semibold transition-all duration-300 ${
                  isActive ? "btn-brand shadow-lift" : "btn-ghost-brand hover:-translate-y-0.5"
                }`}
                onClick={() => handleCategoryClick(item)}
                aria-pressed={isActive}
              >
                {item}
                <span
                  aria-hidden
                  className={`absolute inset-x-5 bottom-1 h-0.5 rounded-full bg-current transition-opacity duration-300 ${
                    isActive ? "opacity-100" : "opacity-0"
                  }`}
                />
              </Button>
            );
          })}
        </div>
        {category === "ArtWorld" ? (
          <p className="py-16 text-muted-foreground">Opening ArtWorld artworks…</p>
        ) : filtered.length || gcFiltered.length ? (
          <div className="space-y-10">
            {filtered.length > 0 && <ProjectGrid items={filtered} />}
            {gcFiltered.length > 0 && (
              <div className="grid gap-8 md:grid-cols-2">
                {gcFiltered.map((project) => (
                  <GcProjectCard key={project.slug} project={project} />
                ))}
              </div>
            )}
          </div>
        ) : (
          <p className="py-16 text-muted-foreground">
            No {category.toLowerCase()} projects are available yet.
          </p>
        )}
      </section>
    </SiteLayout>
  );
}