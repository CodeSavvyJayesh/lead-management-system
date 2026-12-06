"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { buttonPrimary, inputBase, labelBase } from "./ui";

type Mode = "login" | "register";
type Fields = { fullName: string; email: string; password: string };
type Errors = Partial<Record<keyof Fields, string>>;

type Props = {
  mode: Mode;
  /** Where to go after signing in. Already sanitised by the page. */
  next?: string;
  notice?: string;
};

export function AuthForm({ mode, next = "/dashboard", notice }: Props) {
  const router = useRouter();
  const [fields, setFields] = useState<Fields>({ fullName: "", email: "", password: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmSentTo, setConfirmSentTo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const isRegister = mode === "register";

  function update<K extends keyof Fields>(key: K, value: string) {
    setFields((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setSubmitting(true);

    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(isRegister ? fields : { email: fields.email, password: fields.password }),
      });
      const body = (await res.json().catch(() => ({}))) as {
        error?: string;
        fieldErrors?: Errors;
        needsConfirmation?: boolean;
      };

      if (!res.ok) {
        setErrors(body.fieldErrors ?? {});
        setFormError(body.error ?? "Something went wrong. Please try again.");
        return;
      }

      if (isRegister && body.needsConfirmation) {
        setConfirmSentTo(fields.email);
        return;
      }

      router.replace(next);
      router.refresh();
    } catch {
      setFormError("Network error — check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmSentTo) {
    return (
      <div className="space-y-3 text-sm">
        <h1 className="text-lg font-semibold">Check your email</h1>
        <p className="text-stone-600">
          We sent a confirmation link to <span className="font-medium text-stone-900">{confirmSentTo}</span>. Open it
          to activate your account, then sign in.
        </p>
        <Link href="/login" className="font-medium text-accent hover:underline">
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div>
        <h1 className="text-lg font-semibold">{isRegister ? "Create your account" : "Sign in"}</h1>
        <p className="mt-1 text-sm text-stone-500">
          {isRegister ? "Start tracking enquiries and follow-ups." : "Pick up where you left off."}
        </p>
      </div>

      {notice && !formError && (
        <p className="rounded-md bg-stone-100 px-3 py-2 text-sm text-stone-700">{notice}</p>
      )}
      {formError && (
        <p role="alert" className="rounded-md bg-accent-soft px-3 py-2 text-sm text-accent">
          {formError}
        </p>
      )}

      {isRegister && (
        <Field label="Full name" id="fullName" error={errors.fullName}>
          <input
            id="fullName"
            autoComplete="name"
            className={inputBase}
            value={fields.fullName}
            onChange={(e) => update("fullName", e.target.value)}
            aria-invalid={Boolean(errors.fullName)}
            required
          />
        </Field>
      )}

      <Field label="Email" id="email" error={errors.email}>
        <input
          id="email"
          type="email"
          autoComplete="email"
          className={inputBase}
          value={fields.email}
          onChange={(e) => update("email", e.target.value)}
          aria-invalid={Boolean(errors.email)}
          required
        />
      </Field>

      <Field
        label="Password"
        id="password"
        error={errors.password}
        hint={isRegister ? "At least 8 characters." : undefined}
      >
        <input
          id="password"
          type="password"
          autoComplete={isRegister ? "new-password" : "current-password"}
          className={inputBase}
          value={fields.password}
          onChange={(e) => update("password", e.target.value)}
          aria-invalid={Boolean(errors.password)}
          required
        />
      </Field>

      <button type="submit" disabled={submitting} className={`${buttonPrimary} w-full`}>
        {submitting ? (isRegister ? "Creating account…" : "Signing in…") : isRegister ? "Create account" : "Sign in"}
      </button>

      <p className="text-center text-sm text-stone-500">
        {isRegister ? "Already have an account? " : "New here? "}
        <Link href={isRegister ? "/login" : "/register"} className="font-medium text-stone-900 hover:underline">
          {isRegister ? "Sign in" : "Create an account"}
        </Link>
      </p>
    </form>
  );
}

function Field({
  label,
  id,
  error,
  hint,
  children,
}: {
  label: string;
  id: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className={labelBase}>
        {label}
      </label>
      {children}
      {error ? (
        <p className="mt-1 text-xs text-red-700">{error}</p>
      ) : hint ? (
        <p className="mt-1 text-xs text-stone-500">{hint}</p>
      ) : null}
    </div>
  );
}
