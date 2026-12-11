import Link from "next/link";
import { forgotPasswordAction } from "@/app/actions";
import { AuthShell, FormNotice } from "@/components/auth-shell";
type Props = { searchParams: Promise<{ error?: string; message?: string }> };
export default async function ForgotPasswordPage({ searchParams }: Props) {
 const params=await searchParams;
 return <AuthShell title="Reset your password" subtitle="We will send a password reset link if the account exists.">
  <FormNotice error={params.error} message={params.message}/>
  <form className="auth-form" action={forgotPasswordAction}>
   <label>Email address<input name="email" type="email" autoComplete="email" required/></label>
   <button className="btn btn-primary auth-submit" type="submit">Send reset link</button>
  </form><p className="auth-switch"><Link href="/login">Back to sign in</Link></p>
 </AuthShell>;
}
