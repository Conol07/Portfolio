"use client";
import { useState } from "react";
import { z } from "zod";
import { db } from "@/lib/db";
const schema = z.object({ name: z.string().trim().min(2,"Enter your name").max(100), email: z.string().email("Enter a valid email").max(200), message: z.string().trim().min(10,"Write at least 10 characters").max(3000) });
export default function Contact() {
  const [note, setNote] = useState("");
  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const form = e.currentTarget;
    const r = schema.safeParse(Object.fromEntries(new FormData(form)));
    if (!r.success) return setNote(r.error.issues[0].message);
    const { error } = await db().from("contact_messages").insert(r.data);
    setNote(error ? "Message not sent. Try again." : "Message sent."); if (!error) form.reset();
  }
  return <form onSubmit={send} className="grid gap-3 max-w-md mt-4">
    <input className="input" name="name" aria-label="Name" placeholder="Name" />
    <input className="input" name="email" type="email" aria-label="Email" placeholder="Email" />
    <textarea className="input" name="message" rows={4} aria-label="Message" placeholder="Message" />
    <button className="btn solid">Send message</button><p role="status">{note}</p>
  </form>;
}
