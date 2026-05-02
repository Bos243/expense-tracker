'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { logout } from '@/app/auth/actions';
import {
    LayoutDashboard,
    PlusCircle,
    List,
    BarChart2,
    LogOut,
    DollarSign,
} from 'lucide-react';

const navItems = [
    { href: '/', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/add', label: 'Add Expense', icon: PlusCircle },
    { href: '/expenses', label: 'All Expenses', icon: List },
    { href: '/summary', label: 'Summary', icon: BarChart2 },
];

export default function Sidebar({ userName }: { userName: string }) {
    const pathname = usePathname();

    return (
        <aside style={{
            width: '220px',
            minHeight: '100vh',
            background: 'var(--surface)',
            borderRight: '1px solid var(--border)',
            display: 'flex',
            flexDirection: 'column',
            padding: '1.5rem 1rem',
            position: 'sticky',
            top: 0,
            flexShrink: 0,
        }}>
            {/* Logo */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '2rem', padding: '0 0.25rem' }}>
                <div style={{
                    width: '34px', height: '34px',
                    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                    borderRadius: '9px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: '0 0 16px rgba(99,102,241,0.3)',
                    flexShrink: 0,
                }}>
                    <DollarSign size={18} color="#fff" />
                </div>
                <div>
                    <div style={{ fontWeight: 800, fontSize: '0.9rem', lineHeight: 1.1, letterSpacing: '-0.01em' }}>Expense</div>
                    <div style={{ fontWeight: 800, fontSize: '0.9rem', color: 'var(--accent)', lineHeight: 1.1 }}>Tracker 101</div>
                </div>
            </div>

            {/* Nav */}
            <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', flex: 1 }}>
                {navItems.map(({ href, label, icon: Icon }) => {
                    const active = pathname === href;
                    return (
                        <Link
                            key={href}
                            href={href}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.6rem',
                                padding: '0.6rem 0.75rem',
                                borderRadius: '9px',
                                textDecoration: 'none',
                                fontWeight: active ? 600 : 500,
                                fontSize: '0.875rem',
                                color: active ? '#fff' : 'var(--muted)',
                                background: active ? 'var(--accent)' : 'transparent',
                                transition: 'all 0.15s',
                                boxShadow: active ? '0 2px 12px rgba(99,102,241,0.3)' : 'none',
                            }}
                            onMouseEnter={e => { if (!active) (e.currentTarget as HTMLElement).style.background = 'var(--surface2)'; (e.currentTarget as HTMLElement).style.color = 'var(--text)'; }}
                            onMouseLeave={e => { if (!active) { (e.currentTarget as HTMLElement).style.background = 'transparent'; (e.currentTarget as HTMLElement).style.color = 'var(--muted)'; } }}
                        >
                            <Icon size={17} />
                            {label}
                        </Link>
                    );
                })}
            </nav>

            {/* User + Logout */}
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem', marginTop: '1rem' }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--muted)', marginBottom: '0.5rem', paddingLeft: '0.25rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {userName || 'Team Member'}
                </div>
                <form action={logout}>
                    <button
                        type="submit"
                        style={{
                            display: 'flex', alignItems: 'center', gap: '0.5rem',
                            width: '100%', padding: '0.55rem 0.75rem',
                            background: 'transparent', border: '1px solid var(--border)',
                            borderRadius: '8px', color: 'var(--muted)',
                            fontSize: '0.85rem', fontWeight: 500, cursor: 'pointer',
                            transition: 'all 0.15s',
                        }}
                        onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(239,68,68,0.1)'; (e.currentTarget as HTMLElement).style.color = '#fca5a5'; (e.currentTarget as HTMLElement).style.borderColor = 'rgba(239,68,68,0.3)'; }}
                        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent'; (e.currentTarget as HTMLElement).style.color = 'var(--muted)'; (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'; }}
                    >
                        <LogOut size={15} /> Sign Out
                    </button>
                </form>
            </div>
        </aside>
    );
}
