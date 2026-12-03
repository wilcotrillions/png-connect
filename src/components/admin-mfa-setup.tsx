"use client";
import {useState} from "react";
import {createClient} from "@/lib/supabase/client";
export function AdminMfaSetup(){
 const [factorId,setFactorId]=useState(""),[qr,setQr]=useState(""),[secret,setSecret]=useState(""),[code,setCode]=useState(""),[message,setMessage]=useState(""),[busy,setBusy]=useState(false);
 async function begin(){
  setBusy(true);setMessage("");const supabase=createClient();
  const {data,error}=await supabase.auth.mfa.enroll({factorType:"totp",friendlyName:"PNG CONNECT administrator"});
  setBusy(false);if(error){setMessage(error.message);return;}setFactorId(data.id);setQr(data.totp.qr_code);setSecret(data.totp.secret);
 }
 async function verify(){
  if(!factorId||code.trim().length!==6)return;setBusy(true);setMessage("");const supabase=createClient();
  const {data:challenge,error:challengeError}=await supabase.auth.mfa.challenge({factorId});
  if(challengeError){setBusy(false);setMessage(challengeError.message);return;}
  const {error}=await supabase.auth.mfa.verify({factorId,challengeId:challenge.id,code:code.trim()});
  setBusy(false);if(error){setMessage(error.message);return;}window.location.reload();
 }
 return <section className="portal-panel"><h2>Secure administrator access</h2><p>Staff accounts must enrol an authenticator factor before opening the control panel.</p>
 {!factorId?<button className="btn btn-primary" onClick={begin} disabled={busy}>{busy?"Preparing…":"Set up authenticator MFA"}</button>:<>
 <p>Scan the QR code with an authenticator app.</p><img className="mfa-qr" src={qr} alt="Authenticator enrollment QR code"/>
 <p className="portal-muted">Manual setup key: <code>{secret}</code></p>
 <label className="mfa-code">Six-digit code<input value={code} onChange={e=>setCode(e.target.value)} inputMode="numeric" autoComplete="one-time-code" maxLength={6}/></label>
 <button className="btn btn-primary" onClick={verify} disabled={busy||code.trim().length!==6}>{busy?"Verifying…":"Verify and enable MFA"}</button></>}
 {message&&<p className="form-notice error" role="alert">{message}</p>}</section>;
}
