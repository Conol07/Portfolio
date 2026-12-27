"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { db } from "@/lib/db";
import { sections, type Row } from "@/lib/sections";
export default function Dashboard() {
  const [stats, setStats] = useState<Row[]>([]);
  useEffect(() => { Promise.all(Object.keys(sections).filter(k => k !== "profiles").map(async k => {
    const { data, count } = await db().from(k).select("*", { count: "exact" }).order(k === "contact_messages" ? "created_at" : "updated_at", { ascending: false }).limit(1);
    return { k, count, last: data?.[0] };
  })).then(setStats); }, []);
  return <><h1 className="text-3xl font-semibold mb-6">Dashboard</h1>
    <ul>{stats.map(s => <li key={s.k} className="flex gap-4 border-b border-(--line) py-3">
      <b className="w-10">{s.count ?? 0}</b><span className="flex-1">{sections[s.k].name}{s.last && <small className="block text-(--muted)">Latest: {s.last.title ?? s.last.name}</small>}</span>
      <Link className="link" href={`/admin/${s.k}`}>Manage</Link></li>)}</ul></>;
}
