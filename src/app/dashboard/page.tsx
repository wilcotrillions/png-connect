import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOutAction } from "@/app/actions";
type Props = { searchParams: Promise<{ message?: string }> };
export default async function DashboardPage({ searchParams }: Props) {
 const supabase=await createClient(); const {data:{user}}=await supabase.auth.getUser(); if(!user) redirect("/login");
 const [{data:profile},{data:leases},params]=await Promise.all([
  supabase.from("profiles").select("full_name,business_name,verification_status").eq("id",user.id).maybeSingle(),
  supabase.from("leases").select("id,status,start_at,end_at,monthly_price_minor,currency,phone_numbers(e164,display_label)").eq("customer_id",user.id).order("created_at",{ascending:false}),
  searchParams
 ]);
 return <main className="portal-page"><header className="portal-nav"><a className="brand" href="/"><span className="brand-mark">P</span><span style={{color:"#fff"}}>PNG CONNECT</span></a><form action={signOutAction}><button className="btn btn-light" type="submit">Sign out</button></form></header>
 <section className="portal-content"><p className="auth-eyebrow">CUSTOMER PORTAL</p><h1>Welcome{profile?.full_name?`, ${profile.full_name}`:""}</h1><p className="auth-subtitle">Manage your account and review your PNG CONNECT service requests.</p>
 {params.message&&<p className="form-notice success">{params.message}</p>}
 <div className="portal-grid"><section className="portal-panel"><h2>Account profile</h2><p><strong>Email:</strong> {user.email}</p><p><strong>Business:</strong> {profile?.business_name||"Not provided"}</p><p><strong>Verification:</strong> {profile?.verification_status??"NOT_STARTED"}</p></section>
 <section className="portal-panel"><h2>Leasing status</h2><p>Lease requests and active leases associated with your account appear here.</p><p><strong>Records:</strong> {leases?.length??0}</p></section></div>
 <section className="portal-panel"><h2>Your leases</h2>{!leases?.length?<p>You do not have any leases yet. Search authorised inventory from the <a href="/#number-search">homepage</a>.</p>:
 <div style={{overflowX:"auto"}}><table style={{width:"100%",borderCollapse:"collapse",textAlign:"left"}}><thead><tr><th>Number</th><th>Status</th><th>Monthly price</th><th>Start</th><th>End</th></tr></thead><tbody>{leases.map(lease=>{const n=lease.phone_numbers as unknown as {e164?:string;display_label?:string}|null;return <tr key={lease.id}><td>{n?.display_label||n?.e164||"Number unavailable"}</td><td>{lease.status}</td><td>{(lease.monthly_price_minor/100).toFixed(2)} {lease.currency}</td><td>{lease.start_at?new Date(lease.start_at).toLocaleDateString():"—"}</td><td>{lease.end_at?new Date(lease.end_at).toLocaleDateString():"—"}</td></tr>})}</tbody></table></div>}</section></section></main>;
}
