import type { Metadata } from "next";
import { AuthForm } from "@/components/AuthForm";

export const metadata: Metadata = { title: "Sign in" };

type Props = { searchParams: Promise<{ next?: string; error?: string }> };

/** Only allow same-site relative paths, so ?next= can't redirect to another domain. */
function safeNext(value: string | undefined): string {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : "/dashboard";
}

export default async function LoginPage({ searchParams }: Props) {
  const { next, error } = await searchParams;
  const notice =
    error === "confirmation" ? "That confirmation link is invalid or has expired. Try signing in." : undefined;

  return <AuthForm mode="login" next={safeNext(next)} notice={notice} />;
}
