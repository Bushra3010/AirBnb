"use client";

import Link from "next/link";
import { useActionState } from "react";
import { logIn, signUp, type FormState } from "@/app/actions";

const input = "mt-1 h-11 w-full rounded-lg border border-border-input bg-bg px-3 text-base";

export default function AuthForm({ mode, next, linkError }: { mode: "login" | "signup"; next: string; linkError?: string }) {
  const signup = mode === "signup";
  const [state, action, pending] = useActionState<FormState, FormData>(signup ? signUp : logIn, {});
  const other = `/login?${new URLSearchParams({ next, ...(signup ? {} : { mode: "signup" }) })}`;

  return (
    <>
      <h1 className="text-2xl font-extrabold tracking-tight">{signup ? "Create your account" : "Welcome back"}</h1>
      <p className="mt-1 text-muted">{signup ? "Save places and keep your trips in one spot." : "Log in to reserve, save places and see your trips."}</p>
      {state.message ? (
        <p role="status" className="mt-6 rounded-2xl bg-surface p-4 text-sm font-semibold">
          {state.message}
        </p>
      ) : (
        <form action={action} className="mt-6 space-y-4">
          <input type="hidden" name="next" value={next} />
          {signup && (
            <label className="block text-sm font-bold">
              Your name
              <input name="name" autoComplete="name" required maxLength={80} className={input} />
            </label>
          )}
          <label className="block text-sm font-bold">
            Email
            <input name="email" type="email" autoComplete="email" required className={input} />
          </label>
          <label className="block text-sm font-bold">
            Password
            <input name="password" type="password" autoComplete={signup ? "new-password" : "current-password"} required minLength={8} className={input} />
          </label>
          <p role="alert" className="min-h-5 text-sm font-semibold text-danger">
            {state.error ?? linkError}
          </p>
          <button type="submit" disabled={pending} className="w-full rounded-full bg-accent py-3 font-bold text-on-accent hover:bg-accent-hover disabled:opacity-60">
            {pending ? "One moment…" : signup ? "Sign up" : "Log in"}
          </button>
        </form>
      )}
      <p className="mt-6 text-center text-sm text-muted">
        {signup ? "Already have an account?" : "New to Sarai?"}{" "}
        <Link href={other} className="font-bold text-accent hover:underline">
          {signup ? "Log in" : "Create an account"}
        </Link>
      </p>
    </>
  );
}
