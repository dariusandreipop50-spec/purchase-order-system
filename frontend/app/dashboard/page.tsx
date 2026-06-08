'use client';
import Link from 'next/link';
import { getUser, logout } from '@/lib/auth';
export default function Dashboard(){const user=getUser();return <main><h1>Dashboard</h1><p>Utilizator: <b>{user?.name}</b></p><p>Rol: <b>{user?.role}</b></p><nav><Link href="/purchase-orders">My Purchase Orders</Link><Link href="/purchase-orders/new">Create PO</Link><Link href="/approval-queue">Approval Queue</Link></nav><button className="secondary" onClick={logout}>Logout</button></main>}
