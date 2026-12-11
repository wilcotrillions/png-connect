import Link from "next/link";
import { AuthShell, FormNotice } from "@/components/auth-shell";
import { forgotPasswordAction, signInAction, signUpAction, updatePasswordAction } from "@/app/actions";

type Props = { searchParams: Promise<{ error?: string; message?: string; next?: string }> };

export async function LoginPage({ searchParams }: Props) {
  const params = await searchParams;
  return <AuthShell title="Welcome back" subtitle="Sign in to manage your PNG CONNECT account.">
    <FormNotice error={params.error} message={params.message} />
    <form action={signInAction} className="auth-form">
      <input type="hidden" name="next" value={params.next ?? "/dashboard"} />
      <label>Email address<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
      <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
      <div className="auth-inline"><Link href="/forgot-password">Forgot password?</Link></div>
      <button className="btn btn-primary auth-submit" type="submit">Sign in</button>
    </form>
    <p className="auth-switch">New to PNG CONNECT? <Link href="/register">Create an account</Link></p>
  </AuthShell>;
}

export async function RegisterPage({ searchParams }: Props) {
  const params = await searchParams;
  return <AuthShell title="Create your account" subtitle="Register to apply for eligible business-number leasing services.">
    <FormNotice error={params.error} message={params.message} />
    <form action={signUpAction} className="auth-form">
      <label>Full name<input name="fullName" autoComplete="name" required minLength={2} maxLength={100} /></label>
      <label>Email address<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
      <label>Password<input name="password" type="password" autoComplete="new-password" required minLength={12} /><small>Use at least 12 characters.</small></label>
      <button className="btn btn-primary auth-submit" type="submit">Create account</button>
    </form>
    <p className="auth-switch">Already registered? <Link href="/login">Sign in</Link></p>
  </AuthShell>;
}

export async function ForgotPasswordPage({ searchParams }: Props) {
  const params = await searchParams;
  return <AuthShell title="Reset your password" subtitle="Enter your account email and we’ll send a reset link if an account exists.">
    <FormNotice error={params.error} message={params.message} />
    <form action={forgotPasswordAction} className="auth-form">
      <label>Email address<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
      <button className="btn btn-primary auth-submit" type="submit">Send reset link</button>
    </form>
    <p className="auth-switch"><Link href="/login">Back to sign in</Link></p>
  </AuthShell>;
}

export async function ResetPasswordPage({ searchParams }: Props) {
  const params = await searchParams;
  return <AuthShell title="Choose a new password" subtitle="Set a new password for your PNG CONNECT account.">
    <FormNotice error={params.error} message={params.message} />
    <form action={updatePasswordAction} className="auth-form">
      <label>New password<input name="password" type="password" autoComplete="new-password" required minLength={12} /><small>Use at least 12 characters.</small></label>
      <button className="btn btn-primary auth-submit" type="submit">Update password</button>
    </form>
  </AuthShell>;
}
