'use client';
import {FormEvent,useState} from 'react';
import {signIn} from 'next-auth/react';
import {useRouter} from 'next/navigation';

export function LoginForm(){
  const[error,setError]=useState('');
  const[busy,setBusy]=useState(false);
  const router=useRouter();
  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();setBusy(true);setError('');
    const data=new FormData(event.currentTarget);
    const result=await signIn('credentials',{identifier:data.get('identifier'),password:data.get('password'),redirect:false,redirectTo:'/admin'});
    if(result?.error){setError('Email or password was not accepted.');setBusy(false);return;}
    router.push('/admin');
  }
  return <form className="admin-login-form" onSubmit={submit}>
    <label>Username or email<input name="identifier" type="text" required autoComplete="username"/></label>
    <label>Password<input name="password" type="password" required autoComplete="current-password"/></label>
    {error&&<p role="alert" className="login-error">{error}</p>}
    <button className="admin-save" type="submit" disabled={busy}>{busy?'Signing in…':'Sign in'}</button>
  </form>
}
