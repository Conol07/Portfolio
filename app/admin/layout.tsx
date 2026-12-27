"use client";
import Link from "next/link";
import { db } from "@/lib/db";
import { sections } from "@/lib/sections";
import { usePathname } from "next/navigation";
export default function Admin({ children }: { children: React.ReactNode }) {
  if (usePathname() === "/admin/login") return children;
  return <div className="wrap grid md:grid-cols-[12rem_1fr] gap-8 py-8">
    <nav className="flex md:flex-col flex-wrap gap-3 self-start"><Link href="/admin">Dashboard</Link>
      {Object.entries(sections).map(([k, s]) => <Link key={k} href={`/admin/${k}`}>{s.name}</Link>)}
      <a href="/" target="_blank">Preview portfolio</a>
      <button className="btn" onClick={async () => { await db().auth.signOut(); location.href = "/admin/login"; }}>Sign out</button></nav>
    <main>{children}</main></div>;
}
