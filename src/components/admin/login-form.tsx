"use client";

import { useEffect, useState, type FormEvent } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

export function AdminLoginForm() {
  const router = useRouter();
  const allowLocalAdmin = process.env.NODE_ENV === "development";
  const [email, setEmail] = useState(
    allowLocalAdmin ? "admin@nanakay.local" : "",
  );
  const [password, setPassword] = useState(
    allowLocalAdmin ? "LocalAdmin123!" : "",
  );
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [databaseAvailable, setDatabaseAvailable] = useState<boolean | null>(null);

  useEffect(() => {
    void checkDatabase();
  }, []);

  async function checkDatabase() {
    try {
      const response = await fetch("/api/v1/health", { cache: "no-store" });
      setDatabaseAvailable(response.ok);
      return response.ok;
    } catch {
      setDatabaseAvailable(false);
      return false;
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      if (!allowLocalAdmin && !(await checkDatabase())) {
        setError("The sign-in service is temporarily unavailable because PostgreSQL is unreachable.");
        return;
      }
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
        callbackUrl: "/admin",
      });
      if (!result || result.error) {
        setError("Sign in failed. Check your details or try again later.");
        return;
      }
      router.replace(result.url ?? "/admin");
      router.refresh();
    } catch {
      setError("Sign in is temporarily unavailable. Please try again later.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
      <div>
        <label className="field-label" htmlFor="admin-email">
          Email address
        </label>
        <input
          autoComplete="username"
          className="field-control"
          id="admin-email"
          maxLength={254}
          onChange={(event) => setEmail(event.target.value)}
          required
          type="email"
          value={email}
        />
      </div>
      <div>
        <label className="field-label" htmlFor="admin-password">
          Password
        </label>
        <input
          autoComplete="current-password"
          className="field-control"
          id="admin-password"
          maxLength={128}
          onChange={(event) => setPassword(event.target.value)}
          required
          type="password"
          value={password}
        />
      </div>
      <div aria-live="polite" className="min-h-6">
        {error ? (
          <p className="text-sm text-red-800" role="alert">
            {error}
          </p>
        ) : allowLocalAdmin ? (
          <p className="text-sm text-muted" role="status">
            Local development access is enabled.
          </p>
        ) : databaseAvailable === false ? (
          <p className="text-sm text-red-800" role="alert">
            The sign-in service is temporarily unavailable because PostgreSQL is unreachable.
          </p>
        ) : databaseAvailable === null ? (
          <p className="text-sm text-muted" role="status">
            Checking sign-in availability…
          </p>
        ) : null}
      </div>
      <button
        className="button-primary w-full"
        disabled={submitting || (!allowLocalAdmin && databaseAvailable !== true)}
        type="submit"
      >
        {submitting ? "Signing in…" : "Sign in"}
      </button>
      <p className="text-xs leading-5 text-muted">
        Self-service password reset is unavailable.
        Contact your system administrator.
      </p>
    </form>
  );
}
