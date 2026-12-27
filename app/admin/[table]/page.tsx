"use client";
import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { db } from "@/lib/db";
import { sections, label, type Row } from "@/lib/sections";
const files = ["media","photo_url","resume_url"], long = ["description","about","intro","closing"];

export default function Manage() {
  const table = useParams<{ table: string }>().table, sec = sections[table];
  const [rows, setRows] = useState<Row[]>([]), [edit, setEdit] = useState<Row | null>(null);
  const [q, setQ] = useState(""), [note, setNote] = useState(""), [busy, setBusy] = useState(false);
  const inbox = table === "contact_messages", single = table === "profiles";
  const load = useCallback(async () => {
    const { data, error } = await db().from(table).select().order(inbox ? "created_at" : single ? "updated_at" : "sort_order");
    if (error) setNote(error.message); setRows(data ?? []); if (single && data) setEdit(data[0]);
  }, [table, inbox, single]);
  useEffect(() => { load(); }, [load]);
  if (!sec) return <p>Section not found.</p>;
  const set = (k: string, v: any) => setEdit(e => ({ ...e, [k]: v }));

  async function upload(f: string, list: FileList) {
    setBusy(true); const added: string[] = [];
    for (const file of Array.from(list)) {
      const path = `${table}/${crypto.randomUUID()}.${file.name.split(".").pop()!.toLowerCase()}`;
      const { error } = await db().storage.from("media").upload(path, file);
      if (error) setNote(error.message); else added.push(db().storage.from("media").getPublicUrl(path).data.publicUrl);
    }
    set(f, f === "media" ? [...(edit?.media ?? []), ...added] : added.length ? added : edit?.[f]); setBusy(false);
  }
  async function save(e: React.FormEvent) {
    e.preventDefault(); const { created_at, updated_at, ...row } = edit!;
    const bad = sec.fields.find(f => /url$/.test(f) && !files.includes(f) && row[f] && !/^https?:\/\//i.test(row[f]));
    if (bad) return setNote(`${label(bad)} must start with http:// or https://`);
    const { error } = await db().from(table).upsert(row);
    setNote(error ? error.message : "Saved."); if (!error) { if (!single) setEdit(null); load(); }
  }
  const stored = (r: Row) => files.flatMap(f => r[f] ?? []).map((u: string) => u.split("/public/media/")[1]).filter(Boolean);
  async function remove(r: Row) {
    if (!confirm("Delete this item and its files?")) return;
    const { error } = await db().from(table).delete().eq("id", r.id);
    if (!error && stored(r).length) await db().storage.from("media").remove(stored(r));
    setNote(error ? error.message : "Deleted."); load();
  }

  return <><h1 className="text-3xl font-semibold mb-4">{sec.name}</h1><p role="status" className="text-(--accent)">{note}</p>
    {edit ? <form onSubmit={save} className="grid gap-4">{sec.fields.map(f => <label key={f} className="grid gap-1">{label(f)}
      {f === "published" ? <select className="input" value={edit[f] ? "1" : ""} onChange={e => set(f, !!e.target.value)}><option value="">Draft</option><option value="1">Published</option></select>
      : files.includes(f) ? <div onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); upload(f, e.dataTransfer.files); }} className="border border-dashed border-(--line) p-3 rounded">
          <input type="file" multiple={f === "media"} accept=".jpg,.jpeg,.png,.webp,.pdf,.mp4" onChange={e => e.target.files && upload(f, e.target.files)} />
          <div className="flex flex-wrap gap-3 mt-2">{(edit[f] ?? []).map((u: string, i: number) => <span key={u}>
            {/\.(pdf|mp4)$/i.test(u) ? <a className="link" href={u} target="_blank">Preview file</a> : <img src={u} alt="Upload preview" className="h-24 rounded" />}
            {i > 0 && <button type="button" className="link" onClick={() => { const a = [...edit[f]]; [a[i - 1], a[i]] = [a[i], a[i - 1]]; set(f, a); }}>Move earlier</button>}
            <button type="button" className="link" onClick={() => set(f, edit[f].filter((x: string) => x !== u))}>Remove</button></span>)}</div></div>
      : long.includes(f) ? <textarea className="input" rows={5} value={edit[f] ?? ""} onChange={e => set(f, e.target.value)} />
      : <input className="input" type={f === "sort_order" ? "number" : "text"} required={f === "title" || f === "full_name"} value={edit[f] ?? ""} onChange={e => set(f, f === "sort_order" ? Number(e.target.value) : e.target.value)} />}
      </label>)}
      <div className="flex gap-3"><button className="btn solid" disabled={busy}>{busy ? "Uploading" : "Save changes"}</button>{!single && <button type="button" className="btn" onClick={() => setEdit(null)}>Cancel</button>}</div></form>
    : !single && <>
      <div className="flex gap-3 mb-4"><input className="input" placeholder="Search" aria-label="Search" value={q} onChange={e => setQ(e.target.value)} />
        {!inbox && <button className="btn solid whitespace-nowrap" onClick={() => setEdit({ published: false, sort_order: rows.length })}>Add new</button>}</div>
      {rows.filter(r => JSON.stringify(r).toLowerCase().includes(q.toLowerCase())).map(r => <div key={r.id} className="border-b border-(--line) py-3 flex gap-3">
        <div className="flex-1"><b>{r.title ?? r.name}</b><p className="text-(--muted) whitespace-pre-line">{inbox ? `${r.email}\n${r.message}` : r.published ? "Published" : "Draft"}</p></div>
        {!inbox && <button className="link" onClick={() => setEdit(r)}>Edit</button>}<button className="link" onClick={() => remove(r)}>Delete</button></div>)}
      {!rows.length && <p>Nothing here yet.</p>}</>}
  </>;
}
