'use client';

import {useState,type FormEvent} from 'react';

export default function ContactForm({locale}:{locale:string}){
  const[submitted,setSubmitted]=useState(false);
  const[busy,setBusy]=useState(false);
  const[error,setError]=useState('');
  const ml=locale==='ml';
  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();setBusy(true);setError('');
    const form=event.currentTarget;const data=new FormData(form);
    try{
      const response=await fetch('/api/public/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:data.get('name'),email:data.get('email'),subject:data.get('subject'),message:data.get('message')})});
      const result=await response.json();
      if(!response.ok)throw new Error(result.error||'Could not send this message.');
      setSubmitted(true);form.reset();
    }catch(err){setError(err instanceof Error?err.message:'Could not send this message. Please try again.');}
    finally{setBusy(false);}
  }
  if(submitted)return <div className="placeholder-note" role="status">{ml?'നന്ദി. നിങ്ങളുടെ സന്ദേശം ലഭിച്ചു.':'Thank you. Your message has been received.'}</div>;
  return <form className="admin-form" style={{maxWidth:800}} onSubmit={submit}><label>{ml?'പേര്':'Your name'}<input name="name" required minLength={2} maxLength={120} autoComplete="name"/></label><label>{ml?'ഇമെയിൽ വിലാസം':'Email address'}<input name="email" type="email" required maxLength={254} autoComplete="email"/></label><label className="full">{ml?'വിഷയം':'Subject'}<select name="subject" defaultValue="general"><option value="general">{ml?'പൊതുവായ ചോദ്യം':'General enquiry'}</option><option value="press">{ml?'മാധ്യമ ബന്ധം':'Press'}</option><option value="district">{ml?'ജില്ലാ ഡയറക്ടറി':'District directory'}</option></select></label><label className="full">{ml?'സന്ദേശം':'Your message'}<textarea name="message" required minLength={10} maxLength={5000}/></label>{error&&<p className="full login-error" role="alert">{error}</p>}<div className="full"><button className="btn-dark" type="submit" disabled={busy}>{busy?(ml?'അയയ്ക്കുന്നു…':'Sending…'):(ml?'അയയ്ക്കാം':'Send message')} →</button></div></form>;
}
