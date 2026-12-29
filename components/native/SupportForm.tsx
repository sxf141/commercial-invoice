'use client';
import {useState} from 'react';
import {innerWords as w} from '@/lib/ui-strings';
export default function SupportForm(){
 const [status,set]=useState(''); const pending=status===w.sending;
 return <form className="supportForm" data-shipsite-contact aria-busy={pending} onSubmit={async e=>{
  e.preventDefault(); if(pending)return; const form=e.currentTarget;set(w.sending);
  try{const response=await fetch('/api/_site/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({path:location.pathname,payload:Object.fromEntries(new FormData(form))}),signal:AbortSignal.timeout(15000)});
  if(!response.ok||!(await response.json()).ok)throw Error();form.reset();set(w.sent)}catch{set(w.fail)}
 }}>
 <label>{w.email}<input name="email" type="email" autoComplete="email" maxLength={254} required readOnly={pending}/></label>
 <label>{w.message}<textarea name="message" rows={6} required maxLength={4000} readOnly={pending}/></label>
 <button className="ss-primary" type="submit" disabled={pending}>{pending?w.sending:w.send}</button>
 <p data-shipsite-status role="status" aria-live="polite">{pending?'':status}</p></form>
}
