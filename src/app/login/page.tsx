import Link from "next/link";
import { signInAction } from "@/app/actions";
import { AuthShell, FormNotice } from "@/components/auth-shell";
type Props = { searchParams: Promise<{ error?: string; message?: string; next?: string }> };
export default async function LoginPage({ searchParams }: Props) {
 const params=await searchParams;
 return <AuthShell title="Welcome back" subtitle="Sign in to manage your PNG CONNECT account.">
  <FormNotice error={params.error} message={params.message}/>
  <form className="auth-form" action={signInAction}>
   <input type="hidden" name="next" value={params.next ?? "/dashboard"}/>
   <label>Email address<input name="email" type="email" autoComplete="email" required/></label>
   <label>Password<input name="password" type="password" autoComplete="current-password" required/></label>
   <div className="auth-inline"><Link href="/forgot-password">Forgot password?</Link></div>
   <button className="btn btn-primary auth-submit" type="submit">Sign in</button>
  </form><p className="auth-switch">New to PNG CONNECT? <Link href="/register">Create an account</Link></p>
 </AuthShell>;
}
