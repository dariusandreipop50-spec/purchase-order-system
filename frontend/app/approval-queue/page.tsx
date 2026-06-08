'use client';
import { useEffect,useState } from 'react';
import Link from 'next/link';
import { apiFetch } from '@/lib/api';
export default function ApprovalQueue(){const [items,setItems]=useState<any[]>([]);const [error,setError]=useState('');useEffect(()=>{apiFetch('/purchase-orders/approval-queue').then(setItems).catch(e=>setError(e.message))},[]);return <main><h1>Approval Queue</h1><Link className="button secondary" href="/dashboard">Dashboard</Link>{error&&<p className="error">{error}</p>}{items.length===0&&<p>Nu ai PO-uri de aprobat.</p>}{items.map(po=><div className="card" key={po.id}><h3><Link href={`/purchase-orders/${po.id}`}>{po.title}</Link></h3><p>Creator: {po.creator?.name}</p><p>{po.amount} USD · {po.category}</p><p>Status: <b>{po.status}</b></p></div>)}</main>}
