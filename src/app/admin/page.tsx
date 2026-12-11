import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AdminMfaSetup } from "@/components/admin-mfa-setup";
import { signOutAction } from "@/app/actions";
export default async function AdminPage() {
 const supabase=await createClient(); const {data:{user}}=await supabase.auth.getUser(); if(!user) redirect("/login?next=%2Fadmin");
 const [{data:role},{data:assurance}]=await Promise.all([
  supabase.from("user_roles").select("role,is_active").eq("user_id",user.id).maybeSingle(),
  supabase.auth.mfa.getAuthenticatorAssuranceLevel()
 ]);
 if(!role?.is_active||!(["ADMIN","SUPPORT","COMPLIANCE"] as string[]).includes(role.role)) redirect("/dashboard?message=You%20do%20not%20have%20staff%20access.");
 const aal=assurance?.currentLevel??"aal1";
 return <main className="portal-page"><header className="portal-nav"><a className="brand" href="/"><span className="brand-mark">P</span><span style={{color:"#fff"}}>PNG CONNECT</span></a><form action={signOutAction}><button className="btn btn-light" type="submit">Sign out</button></form></header>
 <section className="portal-content"><p className="auth-eyebrow">RESTRICTED STAFF AREA</p><h1>Operations console</h1><p className="auth-subtitle">Staff role: {role.role}. Access is limited by account role and authentication assurance level.</p>
 {aal!=="aal2"?<AdminMfaSetup/>:<section className="portal-panel"><h2>Administrator access verified</h2><p>Your authenticator MFA session is at assurance level AAL2.</p><p>Inventory, provisioning, payments and customer-review mutation tools are not enabled in this release.</p></section>}</section></main>;
}
