"use client";

import { useActionState } from "react";
import { submitContact } from "@/actions/public-forms";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const initial = { ok: false, message: "" };

export default function ContactPage() {
  const [state, formAction, pending] = useActionState(submitContact, initial);

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl font-semibold tracking-tight">Contact</h1>
      <p className="mt-3 text-[var(--muted-foreground)]">Questions, partnerships, media, or campaign ideas.</p>
      <form action={formAction} className="mt-8 space-y-4">
        <input type="text" name="website" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden />
        <div><Label htmlFor="name">Name</Label><Input id="name" name="name" required /></div>
        <div><Label htmlFor="email">Email</Label><Input id="email" name="email" type="email" required /></div>
        <div><Label htmlFor="subject">Subject</Label><Input id="subject" name="subject" /></div>
        <div><Label htmlFor="message">Message</Label><Textarea id="message" name="message" required /></div>
        <Button type="submit" disabled={pending} variant="accent" className="rounded-full">{pending ? "Sending…" : "Send message"}</Button>
        {state.message ? <p className={`text-sm ${state.ok ? "text-emerald-600 dark:text-emerald-400" : "text-red-600"}`}>{state.message}</p> : null}
      </form>
    </div>
  );
}
