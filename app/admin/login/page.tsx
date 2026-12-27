"use client";
import { useState } from "react";
import { db } from "@/lib/db";
export default function Login() {
  const [err, setErr] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const f = new FormData(e.currentTarget);
    const { error } = await db().auth.signInWithPassword({ email: String(f.get("email")), password: String(f.get("password")) });
    if (error) setErr("Wrong email or password."); else location.href = "/admin";
  }
  return <form onSubmit={submit} className="wrap !max-w-sm grid gap-3 py-24"><h1 className="text-3xl font-semibold">Admin sign in</h1>
    <input className="input" name="email" type="email" aria-label="Email" placeholder="Email" required />
    <input className="input" name="password" type="password" aria-label="Password" placeholder="Password" required />
    <button className="btn solid">Sign in</button><p role="alert">{err}</p></form>;
}
