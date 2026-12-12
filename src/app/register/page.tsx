import Link from "next/link";
import { signUpAction } from "@/app/actions";
import { AuthShell, FormNotice } from "@/components/auth-shell";

type Props = {
  searchParams: Promise<{
    error?: string;
    message?: string;
  }>;
};

export default async function RegisterPage({ searchParams }: Props) {
  const params = await searchParams;

  return (
    <AuthShell
      title="Create your account"
      subtitle="Register to begin the business onboarding process."
    >
      <FormNotice
        error={params.error}
        message={params.message}
      />

      <form
        className="auth-form"
        action={signUpAction}
      >
        <label htmlFor="fullName">
          Full name
          <input
            id="fullName"
            name="fullName"
            type="text"
            autoComplete="name"
            minLength={2}
            maxLength={100}
            required
          />
        </label>

        <label htmlFor="email">
          Email address
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
          />
        </label>

        <label htmlFor="password">
          Password
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={12}
            maxLength={128}
            required
            aria-describedby="password-help"
          />
          <small id="password-help">
            Use at least 12 characters.
          </small>
        </label>

        <button
          className="btn btn-primary auth-submit"
          type="submit"
        >
          Create account
        </button>
      </form>

      <p className="auth-switch">
        Already registered?{" "}
        <Link href="/login">Sign in</Link>
      </p>
    </AuthShell>
  );
}
