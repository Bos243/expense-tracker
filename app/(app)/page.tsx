import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { CATEGORY_COLORS } from '@/lib/types';
import { formatCurrency, formatDate } from '@/lib/utils';
import Link from 'next/link';
import { TrendingUp, DollarSign, Clock, CheckCircle, Flag, PlusCircle } from 'lucide-react';

export default async function DashboardPage() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) redirect('/login');

    // Fetch all expenses with profile info
    const { data: expenses = [] } = await supabase
        .from('expenses')
        .select('*, profiles(full_name)')
        .order('date', { ascending: false })
        .limit(100);

    const safeExpenses = expenses ?? [];

    // Stats
    const totalAmount = safeExpenses.reduce((sum, e) => sum + Number(e.amount), 0);
    const thisMonth = new Date().toISOString().slice(0, 7);
    const monthlyExpenses = safeExpenses.filter(e => e.date?.startsWith(thisMonth));
    const monthlyTotal = monthlyExpenses.reduce((sum, e) => sum + Number(e.amount), 0);
    const pendingCount = safeExpenses.filter(e => e.status === 'pending').length;
    const approvedCount = safeExpenses.filter(e => e.status === 'approved').length;
    const flaggedCount = safeExpenses.filter(e => e.status === 'flagged').length;

    // Category breakdown
    const byCat: Record<string, number> = {};
    safeExpenses.forEach(e => {
        byCat[e.category] = (byCat[e.category] || 0) + Number(e.amount);
    });
    const topCategories = Object.entries(byCat).sort((a, b) => b[1] - a[1]).slice(0, 5);

    // Per-person totals
    const byPerson: Record<string, { name: string; total: number }> = {};
    safeExpenses.forEach(e => {
        const name = e.profiles?.full_name || 'Unknown';
        if (!byPerson[e.user_id]) byPerson[e.user_id] = { name, total: 0 };
        byPerson[e.user_id].total += Number(e.amount);
    });
    const personTotals = Object.values(byPerson).sort((a, b) => b.total - a.total);
    const maxPersonTotal = personTotals[0]?.total || 1;

    const recent = safeExpenses.slice(0, 8);

    const statCards = [
        { label: 'Total Spent', value: formatCurrency(totalAmount), icon: DollarSign, color: '#6366f1', glow: 'rgba(99,102,241,0.2)' },
        { label: 'This Month', value: formatCurrency(monthlyTotal), icon: TrendingUp, color: '#10b981', glow: 'rgba(16,185,129,0.2)' },
        { label: 'Pending Review', value: pendingCount.toString(), icon: Clock, color: '#f59e0b', glow: 'rgba(245,158,11,0.2)' },
        { label: 'Approved', value: approvedCount.toString(), icon: CheckCircle, color: '#10b981', glow: 'rgba(16,185,129,0.2)' },
    ];

    return (
        <div className="fade-in">
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h1 style={{ margin: 0, fontSize: '1.6rem', fontWeight: 800, letterSpacing: '-0.02em' }}>Dashboard</h1>
                    <p style={{ margin: '0.25rem 0 0', color: 'var(--muted)', fontSize: '0.875rem' }}>
                        {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                    </p>
                </div>
                <Link href="/add" style={{
                    display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
                    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                    color: '#fff', textDecoration: 'none', fontWeight: 600,
                    padding: '0.6rem 1.25rem', borderRadius: '10px', fontSize: '0.875rem',
                    boxShadow: '0 4px 15px rgba(99,102,241,0.35)',
                    transition: 'all 0.2s',
                }}>
                    <PlusCircle size={16} /> Add Expense
                </Link>
            </div>

            {/* Stat Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                {statCards.map(({ label, value, icon: Icon, color, glow }) => (
                    <div key={label} className="card" style={{ position: 'relative', overflow: 'hidden' }}>
                        <div style={{ position: 'absolute', top: '-20px', right: '-20px', width: '80px', height: '80px', background: glow, borderRadius: '50%', filter: 'blur(20px)' }} />
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                            <div style={{ width: '36px', height: '36px', borderRadius: '9px', background: glow, display: 'flex', alignItems: 'center', justifyContent: 'center', border: `1px solid ${color}33` }}>
                                <Icon size={18} color={color} />
                            </div>
                            <span style={{ fontSize: '0.8rem', color: 'var(--muted)', fontWeight: 500 }}>{label}</span>
                        </div>
                        <div style={{ fontSize: '1.75rem', fontWeight: 800, letterSpacing: '-0.02em', color }}>{value}</div>
                        {label === 'Pending Review' && flaggedCount > 0 && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.25rem', fontSize: '0.75rem', color: '#fca5a5' }}>
                                <Flag size={11} /> {flaggedCount} flagged
                            </div>
                        )}
                    </div>
                ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
                {/* By Person */}
                <div className="card">
                    <h2 style={{ margin: '0 0 1.25rem', fontSize: '1rem', fontWeight: 700 }}>Spending by Person</h2>
                    {personTotals.length === 0 ? (
                        <p style={{ color: 'var(--muted)', fontSize: '0.875rem' }}>No expenses yet.</p>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                            {personTotals.map(({ name, total }) => (
                                <div key={name}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem', fontSize: '0.875rem' }}>
                                        <span style={{ fontWeight: 600 }}>{name}</span>
                                        <span style={{ color: 'var(--accent)', fontWeight: 700 }}>{formatCurrency(total)}</span>
                                    </div>
                                    <div style={{ height: '6px', background: 'var(--surface2)', borderRadius: '99px', overflow: 'hidden' }}>
                                        <div style={{ height: '100%', width: `${(total / maxPersonTotal) * 100}%`, background: 'linear-gradient(90deg, #6366f1, #8b5cf6)', borderRadius: '99px', transition: 'width 0.6s ease' }} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* By Category */}
                <div className="card">
                    <h2 style={{ margin: '0 0 1.25rem', fontSize: '1rem', fontWeight: 700 }}>Top Categories</h2>
                    {topCategories.length === 0 ? (
                        <p style={{ color: 'var(--muted)', fontSize: '0.875rem' }}>No expenses yet.</p>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            {topCategories.map(([cat, amount]) => {
                                const color = (CATEGORY_COLORS as Record<string, string>)[cat] || '#6b7280';
                                return (
                                    <div key={cat} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                        <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: color, flexShrink: 0 }} />
                                        <span style={{ flex: 1, fontSize: '0.875rem', color: 'var(--text)' }}>{cat}</span>
                                        <span style={{ fontSize: '0.875rem', fontWeight: 700, color }}>{formatCurrency(amount)}</span>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            {/* Recent Expenses */}
            <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                    <h2 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>Recent Expenses</h2>
                    <Link href="/expenses" style={{ fontSize: '0.8rem', color: 'var(--accent)', textDecoration: 'none', fontWeight: 600 }}>View all →</Link>
                </div>
                {recent.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--muted)' }}>
                        <DollarSign size={32} style={{ opacity: 0.3, marginBottom: '0.5rem' }} />
                        <p style={{ margin: 0 }}>No expenses yet. <Link href="/add" style={{ color: 'var(--accent)' }}>Add one!</Link></p>
                    </div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                                    {['Person', 'Description', 'Category', 'Date', 'Amount', 'Status'].map(h => (
                                        <th key={h} style={{ textAlign: 'left', padding: '0.5rem 0.75rem', color: 'var(--muted)', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {recent.map((e, i) => (
                                    <tr key={e.id} style={{ borderBottom: i < recent.length - 1 ? '1px solid var(--border)' : 'none', transition: 'background 0.15s' }}
                                        onMouseEnter={ev => (ev.currentTarget.style.background = 'var(--surface2)')}
                                        onMouseLeave={ev => (ev.currentTarget.style.background = 'transparent')}>
                                        <td style={{ padding: '0.75rem' }}>{e.profiles?.full_name || '-'}</td>
                                        <td style={{ padding: '0.75rem', maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{e.description}</td>
                                        <td style={{ padding: '0.75rem' }}>
                                            <span className="badge" style={{ background: `${(CATEGORY_COLORS as Record<string, string>)[e.category]}22`, color: (CATEGORY_COLORS as Record<string, string>)[e.category] || 'var(--muted)' }}>
                                                {e.category}
                                            </span>
                                        </td>
                                        <td style={{ padding: '0.75rem', color: 'var(--muted)' }}>{formatDate(e.date)}</td>
                                        <td style={{ padding: '0.75rem', fontWeight: 700, color: '#6366f1' }}>{formatCurrency(e.amount)}</td>
                                        <td style={{ padding: '0.75rem' }}>
                                            <StatusBadge status={e.status} />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

function StatusBadge({ status }: { status: string }) {
    const styles: Record<string, { bg: string; color: string; label: string }> = {
        pending: { bg: 'rgba(245,158,11,0.15)', color: '#f59e0b', label: 'Pending' },
        approved: { bg: 'rgba(16,185,129,0.15)', color: '#10b981', label: 'Approved' },
        flagged: { bg: 'rgba(239,68,68,0.15)', color: '#ef4444', label: 'Flagged' },
    };
    const s = styles[status] || styles.pending;
    return <span className="badge" style={{ background: s.bg, color: s.color }}>{s.label}</span>;
}
