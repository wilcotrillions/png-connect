import Link from "next/link";
import { updatePasswordAction } from "@/app/actions";
import { AuthShell, FormNotice } from "@/components/auth-shell";

type Props = {
  searchParams: Promise<{
    error?: string;
    message?: string;
  }>;
};

export default async function ResetPasswordPage({
  searchParams,
}: Props) {
  const params = await searchParams;

  return (
    <AuthShell
      title="Choose a new password"
      subtitle="Use at least 12 characters for your new password."
    >
      <FormNotice
        error={params.error}
        message={params.message}
      />

      <form
        className="auth-form"
        action={updatePasswordAction}
      >
        <label htmlFor="password">
          New password
          <input
            id="password"
            name="password"
            type="password"
            placeholder="Enter your new password"
            autoComplete="new-password"
            minLength={12}
            maxLength={128}
            required
            aria-describedby="password-help"
          />
          <small id="password-help">
            Your password must contain at least 12 characters.
          </small>
        </label>

        <button
          className="btn btn-primary auth-submit"
          type="submit"
        >
          Update password
        </button>
      </form>

      <p className="auth-switch">
        <Link href="/login">Back to sign in</Link>
      </p>
    </AuthShell>
  );
}
