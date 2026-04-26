"use client";

import { useActionState } from "react";
import { adminLogin } from "@/actions/auth-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initial = { ok: false, message: "" };

export default function AdminLoginPage() {
  const [state, formAction, pending] = useActionState(adminLogin, initial);

  return (
    <div className="mx-auto flex min-h-[min(70vh,32rem)] max-w-md items-center px-4 py-12">
      <form
        action={formAction}
        className="w-full space-y-5 rounded-2xl border border-slate-200 bg-white p-8 shadow-xl shadow-slate-900/10 ring-1 ring-slate-900/[0.04]"
      >
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-indigo-600">Console</p>
          <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-900">Sign in</h1>
          <p className="mt-1 text-sm text-slate-600">Use your staff credentials.</p>
        </div>
        <input type="hidden" name="callbackUrl" value="/admin" />
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" required autoComplete="email" />
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <Input id="password" name="password" type="password" required autoComplete="current-password" />
        </div>
        <Button type="submit" variant="accent" className="w-full" disabled={pending}>
          {pending ? "Signing in…" : "Sign in"}
        </Button>
        {state.message ? <p className="text-sm text-red-600">{state.message}</p> : null}
      </form>
    </div>
  );
}
