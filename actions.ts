"use server";
import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
function safeNext(value:FormDataEntryValue|null){
  const path=typeof value==="string"?value:"/dashboard";
  return path.startsWith("/")&&!path.startsWith("//")?path:"/dashboard";
}
export async function signUpAction(form:FormData){
  const fullName=String(form.get("fullName")??"").trim(), email=String(form.get("email")??"").trim().toLowerCase(), password=String(form.get("password")??"");
  if(fullName.length<2||fullName.length>100||!/^\S+@\S+\.\S+$/.test(email)||password.length<12)
    redirect("/register?error=Enter%20a%20valid%20name%20and%20email.%20Password%20must%20be%20at%20least%2012%20characters.");
  const supabase=await createClient(), appUrl=process.env.NEXT_PUBLIC_APP_URL??"http://localhost:3000";
  const {error}=await supabase.auth.signUp({email,password,options:{data:{full_name:fullName},emailRedirectTo:`${appUrl}/auth/callback?next=/dashboard`}});
  if(error) redirect(`/register?error=${encodeURIComponent(error.message)}`);
  redirect("/register?message=Check%20your%20email%20for%20the%20verification%20link.");
}
export async function signInAction(form:FormData){
  const email=String(form.get("email")??"").trim().toLowerCase(), password=String(form.get("password")??""), next=safeNext(form.get("next"));
  const supabase=await createClient(), {error}=await supabase.auth.signInWithPassword({email,password});
  if(error) redirect(`/login?next=${encodeURIComponent(next)}&error=${encodeURIComponent(error.message)}`);
  const {data:{user}}=await supabase.auth.getUser();
  if(!user?.email_confirmed_at){await supabase.auth.signOut();redirect("/login?error=Verify%20your%20email%20before%20signing%20in.");}
  redirect(next);
}
export async function signOutAction(){const supabase=await createClient();await supabase.auth.signOut();redirect("/login?message=You%20have%20been%20signed%20out.");}
export async function forgotPasswordAction(form:FormData){
  const email=String(form.get("email")??"").trim().toLowerCase();
  if(!/^\S+@\S+\.\S+$/.test(email)) redirect("/forgot-password?error=Enter%20a%20valid%20email%20address.");
  const supabase=await createClient(), appUrl=process.env.NEXT_PUBLIC_APP_URL??"http://localhost:3000";
  const {error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo:`${appUrl}/auth/callback?next=/reset-password`});
  if(error) redirect(`/forgot-password?error=${encodeURIComponent(error.message)}`);
  redirect("/forgot-password?message=If%20an%20account%20exists%2C%20a%20reset%20link%20has%20been%20sent.");
}
export async function updatePasswordAction(form:FormData){
  const password=String(form.get("password")??"");
  if(password.length<12) redirect("/reset-password?error=Password%20must%20be%20at%20least%2012%20characters.");
  const supabase=await createClient(), {error}=await supabase.auth.updateUser({password});
  if(error) redirect(`/reset-password?error=${encodeURIComponent(error.message)}`);
  redirect("/dashboard?message=Your%20password%20has%20been%20updated.");
}
