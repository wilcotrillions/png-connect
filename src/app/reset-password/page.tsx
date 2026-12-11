import Link from "next/link";
import { updatePasswordAction } from "@/app/actions";
import { AuthShell, FormNotice } from "@/components/auth-shell";
type Props = { searchParams: Promise<{ error?: string }> };
export default async function ResetPasswordPage({ searchParams }: Props) {
 const params=await searchParams;
 return <AuthShell title="Choose a new password" subtitle="Use at least 12 characters for your new password.">
  <FormNotice error={params.error}/>
  <form className="auth-form" action={updatePasswordAction}>
   <label>New password<input name="password" type="password" autoComplete="new-password" minLength={12} required/></label>
   <button className="btn btn-primary auth-submit" type="submit">Update password</button>
  </form><p className="auth-switch"><Link href="/login">Back to sign in</Link></p>
 </AuthShell>;
}
