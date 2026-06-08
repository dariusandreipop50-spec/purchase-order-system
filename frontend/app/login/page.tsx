'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiFetch } from '@/lib/api';

export default function LoginPage(){
  const router=useRouter();
  const [email,setEmail]=useState('user@test.com');
  const [password,setPassword]=useState('password123');
  const [error,setError]=useState('');
  async function submit(e:React.FormEvent){e.preventDefault();setError('');try{const data=await apiFetch('/auth/login',{method:'POST',body:JSON.stringify({email,password})});localStorage.setItem('accessToken',data.accessToken);localStorage.setItem('user',JSON.stringify(data.user));router.push('/dashboard')}catch(err:any){setError(err.message)}}
  return <main><h1>Login</h1><form onSubmit={submit}><input value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email"/><input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password"/><button>Login</button></form>{error&&<p className="error">{error}</p>}<p className="muted">Demo: user@test.com / password123</p></main>
}
