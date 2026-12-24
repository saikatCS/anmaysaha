import { createFileRoute, Link } from '@tanstack/react-router';
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Loader2, LogOut, Trash2, Pencil, ImagePlus, Palette, Building2, HardHat, Video, Award, BookOpen, FileUp, X, ArrowLeft, Folder } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { GC_CATEGORIES, GC_SECTION_TITLES, normalizeProjectCategory, refreshRemoteContent, type GcCategory, type GcGalleryItem, type GcSection } from '@/lib/remote-content';

export const Route = createFileRoute('/admin')({
  ssr: false,
  head: () => ({ meta: [{ title: 'Admin — Anmay Art' }, { name: 'description', content: 'Content admin for Anmay Art.' }, { name: 'robots', content: 'noindex' }, { property: 'og:title', content: 'Admin — Anmay Art' }, { property: 'og:description', content: 'Content admin for Anmay Art.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }] }),
  component: AdminPage,
});

export const ART_CATEGORIES = [
  'Paintings',
  'Chalk Sculptures',
  'Sculptures made from Waste materials',
  'Clay Sculptures',
  'Crafts',
  'Huge Drawings',
  'Miniature Arts',
  'Decorative Works',
] as const;

export type ArtCategory = (typeof ART_CATEGORIES)[number];

// `books` is not yet in generated Supabase types, so route `books` queries through a narrow helper.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const booksTable = () => (supabase as unknown as { from: (table: 'books') => any }).from('books');

// Supabase database errors are plain objects, not Error instances, so read `message` directly.
function errorText(error: unknown): string {
  const e = (error ?? {}) as { message?: string; code?: string; details?: string; hint?: string };
  const text = [e.message, e.details, e.hint].filter(Boolean).join(' — ');
  if (!text) return 'unknown error';
  return e.code ? `${text} (code ${e.code})` : text;
}

const TEN_YEARS = 60 * 60 * 24 * 365 * 10;
async function uploadMedia(file: File, folder = 'uploads'): Promise<string> {
  const ext = file.name.split('.').pop() || (folder === 'books' ? 'pdf' : 'jpg');
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from('media').upload(path, file, { contentType: file.type });
  if (error) throw error;
  const { data, error: e2 } = await supabase.storage.from('media').createSignedUrl(path, TEN_YEARS);
  if (e2 || !data) throw e2 ?? new Error('Could not create image link');
  return data.signedUrl;
}
const uploadImage = (file: File) => uploadMedia(file, 'uploads');
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) + '-' + Math.random().toString(36).slice(2, 6);

const youtubeId = (value: string) => {
  try {
    const url = new URL(value.trim());
    if (url.hostname === 'youtu.be') return url.pathname.slice(1).split('/')[0] || null;
    if (url.hostname.endsWith('youtube.com')) {
      if (url.pathname === '/watch') return url.searchParams.get('v');
      const match = url.pathname.match(/^\/(?:embed|shorts|live)\/([^/?]+)/);
      return match?.[1] ?? null;
    }
  } catch { return null; }
  return null;
};

function AdminPage() {
  const [status, setStatus] = useState<'loading' | 'out' | 'denied' | 'in' | 'error'>('loading');
  const check = async () => {
    let timer: number | undefined;
    const verify = async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) return 'out' as const;
      const { data: ok, error } = await supabase.rpc('is_admin');
      if (error) return 'error' as const;
      return ok ? ('in' as const) : ('denied' as const);
    };
    const timeout = new Promise<'error'>((resolve) => { timer = window.setTimeout(() => resolve('error'), 10000); });
    try { setStatus(await Promise.race([verify(), timeout])); }
    catch { setStatus('error'); }
    finally { window.clearTimeout(timer); }
  };
  useEffect(() => { check(); }, []);
  if (status === 'loading') return <Center><Loader2 className="animate-spin text-primary" /></Center>;
  if (status === 'error') return <Center><p>Could not connect to the server. Check your internet and try again.</p><Button className="mt-4" onClick={() => window.location.reload()}>Try again</Button></Center>;
  if (status === 'out') return <Login onDone={check} />;
  if (status === 'denied') return <Center><p>This account does not have admin access.</p><Button className="mt-4" onClick={async () => { await supabase.auth.signOut(); setStatus('out'); }}>Sign out</Button></Center>;
  return <Panel onSignOut={async () => { await supabase.auth.signOut(); setStatus('out'); }} />;
}

const Center = ({ children }: { children: ReactNode }) => <main className="grid min-h-screen place-items-center bg-cream p-5"><div className="text-center">{children}</div></main>;

function Login({ onDone }: { onDone: () => Promise<void> }) {
  const [email, setEmail] = useState(''); const [password, setPassword] = useState('');
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => { e.preventDefault(); setBusy(true); setErr(''); const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password }); if (error) { setBusy(false); setErr('Incorrect email or password.'); } else { await onDone(); setBusy(false); } };
  return <main className="grid min-h-screen place-items-center bg-cream p-5"><form onSubmit={submit} className="w-full max-w-sm rounded-2xl border border-border bg-card p-8 shadow-soft"><p className="eyebrow">Anmay Art</p><h1 className="mt-2 text-3xl">Admin login</h1><label className="mt-6 block text-sm font-semibold">Email<Input type="email" required value={email} onChange={e => setEmail(e.target.value)} className="mt-1.5" /></label><label className="mt-4 block text-sm font-semibold">Password<Input type="password" required value={password} onChange={e => setPassword(e.target.value)} className="mt-1.5" /></label>{err && <p className="mt-3 text-sm text-destructive">{err}</p>}<Button type="submit" disabled={busy} className="mt-6 h-11 w-full">{busy ? <Loader2 className="animate-spin" /> : 'Sign in'}</Button><Link to="/" className="mt-4 block text-center text-sm text-muted-foreground">Back to website</Link></form></main>;
}

type Tab = 'art' | 'recent' | 'gc' | 'books' | 'art-blog' | 'construction-blog' | 'certificates';
function Panel({ onSignOut }: { onSignOut: () => void }) {
  const [tab, setTab] = useState<Tab>('art');
  const [pubModalOpen, setPubModalOpen] = useState(false);
  const [bookRefreshKey, setBookRefreshKey] = useState(0);
  const tabs: [Tab, string, ReactNode][] = [
    ['art', 'Art Work', <Palette key="a" size={18} />],
    ['recent', 'Recent Work', <Building2 key="r" size={18} />],
    ['gc', 'GC Project', <HardHat key="g" size={18} />],
    ['books', 'Books', <BookOpen key="bk" size={18} />],
    ['art-blog', 'ArtWorld Blog', <Video key="ab" size={18} />],
    ['construction-blog', 'Construction Blog', <Video key="cb" size={18} />],
    ['certificates', 'Certificates', <Award key="c" size={18} />],
  ];
  return (
    <main className="min-h-screen bg-cream">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-5 py-4">
          <div><p className="eyebrow">Anmay Art</p><h1 className="text-2xl">Admin panel</h1></div>
          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={() => setPubModalOpen(true)}><BookOpen size={16} /> Publication</Button>
            <Button asChild variant="outline"><Link to="/book">Open /book</Link></Button>
            <Button asChild variant="outline"><Link to="/">View site</Link></Button>
            <Button variant="ghost" onClick={onSignOut}><LogOut /> Sign out</Button>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-5xl px-5 py-8">
        <div className="flex flex-wrap gap-2">
          {tabs.map(([k, l, i]) => <Button key={k} variant={tab === k ? 'default' : 'outline'} className="h-11" onClick={() => setTab(k)}>{i}{l}</Button>)}
        </div>
        <div className="mt-8">
          {tab === 'art' ? <ArtAdmin />
            : tab === 'recent' ? <RecentAdmin />
              : tab === 'gc' ? <GcAdmin />
                : tab === 'books' ? <BookAdmin refreshKey={bookRefreshKey} onOpenUpload={() => setPubModalOpen(true)} />
                  : tab === 'certificates' ? <CertificateAdmin />
                    : <BlogAdmin category={tab === 'art-blog' ? 'artworld' : 'construction'} />}
        </div>
      </div>
      <PublicationModal
        open={pubModalOpen}
        onClose={() => setPubModalOpen(false)}
        onPublished={() => {
          setBookRefreshKey(k => k + 1);
          setTab('books');
          refreshRemoteContent();
        }}
      />
    </main>
  );
}

const Card = ({ title, children }: { title: string; children: ReactNode }) => <section className="rounded-2xl border border-border bg-card p-6"><h2 className="text-xl">{title}</h2><div className="mt-5 space-y-4">{children}</div></section>;
const Field = ({ label, children }: { label: string; children: ReactNode }) => <label className="block text-sm font-semibold">{label}<div className="mt-1.5 font-normal">{children}</div></label>;
const FileIn = ({ onFile, required }: { onFile: (f: File | null) => void; required?: boolean }) => <Input type="file" accept="image/*" required={required} onChange={e => onFile(e.target.files?.[0] ?? null)} />;

type Row = { id: string; title: string; image?: string | null; cover_image?: string | null; youtube_url?: string | null; description?: string; tagline?: string; category?: string; medium?: string; scope?: string; approach?: string; key_features?: string; location?: string; brief?: string; sections?: unknown; gallery?: unknown };
function useList(table: 'artworks' | 'projects' | 'gc_projects') {
  const [rows, setRows] = useState<Row[]>([]);
  const load = async () => { const { data } = await supabase.from(table).select('*').order('sort_order').order('created_at'); setRows((data as Row[]) ?? []); };
  useEffect(() => { load(); }, []);
  const remove = async (id: string) => { if (!confirm('Delete this item from the website?')) return; const { error } = await supabase.from(table).delete().eq('id', id); if (error) { alert('Could not delete: ' + errorText(error)); return; } await load(); refreshRemoteContent(); };
  return { rows, load, remove };
}
function ItemList({ rows, remove, onEdit }: ReturnType<typeof useList> & { onEdit: (r: Row) => void }) {
  if (!rows.length) return <p className="text-sm text-muted-foreground">Nothing added yet.</p>;
  return <ul className="divide-y divide-border rounded-2xl border border-border bg-card">{rows.map(r => <li key={r.id} className="flex items-center gap-4 p-4">{(r.image || r.cover_image) ? <img src={(r.image || r.cover_image) ?? ''} alt="" className="h-14 w-14 rounded-lg object-cover" /> : <div className="grid h-14 w-14 place-items-center rounded-lg bg-stone"><ImagePlus size={18} /></div>}<div className="min-w-0 flex-1"><p className="truncate font-semibold">{r.title}</p>{r.category && <p className="text-xs text-muted-foreground">{r.category}</p>}</div><Button variant="ghost" size="icon" aria-label={`Edit ${r.title}`} onClick={() => { onEdit(r); window.scrollTo({ top: 0, behavior: 'smooth' }); }}><Pencil /></Button><Button variant="ghost" size="icon" aria-label={`Delete ${r.title}`} onClick={() => remove(r.id)}><Trash2 /></Button></li>)}</ul>;
}
function useSubmit() {
  const [busy, setBusy] = useState(false); const [msg, setMsg] = useState('');
  const run = async (fn: () => Promise<void>) => { setBusy(true); setMsg(''); try { await fn(); setMsg('Saved — it is now live on the website.'); refreshRemoteContent(); } catch (e) { setMsg('Could not save: ' + (errorText(e))); } setBusy(false); };
  return { busy, msg, run };
}
const Save = ({ busy, msg, editing, onCancel }: { busy: boolean; msg: string; editing?: boolean; onCancel?: () => void }) => <div><div className="flex flex-wrap gap-2"><Button type="submit" disabled={busy} className="h-11">{busy ? <><Loader2 className="animate-spin" /> Uploading…</> : editing ? 'Save changes' : 'Save & publish'}</Button>{editing && <Button type="button" variant="outline" className="h-11" onClick={onCancel}>Cancel editing</Button>}</div>{msg && <p className="mt-2 text-sm text-muted-foreground">{msg}</p>}</div>;
const Current = ({ src }: { src?: string | null | undefined }) => src ? <div className="mb-2 flex items-center gap-2 text-xs text-muted-foreground"><img src={src} alt="" className="h-10 w-10 rounded object-cover" />Current image — choose a file only to replace it</div> : null;
const up = (f: File | null, old?: string | null) => f ? uploadImage(f) : Promise.resolve(old ?? '');

type BlogRow = { id: string; category: string; video_id: string; video_url: string; caption: string };
type CertificateRow = { id: string; title: string; file_url: string; file_type: string };
type BookRow = { id: string; title: string; summary?: string | null; cover_image: string; pdf_url: string | null; pdf_name?: string | null };

function PublicationModal({ open, onClose, onPublished }: { open: boolean; onClose: () => void; onPublished: () => void }) {
  const [title, setTitle] = useState(''); const [summary, setSummary] = useState('');
  const [coverFile, setCoverFile] = useState<File | null>(null); const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  if (!open) return null;
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !coverFile || !pdfFile) { setErr('Enter a book name, cover image, and PDF file.'); return; }
    setBusy(true); setErr('');
    try {
      const [cover_image, pdf_url] = await Promise.all([uploadMedia(coverFile, 'uploads'), uploadMedia(pdfFile, 'books')]);
      const { error } = await booksTable().insert({ title: title.trim(), summary: summary.trim(), cover_image, pdf_url, pdf_name: pdfFile.name, is_published: true });
      if (error) throw error;
      setTitle(''); setSummary(''); setCoverFile(null); setPdfFile(null);
      onPublished(); onClose();
    } catch (error) { setErr(`Could not publish: ${errorText(error)}`); }
    finally { setBusy(false); }
  };
  return (
    <div role="dialog" aria-modal="true" aria-label="Upload publication book" className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <div><h2 className="text-xl font-semibold">Publication — Book Form</h2><p className="text-xs text-muted-foreground">Publishes to /book (src/routes/book.tsx)</p></div>
          <Button type="button" variant="ghost" size="icon" aria-label="Close form" onClick={onClose}><X size={18} /></Button>
        </div>
        <form onSubmit={submit} className="mt-4 space-y-4">
          {err && <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{err}</p>}
          <Field label="Book name"><Input required value={title} onChange={e => setTitle(e.target.value)} placeholder="Enter book title" /></Field>
          <Field label="Cover image"><div className="flex items-center gap-2 rounded-xl border border-dashed border-border p-3"><ImagePlus size={16} className="shrink-0 text-primary" /><Input type="file" accept="image/*" required onChange={e => setCoverFile(e.target.files?.[0] ?? null)} /></div></Field>
          <Field label="Book PDF"><div className="flex items-center gap-2 rounded-xl border border-dashed border-border p-3"><FileUp size={16} className="shrink-0 text-primary" /><Input type="file" accept="application/pdf" required onChange={e => setPdfFile(e.target.files?.[0] ?? null)} /></div></Field>
          <Field label="Short note (optional)"><Textarea rows={2} value={summary} onChange={e => setSummary(e.target.value)} placeholder="Optional description" /></Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={busy}>Cancel</Button>
            <Button type="submit" disabled={busy}>{busy ? <><Loader2 className="mr-2 animate-spin" size={16} /> Uploading…</> : 'Publish to /book'}</Button>
          </div>
        </form>
      </div>
    </div>
  );
}

function BookAdmin({ refreshKey, onOpenUpload }: { refreshKey: number; onOpenUpload: () => void }) {
  const [rows, setRows] = useState<BookRow[]>([]); const [msg, setMsg] = useState('');
  const load = async () => { const { data, error } = await booksTable().select('id, title, summary, cover_image, pdf_url, pdf_name').order('created_at', { ascending: false }); if (error) setMsg(`Could not load books: ${errorText(error)}`); else setRows((data as BookRow[]) ?? []); };
  useEffect(() => { load(); }, [refreshKey]);
  const remove = async (id: string) => { if (!confirm('Delete this book from /book?')) return; const { error } = await booksTable().delete().eq('id', id); if (error) setMsg(`Could not delete: ${errorText(error)}`); else { await load(); refreshRemoteContent(); } };
  return (
    <Card title="Publications (/book)">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">Books uploaded here appear on the <Link to="/book" className="font-semibold text-primary underline">/book</Link> route.</p>
        <Button type="button" onClick={onOpenUpload}><BookOpen size={16} /> Upload book</Button>
      </div>
      {msg && <p className="text-sm text-destructive">{msg}</p>}
      {!rows.length ? <p className="text-sm text-muted-foreground">No books uploaded yet.</p> : (
        <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
          {rows.map(row => (
            <li key={row.id} className="flex items-center gap-4 p-4">
              <img src={row.cover_image} alt="" className="h-14 w-14 rounded-lg object-cover" />
              <div className="min-w-0 flex-1"><p className="truncate font-semibold">{row.title}</p><p className="truncate text-xs text-muted-foreground">{row.pdf_name || 'PDF attached'}</p></div>
              <Button variant="ghost" size="icon" aria-label={`Delete ${row.title}`} onClick={() => remove(row.id)}><Trash2 /></Button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function BlogAdmin({ category }: { category: 'artworld' | 'construction' }) {
  const [rows, setRows] = useState<BlogRow[]>([]); const [edit, setEdit] = useState<BlogRow | null>(null);
  const [url, setUrl] = useState(''); const [caption, setCaption] = useState(''); const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false);
  const load = async () => { const { data, error } = await supabase.from('blog_videos').select('*').eq('category', category).order('sort_order').order('created_at'); if (error) setMsg(`Could not load videos: ${error.message}`); else setRows((data as BlogRow[]) ?? []); };
  useEffect(() => { load(); }, [category]);
  const reset = () => { setEdit(null); setUrl(''); setCaption(''); };
  const submit = async (e: FormEvent) => {
    e.preventDefault(); const id = youtubeId(url); if (!id || !caption.trim()) { setMsg('Enter a valid YouTube URL and caption.'); return; }
    setBusy(true); setMsg('');
    const payload = { category, video_id: id, video_url: `https://www.youtube.com/embed/${id}`, caption: caption.trim() };
    const result = edit ? await supabase.from('blog_videos').update(payload).eq('id', edit.id) : await supabase.from('blog_videos').insert(payload);
    if (result.error) setMsg(`Could not save: ${result.error.message}`); else {
      try { setMsg('Video published successfully.'); reset(); await load(); await refreshRemoteContent(); }
      catch (error) { setMsg(`Saved, but the live page could not refresh: ${errorText(error)}`); }
    }
    setBusy(false);
  };
  const remove = async (id: string) => { if (!confirm('Delete this video from the website?')) return; const { error } = await supabase.from('blog_videos').delete().eq('id', id); if (error) setMsg(`Could not delete: ${error.message}`); else await load(); };
  return <div className="grid gap-6"><form onSubmit={submit}><Card title={`${category === 'artworld' ? 'ArtWorld' : 'Construction'} Blog`}><Field label="YouTube video URL"><Input required type="url" value={url} onChange={e => setUrl(e.target.value)} placeholder="https://www.youtube.com/watch?v=..." /></Field><Field label="Caption"><Input required value={caption} onChange={e => setCaption(e.target.value)} /></Field><div className="flex gap-2"><Button type="submit" disabled={busy}>{busy ? <Loader2 className="animate-spin" /> : edit ? 'Save changes' : 'Publish video'}</Button>{edit && <Button type="button" variant="outline" onClick={reset}>Cancel</Button>}</div>{msg && <p className="text-sm text-muted-foreground">{msg}</p>}</Card></form><ul className="divide-y divide-border rounded-2xl border border-border bg-card">{rows.map(row => <li key={row.id} className="flex items-center gap-3 p-4"><img src={`https://i.ytimg.com/vi/${row.video_id}/hqdefault.jpg`} alt="" className="h-14 w-24 rounded object-cover" /><span className="flex-1 font-semibold">{row.caption}</span><Button variant="ghost" size="icon" aria-label={`Edit ${row.caption}`} onClick={() => { setEdit(row); setUrl(row.video_url); setCaption(row.caption); }}><Pencil /></Button><Button variant="ghost" size="icon" aria-label={`Delete ${row.caption}`} onClick={() => remove(row.id)}><Trash2 /></Button></li>)}</ul></div>;
}

function CertificateAdmin() {
  const [rows, setRows] = useState<CertificateRow[]>([]); const [edit, setEdit] = useState<CertificateRow | null>(null);
  const [file, setFile] = useState<File | null>(null); const [title, setTitle] = useState(''); const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false); const [key, setKey] = useState(0);
  const load = async () => { const { data, error } = await supabase.from('certificates').select('*').order('sort_order').order('created_at'); if (error) setMsg(`Could not load certificates: ${error.message}`); else setRows((data as CertificateRow[]) ?? []); };
  useEffect(() => { load(); }, []);
  const reset = () => { setEdit(null); setFile(null); setTitle(''); setKey(value => value + 1); };
  const submit = async (e: FormEvent) => {
    e.preventDefault(); if (!title.trim() || (!file && !edit)) { setMsg('Choose an image or PDF and enter a caption.'); return; }
    if (file && !['application/pdf', 'image/jpeg', 'image/png', 'image/webp'].includes(file.type)) { setMsg('Use a PDF, JPG, PNG, or WebP certificate.'); return; }
    setBusy(true); setMsg('');
    try {
      const fileUrl = file ? await uploadMedia(file) : edit?.file_url ?? ''; const fileType = file?.type ?? edit?.file_type ?? 'image/jpeg';
      const result = edit ? await supabase.from('certificates').update({ title: title.trim(), file_url: fileUrl, file_type: fileType }).eq('id', edit.id) : await supabase.from('certificates').insert({ title: title.trim(), file_url: fileUrl, file_type: fileType });
      if (result.error) setMsg(`Could not save: ${result.error.message}`); else { setMsg('Certificate saved successfully.'); reset(); await load(); await refreshRemoteContent(); }
    } catch (error) { setMsg(`Could not save: ${errorText(error)}`); }
    setBusy(false);
  };
  const remove = async (id: string) => { if (!confirm('Delete this certificate from the website?')) return; const { error } = await supabase.from('certificates').delete().eq('id', id); if (error) setMsg(`Could not delete: ${error.message}`); else await load(); };
  return <div className="grid gap-6"><form key={key} onSubmit={submit}><Card title={edit ? `Edit certificate — ${edit.title}` : 'Add certificate'}><Field label="Certificate image or PDF"><Input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" required={!edit} onChange={e => setFile(e.target.files?.[0] ?? null)} /></Field><Field label="Caption"><Input required value={title} onChange={e => setTitle(e.target.value)} /></Field><div className="flex gap-2"><Button type="submit" disabled={busy}>{busy ? <Loader2 className="animate-spin" /> : edit ? 'Save changes' : 'Save certificate'}</Button>{edit && <Button type="button" variant="outline" onClick={reset}>Cancel</Button>}</div>{msg && <p className="text-sm text-muted-foreground">{msg}</p>}</Card></form><ul className="divide-y divide-border rounded-2xl border border-border bg-card">{rows.map(row => <li key={row.id} className="flex items-center gap-3 p-4"><span className="flex-1 font-semibold">{row.title}</span><Button variant="ghost" size="icon" aria-label={`Edit ${row.title}`} onClick={() => { setEdit(row); setTitle(row.title); setFile(null); }}><Pencil /></Button><Button variant="ghost" size="icon" aria-label={`Delete ${row.title}`} onClick={() => remove(row.id)}><Trash2 /></Button></li>)}</ul></div>;
}

function ArtAdmin() {
  const list = useList('artworks'); const s = useSubmit();
  const [edit, setEdit] = useState<Row | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ArtCategory>('Paintings');
  const [desc, setDesc] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [k, setK] = useState(0);
  const reset = () => { setEdit(null); setFile(null); setTitle(''); setCategory('Paintings'); setDesc(''); setYoutubeUrl(''); setK(x => x + 1); };
  const startEdit = (r: Row) => {
    setEdit(r); setTitle(r.title);
    const matched = ART_CATEGORIES.find(c => c.toLowerCase() === (r.category || r.medium || '').toLowerCase());
    setCategory(matched ?? 'Paintings'); setDesc(r.description ?? ''); setYoutubeUrl(r.youtube_url ?? ''); setFile(null); setK(x => x + 1);
  };
  const submit = (e: FormEvent) => {
    e.preventDefault(); if (!file && !edit) return;
    s.run(async () => {
      assertValidYouTubeUrls([youtubeUrl]);
      const image = await up(file, edit?.image);
      const payload = { title, medium: category, description: desc, image, youtube_url: youtubeUrl.trim() || null };
      const q = edit ? supabase.from('artworks').update(payload).eq('id', edit.id) : supabase.from('artworks').insert(payload);
      const { error } = await q; if (error) throw error; reset(); await list.load();
    });
  };
  return (
    <div className="grid gap-6">
      <form key={k} onSubmit={submit}>
        <Card title={edit ? `Edit artwork — ${edit.title}` : 'Add artwork — shows in “Beyond engineering”'}>
          <Field label="Artwork image">{edit && <Current src={edit.image} />}<FileIn required={!edit} onFile={setFile} /></Field>
          <Field label="Tagline / title"><Input required value={title} onChange={e => setTitle(e.target.value)} /></Field>
          <Field label="Artwork folder / category">
            <select required value={category} onChange={e => setCategory(e.target.value as ArtCategory)} className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
              {ART_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Short description (optional)"><Textarea value={desc} onChange={e => setDesc(e.target.value)} /></Field>
          <Field label="YouTube Video Link (Optional)"><Input type="url" value={youtubeUrl} onChange={e => setYoutubeUrl(e.target.value)} placeholder="https://www.youtube.com/watch?v=..." /></Field>
          <Save {...s} editing={!!edit} onCancel={reset} />
        </Card>
      </form>
      <ItemList {...list} onEdit={startEdit} />
    </div>
  );
}

type GItem = { file: File | null; caption: string; src?: string; youtubeUrl?: string };
function isValidYouTubeUrl(value: string): boolean {
  try {
    const url = new URL(value.trim());
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.hash) return false;
    if (url.hostname === 'youtu.be' || url.hostname === 'www.youtu.be') return /^\/[A-Za-z0-9_-]{11}\/?$/.test(url.pathname);
    if (url.hostname !== 'youtube.com' && url.hostname !== 'www.youtube.com') return false;
    if (url.pathname === '/watch') return /^[A-Za-z0-9_-]{11}$/.test(url.searchParams.get('v') ?? '');
    return /^\/(?:shorts|live)\/[A-Za-z0-9_-]{11}\/?$/.test(url.pathname);
  } catch { return false; }
}
function assertValidYouTubeUrls(values: string[]) {
  if (values.some((value) => value.trim() && !isValidYouTubeUrl(value))) throw new Error('Use a valid YouTube watch, youtu.be, shorts, or live link.');
}
function GalleryInputs({ items, setItems, min, max, includeYouTube = false }: { items: GItem[]; setItems: (v: GItem[]) => void; min: number; max: number; includeYouTube?: boolean }) {
  return <div className="space-y-3">{items.map((it, i) => <div key={i} className="grid gap-2 rounded-xl border border-border p-3 sm:grid-cols-[1fr_1fr_auto]"><div>{it.src && <Current src={it.src} />}<FileIn required={i < min && !it.src} onFile={f => setItems(items.map((x, j) => j === i ? { ...x, file: f } : x))} /></div><div className="grid gap-2"><label className="block text-xs font-semibold">Caption<Input aria-label={`Caption for image ${i + 1}`} className="mt-1 font-normal" placeholder={`Caption for image ${i + 1}`} value={it.caption} onChange={e => setItems(items.map((x, j) => j === i ? { ...x, caption: e.target.value } : x))} /></label>{includeYouTube && <label className="block text-xs font-semibold">YouTube Video Link (Optional)<Input aria-label={`YouTube Video Link (Optional) for image ${i + 1}`} type="url" className="mt-1 font-normal" placeholder="https://youtu.be/..." value={it.youtubeUrl ?? ''} onChange={e => setItems(items.map((x, j) => j === i ? { ...x, youtubeUrl: e.target.value } : x))} /></label>}</div>{it.src ? <Button type="button" variant="ghost" size="icon" aria-label="Remove image" onClick={() => setItems(items.filter((_, j) => j !== i))}><Trash2 /></Button> : <span />}</div>)}{items.length < max && <Button type="button" variant="outline" onClick={() => setItems([...items, { file: null, caption: '' }])}>+ Add image</Button>}</div>;
}
async function uploadGallery(items: GItem[]): Promise<GcGalleryItem[]> {
  const out: GcGalleryItem[] = [];
  for (const it of items) { const src = it.file ? await uploadImage(it.file) : it.src; if (src) out.push({ src, caption: it.caption, youtube_url: it.youtubeUrl?.trim() || null }); }
  return out;
}
const toItems = (g: unknown): GItem[] => ((g as GcGalleryItem[]) ?? []).map(x => ({ file: null, caption: x.caption ?? '', src: x.src, youtubeUrl: x.youtube_url ?? '' }));

function RecentAdmin() {
  const list = useList('projects'); const s = useSubmit();
  const blank = { title: '', tagline: '', description: '', scope: '', approach: '', key: '', location: '' };
  const [edit, setEdit] = useState<Row | null>(null); const [k, setK] = useState(0);
  const [f, setF] = useState(blank); const [cover, setCover] = useState<File | null>(null);
  const [coverYoutubeUrl, setCoverYoutubeUrl] = useState(''); const [gallery, setGallery] = useState<GItem[]>([{ file: null, caption: '' }]);
  const set = (key: keyof typeof blank) => (e: { target: { value: string } }) => setF({ ...f, [key]: e.target.value });
  const reset = () => { setEdit(null); setF(blank); setCover(null); setCoverYoutubeUrl(''); setGallery([{ file: null, caption: '' }]); setK(x => x + 1); };
  const startEdit = (r: Row) => { setEdit(r); setCover(null); setCoverYoutubeUrl(r.youtube_url ?? ''); setF({ title: r.title, tagline: r.tagline || r.category || '', description: r.description ?? '', scope: r.scope ?? '', approach: r.approach ?? '', key: r.key_features ?? '', location: r.location ?? '' }); const g = toItems(r.gallery); setGallery(g.length ? g : [{ file: null, caption: '' }]); setK(x => x + 1); };
  const submit = (e: FormEvent) => { e.preventDefault(); if (!cover && !edit) return; s.run(async () => {
    assertValidYouTubeUrls([coverYoutubeUrl, ...gallery.map(item => item.youtubeUrl ?? '')]);
    const cover_image = await up(cover, edit?.cover_image); const g = await uploadGallery(gallery);
    const row = { title: f.title, tagline: f.tagline, category: f.tagline || 'Project', description: f.description || f.tagline, scope: f.scope, approach: f.approach, key_features: f.key, location: f.location, cover_image, youtube_url: coverYoutubeUrl.trim() || null, gallery: g };
    const { error } = edit ? await supabase.from('projects').update(row).eq('id', edit.id) : await supabase.from('projects').insert({ ...row, slug: slugify(f.title) });
    if (error) throw error; reset(); await list.load();
  }); };
  return <div className="grid gap-6"><form key={k} onSubmit={submit}><Card title={edit ? `Edit recent work — ${edit.title}` : 'Add recent work — shows in “Some of My Recent Work”'}><Field label="Background / cover image">{edit && <Current src={edit.cover_image} />}<FileIn required={!edit} onFile={setCover} /></Field><Field label="YouTube Video Link (Optional) — cover image"><Input type="url" value={coverYoutubeUrl} onChange={e => setCoverYoutubeUrl(e.target.value)} placeholder="https://www.youtube.com/watch?v=..." /></Field><Field label="Project title"><Input required value={f.title} onChange={e => setF({ ...f, title: e.target.value })} /></Field><Field label="Tagline"><Input required value={f.tagline} onChange={set('tagline')} /></Field><Field label="About this project"><Textarea value={f.description} onChange={set('description')} /></Field><Field label="Scope"><Textarea value={f.scope} onChange={set('scope')} /></Field><Field label="Approach"><Textarea value={f.approach} onChange={set('approach')} /></Field><Field label="Key features (one per line)"><Textarea value={f.key} onChange={set('key')} /></Field><Field label="Project address"><Input value={f.location} onChange={set('location')} /></Field><Field label="Project images with captions"><GalleryInputs items={gallery} setItems={setGallery} min={0} max={12} includeYouTube /></Field><Save {...s} editing={!!edit} onCancel={reset} /></Card></form><ItemList {...list} onEdit={startEdit} /></div>;
}

type GcFolder = GcCategory | 'other';
const folderOf = (r: Row): GcFolder => normalizeProjectCategory(r.category) ?? 'other';

function GcAdmin() {
  const list = useList('gc_projects'); const [active, setActive] = useState<GcFolder | null>(null);
  if (active) return <GcCategoryPanel key={active} folder={active} list={list} onBack={() => setActive(null)} />;
  const countOf = (key: GcFolder) => list.rows.filter(r => folderOf(r) === key).length;
  const folders: GcFolder[] = [...GC_CATEGORIES, ...(countOf('other') ? ['other' as const] : [])];
  return <Card title="GC Project — choose a card to manage">
    <p className="text-sm text-muted-foreground">Each card is one filter on the website’s Projects page. Open a card to add, edit or delete the projects inside it.</p>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{folders.map(key => { const n = countOf(key); return <button key={key} type="button" onClick={() => setActive(key)} className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5 text-left transition hover:-translate-y-0.5 hover:border-primary hover:shadow-soft"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-stone text-primary"><Folder size={24} /></span><span className="min-w-0"><span className="block font-semibold">{key === 'other' ? 'Older projects (no card yet)' : key}</span><span className="block text-sm text-muted-foreground">{n} {n === 1 ? 'project' : 'projects'}</span></span></button>; })}</div>
  </Card>;
}

function GcCategoryPanel({ folder, list, onBack }: { folder: GcFolder; list: ReturnType<typeof useList>; onBack: () => void }) {
  const s = useSubmit(); const startCategory = folder === 'other' ? '' : folder;
  const [edit, setEdit] = useState<Row | null>(null); const [k, setK] = useState(0);
  const [title, setTitle] = useState(''); const [category, setCategory] = useState<string>(startCategory); const [location, setLocation] = useState(''); const [brief, setBrief] = useState(''); const [youtubeUrl, setYoutubeUrl] = useState('');
  const [cover, setCover] = useState<File | null>(null);
  const emptySections = () => GC_SECTION_TITLES.map(t => ({ title: t, copy: '', file: null as File | null, src: '' }));
  const [sections, setSections] = useState(emptySections);
  const blankGallery = () => Array.from({ length: 5 }, (): GItem => ({ file: null, caption: '' }));
  const [gallery, setGallery] = useState<GItem[]>(blankGallery);
  const rows = list.rows.filter(r => folderOf(r) === folder);
  const reset = () => { setEdit(null); setTitle(''); setCategory(startCategory); setLocation(''); setBrief(''); setYoutubeUrl(''); setCover(null); setSections(emptySections()); setGallery(blankGallery()); setK(x => x + 1); };
  const startEdit = (r: Row) => { setEdit(r); setTitle(r.title); setCategory(normalizeProjectCategory(r.category) ?? ''); setLocation(r.location ?? ''); setBrief(r.brief ?? ''); setYoutubeUrl(r.youtube_url ?? ''); setCover(null); const sec = (r.sections as GcSection[]) ?? []; setSections(GC_SECTION_TITLES.map((t, i) => ({ title: sec[i]?.title || t, copy: sec[i]?.copy ?? '', file: null, src: sec[i]?.image ?? '' }))); setGallery(toItems(r.gallery)); setK(x => x + 1); };
  const submit = (e: FormEvent) => { e.preventDefault(); s.run(async () => {
    assertValidYouTubeUrls([youtubeUrl]);
    const out: GcSection[] = []; for (const sec of sections) out.push({ title: sec.title, copy: sec.copy, image: sec.file ? await uploadImage(sec.file) : sec.src });
    const g = await uploadGallery(gallery); const cover_image = (await up(cover, edit?.cover_image)) || null;
    const row = { title, category, location, brief, sections: out, gallery: g, cover_image, youtube_url: youtubeUrl.trim() || null };
    const { error } = edit ? await supabase.from('gc_projects').update(row).eq('id', edit.id) : await supabase.from('gc_projects').insert(row);
    if (error) throw error; reset(); await list.load();
  }); };
  const heading = folder === 'other' ? 'Older projects' : folder;
  const showForm = folder !== 'other' || !!edit;
  return <div className="grid gap-6">
    <div className="flex flex-wrap items-center gap-3"><Button type="button" variant="outline" onClick={onBack}><ArrowLeft size={16} /> All cards</Button><h2 className="text-xl">GC Project — {heading}</h2></div>
    {showForm ? <form key={k} onSubmit={submit}><Card title={edit ? `Edit project — ${edit.title}` : `Add project — shows under “${folder}” on the Projects page`}>
      <Field label="Project title"><Input required value={title} onChange={e => setTitle(e.target.value)} /></Field>
      <Field label="Project title image (shown on the project card)">{edit && <Current src={edit.cover_image} />}<FileIn onFile={setCover} /></Field>
      <Field label="YouTube Video Link (Optional) — shows as a video thumbnail on the website"><Input type="url" value={youtubeUrl} onChange={e => setYoutubeUrl(e.target.value)} placeholder="https://www.youtube.com/watch?v=..." /></Field>
      <Field label="Location"><Input value={location} onChange={e => setLocation(e.target.value)} /></Field>
      <Field label="Brief about the project"><Textarea required value={brief} onChange={e => setBrief(e.target.value)} /></Field>
      <Field label="Card (website filter) — change it to move this project to another card"><select required value={category} onChange={e => setCategory(e.target.value)} className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"><option value="" disabled>Choose a card</option>{GC_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}</select></Field>
      {sections.map((sec, i) => <div key={i} className="rounded-xl border border-border p-4"><p className="text-sm font-bold">0{i + 1} / {sec.title}</p><Textarea className="mt-2" placeholder={`About ${sec.title.toLowerCase()}`} value={sec.copy} onChange={e => setSections(sections.map((x, j) => j === i ? { ...x, copy: e.target.value } : x))} /><div className="mt-2">{sec.src && <Current src={sec.src} />}<FileIn onFile={file => setSections(sections.map((x, j) => j === i ? { ...x, file } : x))} /></div></div>)}
      <Field label="06 / Project gallery (5–8 images)"><GalleryInputs items={gallery} setItems={setGallery} min={edit ? 0 : 5} max={8} /></Field>
      <Save {...s} editing={!!edit} onCancel={reset} />
    </Card></form> : <p className="text-sm text-muted-foreground">These older projects were added before the cards existed. Edit one to move it into a card.</p>}
    <ItemList {...list} rows={rows} onEdit={startEdit} />
  </div>;
}