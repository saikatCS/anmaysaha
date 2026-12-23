// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { seo, personLd, websiteLd, businessLd, crumbs } from '@/lib/seo';
import { createFileRoute, Link } from '@tanstack/react-router';
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, Building2, Check, ChevronLeft, ChevronRight, DraftingCompass, HardHat, Leaf, Menu, PenTool, Ruler, ShieldCheck, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Reveal } from '@/components/site/Reveal';
import { contact } from '@/lib/portfolio';
import { greenContent as baseContent } from '@/lib/green-content';
import { GreenEcosystemLinks } from '@/components/green-ecosystem-links';
import gcLogo from '@/assets/gc-logo-full.png';
import { type GreenProject } from '@/lib/green-constructions';
import { useGreenProjects } from '@/lib/remote-content';
import { sendContactMessage } from '@/lib/contact.functions';
import siteAsset from '@/assets/green-constructions-site.png';
import portrait from '@/assets/portrait.png';
import { GreenConstructionsMobile } from '@/components/green-constructions-mobile';
import '@/styles/green-constructions.css';

// Shortened copy for this page. Same meaning as green-content.ts, fewer words.
const content = {
  ...baseContent,
  hero: { ...baseContent.hero, description: 'A construction and design practice led by Er. Anmay Saha, covering planning, construction, interior design and execution.' },
  about: { ...baseContent.about, paragraphs: [
    'Green Constructions brings planning, construction, interior design and execution together in one connected approach.',
    'We understand your needs, plan with purpose and build with care. Your satisfaction comes first.',
  ] },
  services: { ...baseContent.services, intro: 'Four connected disciplines, one project.', items: [
    { title: 'Building planning', copy: 'Practical planning that balances space, function and everyday use.' },
    { title: 'Construction', copy: 'Quality construction with careful coordination and attention to detail.' },
    { title: 'Interior design', copy: 'Interiors shaped around function, materials and comfort.' },
    { title: 'Project execution', copy: 'Planning, people and site work coordinated from start to delivery.' },
  ] },
  process: { ...baseContent.process, steps: [
    { title: 'Understand', copy: 'We listen to your needs and study the site.' },
    { title: 'Plan', copy: 'We set a clear, practical direction before building.' },
    { title: 'Design', copy: 'We shape the space, materials and details.' },
    { title: 'Build', copy: 'We manage construction and bring the design to life.' },
    { title: 'Deliver', copy: 'We finish with care for every detail.' },
  ] },
  projects: { ...baseContent.projects, intro: 'Two projects. Original photos coming soon.' },
  why: { ...baseContent.why, items: [
    { title: 'Engineering thinking', copy: 'Technical knowledge guides every stage.' },
    { title: 'Purposeful design', copy: 'Every space is planned around its use and people.' },
    { title: 'End-to-end approach', copy: 'Planning, design and execution as one process.' },
    { title: 'Attention to detail', copy: 'Small details shape the quality of a space.' },
    { title: 'Client-focused delivery', copy: 'Your needs stay central throughout.' },
  ] },
  cta: { ...baseContent.cta, description: 'Clear communication, careful planning and execution in every project.' },
  contact: { ...baseContent.contact, description: 'Tell us your plan. We will turn it into a clear direction and a well-built space.' },
};

const nav = ['Home', 'About', 'Services', 'Projects', 'Process', 'Founder', 'Contact'];
const serviceItems = content.services.items.map((item, i) => ({ ...item, icon: [DraftingCompass, Building2, PenTool, HardHat][i] ?? DraftingCompass }));
const steps = content.process.steps;
const principles = content.why.items.map((item, i) => ({ ...item, icon: [Ruler, PenTool, DraftingCompass, ShieldCheck, Leaf][i] ?? Ruler }));

export const Route = createFileRoute('/green-constructions')({
  head: () => seo({ path: '/green-constructions', title: 'Green Constructions | Building Planning, Construction & Interior Design in Agartala', description: 'Green Constructions, led by Er. Anmay Saha, offers building planning, construction, interior design and project execution in Agartala, Tripura — serving clients since 2019.', jsonLd: [businessLd, crumbs([['Home','/'],['Green Constructions','/green-constructions']])] }),
  component: GreenConstructions,
});

function SectionLabel({ children }: { children: ReactNode }) { return <p className="gc-label">{children}</p>; }
function ProjectPlaceholder({ title, label = 'Project photography awaited' }: { title: string; label?: string }) {
  return <div className="gc-project-placeholder" role="img" aria-label={`${title}: ${label}`}><div className="gc-placeholder-lines" aria-hidden="true" /><div className="relative z-10"><span className="gc-label">GREEN CONSTRUCTIONS / PROJECT ARCHIVE</span><strong>{title}</strong><small>{label}</small></div><Building2 className="absolute bottom-7 right-7 opacity-25" size={62} strokeWidth={1} aria-hidden="true" /></div>;
}

function GreenConstructions() {
  const [showPreloader, setShowPreloader] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [selected, setSelected] = useState<GreenProject | null>(null);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [enquirySent, setEnquirySent] = useState(false);
  const [sendingEnquiry, setSendingEnquiry] = useState(false);
  const [enquiryStatus, setEnquiryStatus] = useState('');
  const overlayRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const greenProjects = useGreenProjects();
  const gallery = selected ? [...selected.sections.flatMap(section => section.images), ...(selected.gallery ?? [])] : [];

  useEffect(() => { const check = () => setScrolled(window.scrollY > 25); check(); window.addEventListener('scroll', check, { passive: true }); return () => window.removeEventListener('scroll', check); }, []);
  useEffect(() => { if (!selected && !menuOpen) return; const previous = document.body.style.overflow; document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = previous; }; }, [selected, menuOpen]);
  useEffect(() => {
    if (!selected && !menuOpen) return;
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { if (lightbox !== null) setLightbox(null); else if (selected) setSelected(null); else setMenuOpen(false); }
      if (lightbox !== null && gallery.length > 1 && event.key === 'ArrowRight') setLightbox((lightbox + 1) % gallery.length);
      if (lightbox !== null && gallery.length > 1 && event.key === 'ArrowLeft') setLightbox((lightbox - 1 + gallery.length) % gallery.length);
      if (event.key === 'Tab') {
        const container = lightbox !== null ? document.querySelector<HTMLElement>('.gc-lightbox') : selected ? overlayRef.current : document.querySelector<HTMLElement>('.gc-mobile-nav');
        const focusables = container?.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input, select, textarea');
        if (!focusables?.length) return;
        const first = focusables[0]; const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    };
    window.addEventListener('keydown', key); return () => window.removeEventListener('keydown', key);
  }, [selected, menuOpen, lightbox, gallery.length]);
  useEffect(() => { if (selected) overlayRef.current?.querySelector<HTMLElement>('button')?.focus(); else returnFocus.current?.focus(); }, [selected]);

  function openProject(project: GreenProject | undefined, element?: HTMLElement) { if (!project) return; returnFocus.current = element ?? null; setLightbox(null); setSelected(project); }
  function closeProject() { setLightbox(null); setSelected(null); }
  const autoOpened = useRef(false);
  // The Projects page links here with ?project=<slug> to open that project's case study.
  useEffect(() => {
    if (autoOpened.current || !greenProjects.length) return;
    const slug = new URLSearchParams(window.location.search).get('project');
    if (!slug) { autoOpened.current = true; return; }
    const project = greenProjects.find(item => item.slug === slug);
    if (!project) return;
    autoOpened.current = true;
    openProject(project);
    window.history.replaceState(null, '', window.location.pathname);
  }, [greenProjects]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const phone = String(data.get('phone') ?? '').replace(/\D/g, '');
    if (phone.length < 7 || phone.length > 15) { form.querySelector<HTMLInputElement>('[name="phone"]')?.setCustomValidity('Enter a phone number with 7 to 15 digits.'); form.reportValidity(); return; }
    setSendingEnquiry(true); setEnquiryStatus('');
    try {
      await sendContactMessage({
        data: {
          name: String(data.get('name') ?? ''),
          phone: String(data.get('phone') ?? ''),
          email: String(data.get('email') ?? ''),
          service: String(data.get('service') ?? ''),
          message: String(data.get('message') ?? ''),
          source: 'Green Constructions',
          website: String(data.get('website') ?? ''),
        },
      });
      form.reset();
      setEnquirySent(true);
    } catch (error) {
      setEnquiryStatus(error instanceof Error ? error.message : 'Could not send your enquiry. Please try again.');
    } finally {
      setSendingEnquiry(false);
    }
  }

  return <><div className="block md:hidden"><GreenConstructionsMobile /></div><div className="gc hidden min-h-screen bg-background text-foreground md:block">
    <header className={`gc-header ${scrolled || menuOpen ? 'gc-header-solid' : ''}`}>
      <div className="gc-container flex h-[76px] items-center justify-between gap-5">
        <a href="#home" className="flex shrink-0 items-center gap-3" onClick={() => setMenuOpen(false)} aria-label="Green Constructions home"><img src={gcLogo} alt="" className="gc-brand-logo" /><span className="font-sans text-xs font-extrabold leading-tight uppercase">Green<br />Constructions<small className="mt-1 block text-[9px] font-medium">Build · Plan · Sustain</small></span></a>
        <nav aria-label="Green Constructions navigation" className="hidden items-center gap-7 xl:flex">{nav.map(item => <a className="gc-nav-link" key={item} href={`#${item.toLowerCase()}`}>{item}</a>)}</nav>
        <div className="flex items-center gap-3"><Button asChild className="gc-button hidden !rounded-none lg:inline-flex"><a href="#contact">Start a project <ArrowUpRight /></a></Button><Button variant="ghost" size="icon" className="xl:hidden" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</Button></div>
      </div>
    </header>
    {menuOpen && <nav className="gc-mobile-nav fixed inset-0 z-[60] flex flex-col justify-center bg-background px-8 xl:hidden" aria-label="Mobile navigation"><Button variant="ghost" size="icon" className="absolute right-5 top-5" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X /></Button>{nav.map((item, i) => <a key={item} href={`#${item.toLowerCase()}`} onClick={() => setMenuOpen(false)} className="border-b border-border py-3 font-serif text-3xl"><span className="mr-5 font-sans text-xs text-primary">0{i+1}</span>{item}</a>)}</nav>}

    <main>
      <section id="home" className="gc-hero relative isolate flex min-h-[680px] items-end overflow-hidden md:min-h-[720px]"><img src={siteAsset} alt="Construction site visual supplied for Green Constructions" fetchPriority="high" className="gc-hero-image absolute inset-0 h-full w-full object-cover object-center" /><div className="gc-hero-shade absolute inset-0" /><div className="gc-container relative z-10 grid w-full items-end gap-12 pb-16 pt-40 md:grid-cols-[minmax(0,1fr)_260px] md:pb-24"><div className="gc-hero-content max-w-3xl"><SectionLabel>{content.hero.label}</SectionLabel><h1 className="mt-6 font-serif text-6xl leading-[1.04] sm:text-7xl lg:text-[6.6rem]">{content.hero.title}<br /><em className="font-normal">{content.hero.emphasis}</em></h1><p className="mt-7 max-w-xl whitespace-pre-line font-serif text-xl leading-snug md:text-2xl">{content.hero.lead}</p><p className="mt-5 max-w-xl text-sm leading-7 opacity-90 md:text-base">{content.hero.description}</p><div className="mt-9 flex flex-wrap gap-3"><Button asChild className="gc-button !rounded-none"><a href="#projects">Explore projects <ArrowRight /></a></Button><Button asChild variant="outline" className="gc-button gc-button-outline !rounded-none"><a href="#contact">Start a project <ArrowUpRight /></a></Button></div></div><a href="#founder" className="gc-founder-tag mb-0 block border-l-2 border-gold p-5 transition-transform hover:-translate-y-1 md:mb-2"><span className="text-xs font-bold uppercase">Er. Anmay Saha</span><span className="mt-2 block text-xs leading-5">Founder & Proprietor<br />Civil Engineer · Building Planner<br />Construction Professional</span><ArrowUpRight size={18} className="mt-4" /></a></div><a href="#about" aria-label="Scroll to about Green Constructions" className="absolute bottom-4 left-1/2 z-10 -translate-x-1/2 text-cream"><ArrowDown size={19} /></a></section>

      <div className="border-b border-border bg-card"><div className="gc-container grid grid-cols-2 md:grid-cols-4">{serviceItems.map(({ title, icon: Icon }) => <div key={title} className="flex min-h-24 items-center gap-4 border-l border-border px-4 last:border-r md:px-6"><Icon className="shrink-0 text-primary" size={25} strokeWidth={1.4} /><span className="text-xs font-bold uppercase leading-5">{title}</span></div>)}</div></div>

      <section id="about" className="gc-section bg-background"><div className="gc-container grid items-center gap-12 lg:grid-cols-[1.05fr_.95fr] lg:gap-24"><Reveal className="relative"><img src={siteAsset} alt="Construction activity at a building site" loading="lazy" className="aspect-[5/4] w-full object-cover object-right" /><span className="absolute bottom-0 left-0 bg-gc-deep px-5 py-4 text-xs font-semibold uppercase text-cream">Planning · Construction · Design</span></Reveal><Reveal><SectionLabel>{content.about.label}</SectionLabel><h2 className="gc-heading mt-5">{content.about.title}<br /><em>{content.about.emphasis}</em></h2>{content.about.paragraphs.map((p,i)=><p key={p} className={`${i===0?'mt-7':'mt-5'} max-w-lg text-base leading-8 text-muted-foreground`}>{p}</p>)}<a href="#founder" className="gc-text-link mt-8 inline-flex items-center gap-3">Meet the founder <ArrowRight size={17} /></a></Reveal></div></section>

      <section id="services" className="gc-section gc-services-section border-y border-border bg-card"><div className="gc-container"><div className="gc-services-heading"><div><SectionLabel>{content.services.label}</SectionLabel><h2 className="gc-heading mt-5">{content.services.title} <em>{content.services.emphasis}</em></h2></div><p className="max-w-xs text-sm leading-7 text-muted-foreground">{content.services.intro}</p></div><div className="gc-services-grid">{serviceItems.map(({ title, copy, icon: Icon }, i) => <Reveal key={title} delay={i * 80} className={`gc-service gc-service-${i + 1}`}><Icon size={22} strokeWidth={1.25} className="gc-service-icon" aria-hidden="true" /><h3 className="font-serif text-xl capitalize">{title}</h3><p className="mt-2 text-sm leading-5 text-muted-foreground">{copy}</p><Button asChild variant="ghost" size="icon" className="gc-service-arrow" title={`Enquire about ${title}`}><a href="#contact" aria-label={`Enquire about ${title}`}><ArrowRight size={18} /></a></Button></Reveal>)}</div></div></section>

      <section id="process" className="gc-section"><div className="gc-container"><SectionLabel>{content.process.label}</SectionLabel><h2 className="gc-heading mt-5">{content.process.title}<br /><em>{content.process.emphasis}</em></h2><div className="mt-16 grid border-l border-primary/40 pl-7 md:grid-cols-5 md:border-l-0 md:border-t md:pl-0">{steps.map((step, i) => <Reveal key={step.title} delay={i*70} className="relative pb-11 md:px-4 md:pt-12"><span className="absolute -left-[34px] top-0 h-3 w-3 rounded-full border-2 border-primary bg-background md:-top-[7px] md:left-4" /><span className="font-serif text-3xl text-primary">0{i+1}</span><h3 className="mt-5 font-sans text-sm font-bold uppercase">{step.title}</h3><p className="mt-3 max-w-xs text-sm leading-6 text-muted-foreground">{step.copy}</p></Reveal>)}</div></div></section>

      <section id="projects" className="gc-section border-t border-border bg-card"><div className="gc-container"><SectionLabel>{content.projects.label}</SectionLabel><h2 className="gc-heading mt-5">{content.projects.title}<br /><em>{content.projects.emphasis}</em></h2><p className="mt-5 max-w-xl text-sm leading-7 text-muted-foreground">{content.projects.intro}</p><div className="mt-12 grid border-y border-border lg:grid-cols-[1.35fr_.65fr]"><div className="gc-feature-image min-h-96"><ProjectPlaceholder title="THE ELITE" /></div><div className="flex flex-col justify-between border-t border-border p-7 lg:border-l lg:border-t-0 lg:p-12"><div><SectionLabel>Featured project / 01</SectionLabel><h3 className="mt-10 font-serif text-5xl uppercase">The Elite</h3><p className="mt-4 text-sm font-semibold">Hotel & Restaurant</p><p className="mt-1 text-sm text-muted-foreground">Orient Chowmohoni, Agartala</p><p className="mt-9 text-sm leading-7 text-muted-foreground">Architectural design and execution, from structure to interiors.</p></div><Button variant="ghost" className="gc-project-trigger mt-10 w-fit !rounded-none px-0 text-primary" onClick={e => openProject(greenProjects[0], e.currentTarget)}>View project <ArrowUpRight /></Button></div></div><div className="mt-5 grid border border-border md:grid-cols-[.7fr_1.3fr]"><div className="flex flex-col justify-between p-7 md:p-10"><div><SectionLabel>More projects / 02</SectionLabel><h3 className="mt-7 font-serif text-3xl">Mr. Binoy’s House</h3><p className="mt-4 text-sm">G+2 Residential Project</p><p className="mt-1 text-sm text-muted-foreground">Gandhighat, Agartala</p><p className="mt-5 text-sm leading-7 text-muted-foreground">Planning, interior design and execution.</p></div><Button variant="ghost" className="gc-project-trigger mt-8 w-fit !rounded-none px-0 text-primary" onClick={e => openProject(greenProjects[1], e.currentTarget)}>View project <ArrowUpRight /></Button></div><div className="min-h-72"><ProjectPlaceholder title="MR. BINOY’S HOUSE" /></div></div>{greenProjects.slice(2).map((p, i) => <div key={p.slug} className="mt-5 grid border border-border md:grid-cols-[.7fr_1.3fr]"><div className="flex flex-col justify-between p-7 md:p-10"><div><SectionLabel>More projects / 0{i + 3}</SectionLabel><h3 className="mt-7 font-serif text-3xl">{p.title}</h3><p className="mt-4 text-sm">{p.category}</p><p className="mt-1 text-sm text-muted-foreground">{p.location}</p><p className="mt-5 text-sm leading-7 text-muted-foreground">{p.overview}</p></div><Button variant="ghost" className="gc-project-trigger mt-8 w-fit !rounded-none px-0 text-primary" onClick={e => openProject(p, e.currentTarget)}>View project <ArrowUpRight /></Button></div><div className="min-h-72">{p.cover ? <img src={p.cover} alt={p.title} loading="lazy" className="h-full w-full object-cover" /> : <ProjectPlaceholder title={p.title.toUpperCase()} />}</div></div>)}</div></section>

      <section className="gc-section border-y border-border bg-card"><div className="gc-container grid gap-8 lg:grid-cols-[.4fr_.6fr]"><div><SectionLabel>{content.gallery.label}</SectionLabel><h2 className="gc-heading mt-5">{content.gallery.title}<br /><em>{content.gallery.emphasis}</em></h2><p className="mt-6 max-w-sm text-sm leading-7 text-muted-foreground">A look at our work on site. Project galleries coming soon.</p></div><figure className="relative"><img src={siteAsset} alt="Construction site visual supplied for Green Constructions" loading="lazy" className="aspect-[16/9] w-full object-cover" /><figcaption className="mt-3 text-xs text-muted-foreground">Construction site visual</figcaption></figure></div></section>

      <section className="overflow-hidden bg-gc-deep py-16 text-cream"><div className="gc-container grid gap-10 md:grid-cols-[.45fr_.55fr] md:items-center"><div><SectionLabel>{content.milestone.label}</SectionLabel><h2 className="font-serif text-4xl leading-tight md:text-5xl">{content.milestone.title}<br /><em>{content.milestone.emphasis}</em></h2></div><div className="gc-marquee-window" aria-label="Practice milestones"><div className="gc-marquee-track">{Array.from({ length: 4 }, (_, i) => <div key={i} className="gc-milestone" aria-hidden={i > 1}><span>Since {content.milestone.since}</span><strong>{content.milestone.detail}</strong><span>{content.milestone.disciplines}</span></div>)}</div></div></div></section>

      <section id="founder" className="gc-section bg-background"><div className="gc-container grid gap-12 lg:grid-cols-[.85fr_1.15fr] lg:items-center lg:gap-20"><div className="overflow-hidden"><img src={portrait} alt="Portrait of Er. Anmay Saha" loading="lazy" className="mx-auto block aspect-[4/5] w-full object-cover" style={{ objectPosition: '50% 18%' }} /></div><div><SectionLabel>{content.founder.label}</SectionLabel><h2 className="gc-heading mt-5">Er. Anmay<br /><em>Saha.</em></h2><p className="mt-7 text-sm font-bold uppercase text-primary">{content.founder.role} · {content.brand}</p><div className="mt-8 grid gap-3 border-y border-border py-7 text-sm">{content.founder.credentials.map(c=><span key={c}>{c}</span>)}</div><div className="mt-8 flex flex-wrap gap-8"><Link to="/" className="gc-text-link inline-flex items-center gap-2">Visit Anmay Art <ArrowUpRight size={17} /></Link><a href="https://cretoverse.com" target="_blank" rel="noopener noreferrer" className="gc-text-link inline-flex items-center gap-2">Cretoverse <ArrowUpRight size={17} /></a></div></div></div></section>

      <section className="gc-section bg-gc-deep text-cream"><div className="gc-container"><SectionLabel>{content.why.label}</SectionLabel><h2 className="gc-heading mt-5">{content.why.title}<br /><em>{content.why.emphasis}</em></h2><div className="mt-12 grid border-t border-cream/20 sm:grid-cols-2 lg:grid-cols-4">{principles.map(({ title, copy, icon: Icon }) => <div key={title} className="border-b border-cream/20 p-7 lg:border-r"><Icon className="text-gold" size={28} strokeWidth={1.4} /><h3 className="mt-10 font-sans text-sm font-bold uppercase">{title}</h3><p className="mt-4 text-sm leading-7 text-cream/70">{copy}</p></div>)}</div></div></section>

      <section className="relative isolate flex min-h-[440px] items-center overflow-hidden text-cream"><img src={siteAsset} alt="Green Constructions building-site visual" loading="lazy" className="absolute inset-0 h-full w-full object-cover object-center" /><div className="absolute inset-0 bg-gc-deep/75" /><div className="gc-container relative w-full py-20"><SectionLabel>{content.cta.label}</SectionLabel><h2 className="mt-5 font-serif text-4xl leading-tight md:text-6xl">{content.cta.title}<br /><em>{content.cta.emphasis}</em></h2><p className="mt-6 max-w-xl text-sm leading-7">{content.cta.description}</p><Button asChild className="gc-button mt-8 !rounded-none"><a href="#contact">Start a project <ArrowRight /></a></Button></div></section>

      <section id="contact" className="gc-section bg-background"><div className="gc-container grid gap-12 lg:grid-cols-[.8fr_1.2fr] lg:gap-20"><div><SectionLabel>{content.contact.label}</SectionLabel><h2 className="gc-heading mt-5">{content.contact.title}<br /><em>{content.contact.emphasis}</em></h2><p className="mt-6 max-w-sm text-sm leading-7 text-muted-foreground">{content.contact.description}</p><p className="mt-10 text-sm font-semibold">{contact.location}</p>{contact.phone && <a href={`tel:${contact.phone}`} className="mt-3 block text-sm">{contact.phone}</a>}{contact.email && <a href={`mailto:${contact.email}`} className="mt-3 block text-sm">{contact.email}</a>}</div><div>{enquirySent ? <div role="status" className="border-t-2 border-primary py-8"><Check className="text-primary" size={32} /><h3 className="mt-5 font-serif text-3xl">Thank you.</h3><p className="mt-4 max-w-lg text-sm leading-7 text-muted-foreground">Your enquiry has been sent. We will get back to you soon.</p><Button variant="outline" className="mt-6 !rounded-none" onClick={() => { setEnquirySent(false); setEnquiryStatus(''); }}>Write another</Button></div> : <form className="grid gap-5" onSubmit={submit}><input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute left-[-9999px] h-0 w-0 opacity-0" /><div className="grid gap-5 sm:grid-cols-2"><label className="gc-field">Full name<input name="name" autoComplete="name" required placeholder="Your name" /></label><label className="gc-field">Phone number<input name="phone" type="tel" autoComplete="tel" required placeholder="Your number" onInput={e => e.currentTarget.setCustomValidity('')} /></label></div><label className="gc-field">Email address<input name="email" type="email" autoComplete="email" required placeholder="you@example.com" /></label><label className="gc-field">Select service<select name="service" required defaultValue=""><option value="" disabled>Choose a service</option>{['Interior Design','House Planning','Building Planning & Design','Construction Consultation','Structural Consultation','Renovation & Remodeling','Artwork','General Consultation','Other'].map(option => <option key={option}>{option}</option>)}</select></label><label className="gc-field">Message<textarea name="message" required rows={5} placeholder="Tell us about your project" /></label><Button className="gc-button mt-2 w-fit !rounded-none" type="submit" disabled={sendingEnquiry}>{sendingEnquiry ? 'Sending enquiry…' : 'Send enquiry'} <ArrowRight /></Button><p role="status" className="text-xs leading-5 text-muted-foreground">{enquiryStatus || 'Your enquiry will be sent securely by email.'}</p></form>}</div></div></section>
    </main>

    <footer className="bg-gc-charcoal py-16 text-cream"><div className="gc-container grid gap-12 border-b border-cream/20 pb-14 md:grid-cols-2 lg:grid-cols-5"><div><img src={gcLogo} className="gc-brand-logo" alt=""/><h2 className="mt-4 font-sans text-sm font-extrabold uppercase">{content.brand}</h2><p className="mt-5 text-sm leading-7 text-cream/65">{content.footer.description}</p></div><div><h3 className="gc-footer-title">Quick links</h3>{nav.map(n => <a key={n} href={`#${n.toLowerCase()}`} className="gc-footer-link">{n}</a>)}</div><div><h3 className="gc-footer-title">Our services</h3>{serviceItems.map(item => <a href="#services" key={item.title} className="gc-footer-link capitalize">{item.title}</a>)}</div><div><h3 className="gc-footer-title">Related & Connect</h3><GreenEcosystemLinks /></div><div><h3 className="gc-footer-title">Contact</h3><p className="text-sm text-cream/65">{contact.location}</p>{contact.phone && <a href={`tel:${contact.phone}`} className="gc-footer-link">{contact.phone}</a>}{contact.email && <a href={`mailto:${contact.email}`} className="gc-footer-link">{contact.email}</a>}</div></div><div className="gc-container flex flex-wrap justify-between gap-3 pt-7 text-xs text-cream/50"><span>© 2026 Green Constructions. All Rights Reserved.</span></div></footer>

    {selected && <div ref={overlayRef} role="dialog" aria-modal="true" aria-label={`${selected.title} project case study`} className="gc-case-study fixed inset-0 z-[80] overflow-y-auto bg-background text-foreground"><div className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/95 px-5 backdrop-blur md:px-10"><span className="text-xs font-bold uppercase tracking-widest">Green Constructions / {selected.title}</span><Button variant="ghost" className="!rounded-none" onClick={closeProject}>Close project <X /></Button></div><div className="gc-case-enter"><div className="relative flex min-h-[65vh] items-end overflow-hidden bg-gc-deep px-5 pb-16 pt-24 text-cream md:min-h-[75vh] md:px-16"><div className="gc-placeholder-lines opacity-20" aria-hidden="true" /><div className="relative z-10 mx-auto w-full max-w-7xl"><span className="gc-label">Project case study / {selected.category}</span><h2 className="mt-7 font-serif text-6xl uppercase leading-none md:text-8xl">{selected.title}</h2><p className="mt-6 font-serif text-2xl md:text-4xl">From structure<br />to experience.</p><p className="mt-9 text-sm">{selected.location}</p></div></div><div className="gc-container grid gap-8 border-b border-border py-14 md:grid-cols-[.4fr_.6fr]"><div><SectionLabel>Project information</SectionLabel><p className="mt-5 text-sm">{selected.category}<br />{selected.location}</p></div><p className="max-w-2xl font-serif text-2xl leading-snug md:text-3xl">{selected.overview}</p></div>{selected.sections.map(section => <section key={section.number} className="gc-container grid gap-8 border-b border-border py-16 md:grid-cols-[.4fr_.6fr] md:py-24"><div><SectionLabel>{section.number} — {section.title}</SectionLabel><h3 className="mt-5 font-serif text-3xl capitalize md:text-4xl">{section.title}</h3></div><div><p className="max-w-2xl text-base leading-8 text-muted-foreground">{section.copy}</p>{section.images.length > 0 && <div className="mt-8 grid gap-3 sm:grid-cols-2">{section.images.map((image, index) => <Button key={image.src} variant="ghost" className="h-auto !rounded-none p-0" aria-label={`Enlarge ${image.alt}`} onClick={() => setLightbox(gallery.findIndex(item => item.src === image.src))}><img src={image.src} alt={image.alt} loading="lazy" className="aspect-[4/3] w-full object-cover" /></Button>)}</div>}{section.images.length === 0 && <div className="mt-8 flex min-h-48 items-center justify-center border border-dashed border-border bg-stone px-6 text-center text-xs text-muted-foreground">Original {section.title.toLowerCase()} imagery awaiting upload</div>}</div></section>)}<div className="gc-container py-16"><SectionLabel>Project gallery</SectionLabel><h3 className="mt-4 font-serif text-4xl">The details, up close.</h3>{gallery.length ? <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3">{gallery.map((image, index) => <Button key={`${image.src}-${index}`} variant="ghost" className="h-auto !rounded-none p-0" onClick={() => setLightbox(index)} aria-label={`Enlarge ${image.alt}`}><img src={image.src} alt={image.alt} loading="lazy" className="aspect-square w-full object-cover" /></Button>)}</div> : <p className="mt-6 text-sm text-muted-foreground">Project-specific gallery photographs have not yet been supplied.</p>}<Button variant="outline" className="mt-12 !rounded-none" onClick={() => { const next = greenProjects.find(project => project.slug !== selected.slug); if (next) { setSelected(next); overlayRef.current?.scrollTo({ top: 0, behavior: 'smooth' }); } }}>Next project <ArrowRight /></Button></div></div></div>}
    {selected && lightbox !== null && gallery[lightbox] && <div className="gc-lightbox fixed inset-0 z-[90] grid place-items-center bg-gc-charcoal/95 p-4 text-cream" role="dialog" aria-modal="true" aria-label="Project image viewer"><Button variant="ghost" className="absolute right-4 top-4 text-cream" onClick={() => setLightbox(null)} aria-label="Close image"><X /></Button><Button variant="ghost" className="absolute left-3 top-1/2 text-cream" aria-label="Previous image" onClick={() => setLightbox((lightbox - 1 + gallery.length) % gallery.length)}><ChevronLeft /></Button><img src={gallery[lightbox].src} alt={gallery[lightbox].alt} className="max-h-[80vh] max-w-[85vw] object-contain" /><Button variant="ghost" className="absolute right-3 top-1/2 text-cream" aria-label="Next image" onClick={() => setLightbox((lightbox + 1) % gallery.length)}><ChevronRight /></Button><p className="absolute bottom-5 text-xs">{lightbox + 1} / {gallery.length}</p></div>}
  </div>{showPreloader && <div role="status" aria-label="Loading Green Constructions" className="fixed inset-0 z-[9999] grid place-items-center bg-white"><video src="/gc-logo-animation.mp4" autoPlay muted playsInline preload="auto" aria-hidden="true" className="h-full w-full object-contain" onEnded={() => setShowPreloader(false)} onError={() => setShowPreloader(false)} /></div>}</>;
}