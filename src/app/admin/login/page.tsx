"use client";

import { useActionState } from "react";
import { Sparkles, Lock } from "lucide-react";
import { loginAction } from "@/actions/auth";
import { Input, Label } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(loginAction, undefined);

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm animate-fade-in-up">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 brand-glow">
            <Sparkles className="h-7 w-7 text-white" />
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">Shared Subs</h1>
          <p className="mt-1 text-sm text-muted">Admin portal — sign in to continue</p>
        </div>

        <form action={formAction} className="glass rounded-2xl p-6">
          <div className="mb-4">
            <Label htmlFor="password">Admin password</Label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <Input id="password" name="password" type="password" placeholder="••••••••" required className="pl-10" />
            </div>
          </div>
          {state?.error && <p className="mb-4 text-sm text-rose-400">{state.error}</p>}
          <Button type="submit" disabled={isPending} className="w-full">
            {isPending ? "Signing in…" : "Sign in"}
          </Button>
        </form>
        <p className="mt-6 text-center text-xs text-muted">
          Member of a subscription? Ask the admin for your personal link.
        </p>
      </div>
    </div>
  );
}
