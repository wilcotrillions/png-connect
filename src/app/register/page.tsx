import Link from "next/link";
import { signUpAction } from "@/app/actions";
import { AuthShell, FormNotice } from "@/components/auth-shell";
type Props = { searchParams: Promise<{ error?: string; message?: string }> };
export default async function RegisterPage({ searchParams }: Props) {
 const params=await searchParams;
 return <AuthShell title="Create your account" subtitle="Register to begin the business onboarding process.">
  <FormNotice error={params.error} message={params.message}/>
  <form className="auth-form" action={signUpAction}>
   <label>Full name<input name="fullName" autoComplete="name" minLength={2} maxLength={100} required/></label>
   <label>Email address<input name="email" type="email" autoComplete="email" required/></label>
   <label>Password<input name="password" type="password" autoComplete="new-password" minLength={12} required/><small>Use at least 12 characters.</small></label>
   <button className="btn btn-primary auth-submit" type="submit">Create account</button>
  </form><p className="auth-switch">Already registered? <Link href="/login">Sign in</Link></p>
 </AuthShell>;
}
