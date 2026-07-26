"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { loginSchema } from "@/lib/validation";
import { AuthCard } from "@/components/auth-card";
import { Field, Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(
    params.get("suspended")
      ? "This account has been suspended. Contact support if you think this is a mistake."
      : null
  );
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }

    setLoading(true);
    const supabase = createClient();
    const { data: authData, error: authError } =
      await supabase.auth.signInWithPassword({
        email: parsed.data.email,
        password: parsed.data.password,
      });

    if (authError) {
      setLoading(false);
      setError("Invalid email or password.");
      return;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("is_suspended")
      .eq("id", authData.user.id)
      .single();
    setLoading(false);

    if (profile?.is_suspended) {
      await supabase.auth.signOut();
      setError(
        "This account has been suspended. Contact support if you think this is a mistake."
      );
      return;
    }

    router.push(params.get("next") || "/dashboard");
    router.refresh();
  }

  return (
    <AuthCard title="Welcome Back" subtitle="Log in to manage your campaigns">
      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        <Field label="Email">
          <Input
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </Field>
        <Field label="Password">
          <Input
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </Field>
        {error && <p className="m-0 text-danger text-sm">{error}</p>}
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Logging in…" : "Log In"}
        </Button>
        <p className="m-0 text-center text-sm text-muted">
          No account? <Link href="/register">Get Started</Link>
        </p>
        <p className="m-0 text-center text-sm">
          <Link href="/reset-password">Forgot your password?</Link>
        </p>
        <p className="m-0 text-center text-sm">
          <Link href="/">← Back to home</Link>
        </p>
      </form>
    </AuthCard>
  );
}
