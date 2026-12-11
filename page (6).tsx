import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOutAction } from "@/app/actions";

export const dynamic = "force-dynamic";

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ message?: string }> }) {
  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) redirect("/login");

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("full_name,business_name,verification_status,country_code")
    .eq("id", user.id)
    .maybeSingle();
  const params = await searchParams;

  return <main className="portal-page">
    <header className="portal-nav"><Link className="auth-brand" href="/"> <span className="brand-mark">P</span> PNG CONNECT</Link>
      <form action={signOutAction}><button className="btn btn-light" type="submit">Sign out</button></form>
    </header>
    <section className="portal-content">
      <p className="auth-eyebrow">CUSTOMER PORTAL</p>
      <h1>Welcome{profile?.full_name ? `, ${profile.full_name}` : ""}</h1>
      <p className="auth-subtitle">Manage your account and follow your business-number leasing application.</p>
      {params.message && <p className="form-notice success" role="status">{params.message}</p>}
      {error && <p className="form-notice error" role="alert">Your profile could not be loaded. Check that the database migration has been applied.</p>}
      <div className="portal-grid">
        <article className="portal-panel"><h2>Account details</h2>
          <p><strong>Name:</strong> {profile?.full_name || "Not provided"}</p>
          <p><strong>Email:</strong> {user.email}</p>
          <p><strong>Business:</strong> {profile?.business_name || "Not added"}</p>
          <p><strong>Country:</strong> {profile?.country_code || "PG"}</p>
        </article>
        <article className="portal-panel"><h2>Verification status</h2>
          <p><strong>{profile?.verification_status ?? "NOT_STARTED"}</strong></p>
          <p>Your business verification workflow is not yet available online. Do not submit identity documents by email.</p>
        </article>
      </div>
      <article className="portal-panel"><h2>Leasing services</h2><p>Lease requests, payments and live carrier provisioning are not yet enabled. Public number search does not reserve a number or guarantee activation.</p><Link href="/#number-search">Search authorised inventory</Link></article>
    </section>
  </main>;
}
