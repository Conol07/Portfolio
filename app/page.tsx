import { createClient } from "@supabase/supabase-js";
import { Lock } from "lucide-react";
import Contact from "@/components/Contact";
import Reveal from "@/components/Reveal";
import { sections, type Row } from "@/lib/sections";
export const dynamic = "force-dynamic";

const embed = (u: string) => {
  const y = u.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/); if (y) return `https://www.youtube-nocookie.com/embed/${y[1]}`;
  const v = u.match(/vimeo\.com\/(\d+)/); return v ? `https://player.vimeo.com/video/${v[1]}` : null;
};
const Media = ({ src, alt }: { src: string; alt: string }) =>
  /\.pdf$/i.test(src) ? <a className="link" href={src}>View PDF</a>
  : /\.mp4$/i.test(src) ? <video src={src} controls className="rounded" />
  : <img src={src} alt={alt} loading="lazy" className="rounded" />;

export default async function Home() {
  const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { auth: { persistSession: false } });
  const keys = ["skills","projects","experiences","education","certificates","research","achievements","social_links"];
  const [{ data: p }, ...res] = await Promise.all([s.from("profiles").select().limit(1).single(), ...keys.map(k => s.from(k).select().eq("published", true).order("sort_order"))]);
  const data: Record<string, Row[]> = Object.fromEntries(keys.map((k, i) => [k, res[i].data ?? []]));
  const shown = keys.slice(0, -1).filter(k => data[k].length);
  const socials = data.social_links.map(l => <a key={l.id} className="link" href={l.url}>{l.title}</a>);
  return <>
    <nav className="wrap flex flex-wrap gap-4 py-5"><b className="mr-auto">{p?.full_name}</b><a href="#about">About</a>{shown.map(k => <a key={k} href={`#${k}`}>{sections[k].name}</a>)}<a href="#contact">Contact</a></nav>
    <main className="wrap">
      <Reveal><header className="py-16 grid md:grid-cols-[2fr_1fr] gap-10 items-center">
        <div><h1 className="text-5xl md:text-7xl font-extrabold leading-none">{p?.full_name}</h1>
          <p className="text-xl mt-4 text-(--accent)">{p?.headline}</p><p className="mt-3 max-w-xl text-(--muted)">{p?.intro}</p>
          <div className="flex flex-wrap gap-3 my-6">{data.projects.length > 0 && <a className="btn solid" href="#projects">View my projects</a>}{p?.resume_url?.[0] && <a className="btn" href={p.resume_url[0]}>Download my resume</a>}<a className="btn" href="#contact">Contact me</a></div>{socials}</div>
        {p?.photo_url?.[0] && <img src={p.photo_url[0]} alt={`Portrait of ${p.full_name}`} className="rounded-t-full aspect-[3/4] object-cover w-full max-w-xs" />}
      </header></Reveal>
      <Section id="about" name="About me"><p className="whitespace-pre-line max-w-2xl">{p?.about}</p></Section>
      {shown.map(k => <Section key={k} id={k} name={sections[k].name}>
        <div className={k === "skills" ? "grid sm:grid-cols-2 gap-6" : "grid gap-10"}>{data[k].map(r => <article key={r.id}>
          <h3 className="text-xl font-semibold">{r.title}</h3>
          <p className="text-(--muted)">{[r.subtitle, r.category, r.status, r.date_label].filter(Boolean).join(", ")}</p>
          <p className="whitespace-pre-line max-w-2xl">{r.description}</p>{r.tech && <p>Built with {r.tech}</p>}
          {r.media?.length > 0 && <div className="grid sm:grid-cols-2 gap-3 my-3">{r.media.map((m: string) => <Media key={m} src={m} alt={r.caption || r.title} />)}</div>}
          {r.caption && <p className="text-sm text-(--muted)">{r.caption}</p>}
          {r.video_url && (embed(r.video_url) ? <iframe className="w-full aspect-video rounded" src={embed(r.video_url)!} title={`${r.title} video`} allowFullScreen loading="lazy" /> : <a className="link" href={r.video_url}>Watch video</a>)}
          {[["url","Open link"],["github_url","GitHub"],["docs_url","Documentation"]].map(([f, t]) => r[f] && <a key={f} className="link" href={r[f]}>{t}</a>)}
        </article>)}</div></Section>)}
      <Section id="contact" name="Contact"><p>{p?.closing}</p>{p?.email && <a className="link" href={`mailto:${p.email}`}>{p.email}</a>}{socials}<Contact /></Section>
    </main>
    <footer className="wrap py-8 flex justify-between text-(--muted)"><span>{p?.full_name}</span><a href="/admin/login" aria-label="Admin sign in"><Lock size={14} /></a></footer>
  </>;
}
function Section({ id, name, children }: { id: string; name: string; children: React.ReactNode }) {
  return <section id={id} className="border-t border-(--line) py-14 grid md:grid-cols-[14rem_1fr] gap-6"><h2 className="text-2xl font-semibold">{name}</h2><div>{children}</div></section>;
}
