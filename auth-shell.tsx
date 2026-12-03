import Link from "next/link";
import type {ReactNode} from "react";
export function AuthShell({title,subtitle,children}:{title:string;subtitle:string;children:ReactNode}){
 return <main className="auth-page"><section className="auth-card"><Link className="auth-brand" href="/"><span className="brand-mark">P</span> PNG CONNECT</Link><p className="auth-eyebrow">PAPUA NEW GUINEA BUSINESS CONNECTIVITY</p><h1>{title}</h1><p className="auth-subtitle">{subtitle}</p>{children}<p className="auth-legal">PNG CONNECT leases authorised business numbers; it does not transfer legal ownership.</p></section></main>;
}
export function FormNotice({error,message}:{error?:string;message?:string}){
 if(error)return <p className="form-notice error" role="alert">{error}</p>;
 if(message)return <p className="form-notice success" role="status">{message}</p>;
 return null;
}
