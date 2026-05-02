'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { CATEGORIES, CATEGORY_COLORS, type Expense } from '@/lib/types';
import { formatCurrency, formatDate, exportToCsv } from '@/lib/utils';
import { Download, CheckCircle, Flag, Search, SlidersHorizontal, Loader2 } from 'lucide-react';

const STATUS_OPTIONS = ['all', 'pending', 'approved', 'flagged'] as const;

export default function AllExpensesPage() {
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState<string | null>(null);

    // Filters
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('all');
    const [status, setStatus] = useState<string>('all');
    const [sortBy, setSortBy] = useState<'date' | 'amount'>('date');

    const fetchExpenses = useCallback(async (showLoading = true) => {
        if (showLoading) setLoading(true);
        const supabase = createClient();

        let query = supabase.from('expenses').select('*, profiles(full_name)').order(sortBy, { ascending: false });
        if (status !== 'all') query = query.eq('status', status);
        if (category !== 'all') query = query.eq('category', category);

        const { data } = await query;
        setExpenses(data ?? []);
        if (showLoading) setLoading(false);
    }, [status, category, sortBy]);

    useEffect(() => {
        let active = true;

        async function loadExpenses() {
            setLoading(true);
            const supabase = createClient();

            let query = supabase.from('expenses').select('*, profiles(full_name)').order(sortBy, { ascending: false });
            if (status !== 'all') query = query.eq('status', status);
            if (category !== 'all') query = query.eq('category', category);

            const { data } = await query;
            if (!active) return;
            setExpenses(data ?? []);
            setLoading(false);
        }

        loadExpenses();

        return () => {
            active = false;
        };
    }, [status, category, sortBy]);

    async function updateStatus(id: string, newStatus: 'approved' | 'flagged' | 'pending') {
        setActionLoading(id);
        const supabase = createClient();
        const { error } = await supabase.from('expenses').update({ status: newStatus }).eq('id', id);
        if (error) {
            setActionLoading(null);
            return;
        }
        setExpenses(prev => prev.map(e => e.id === id ? { ...e, status: newStatus } : e));
        setActionLoading(null);
        await fetchExpenses(false);
    }

    // Client-side search filter
    const filtered = expenses.filter(e => {
        const q = search.toLowerCase();
        return (
            !q ||
            e.description?.toLowerCase().includes(q) ||
            e.profiles?.full_name?.toLowerCase().includes(q) ||
            e.category?.toLowerCase().includes(q)
        );
    });

    const total = filtered.reduce((s, e) => s + Number(e.amount), 0);

    function handleExport() {
        const rows = filtered.map(e => ({
            Date: e.date,
            Person: e.profiles?.full_name || '',
            Description: e.description,
            Category: e.category,
            Amount: e.amount,
            Status: e.status,
        }));
        exportToCsv(rows, `expenses-${new Date().toISOString().slice(0, 10)}.csv`);
    }

    return (
        <div className="fade-in">
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h1 style={{ margin: 0, fontSize: '1.6rem', fontWeight: 800, letterSpacing: '-0.02em' }}>All Expenses</h1>
                    <p style={{ margin: '0.25rem 0 0', color: 'var(--muted)', fontSize: '0.875rem' }}>
                        Full transparency - every expense your team has logged
                    </p>
                </div>
                <button
                    onClick={handleExport}
                    className="btn-ghost"
                    style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}
                >
                    <Download size={15} /> Export CSV
                </button>
            </div>

            {/* Filters */}
            <div className="card" style={{ marginBottom: '1.25rem', padding: '1rem' }}>
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    <SlidersHorizontal size={16} color="var(--muted)" />

                    {/* Search */}
                    <div style={{ position: 'relative', flex: '1', minWidth: '180px' }}>
                        <Search size={14} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
                        <input
                            className="input"
                            placeholder="Search expenses..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            style={{ paddingLeft: '2.25rem' }}
                        />
                    </div>

                    {/* Category */}
                    <select className="input" value={category} onChange={e => setCategory(e.target.value)} style={{ minWidth: '150px' }}>
                        <option value="all">All Categories</option>
                        {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>

                    {/* Status */}
                    <div style={{ display: 'flex', gap: '0.375rem' }}>
                        {STATUS_OPTIONS.map(s => (
                            <button
                                key={s}
                                onClick={() => setStatus(s)}
                                style={{
                                    padding: '0.35rem 0.75rem',
                                    borderRadius: '6px',
                                    border: '1px solid',
                                    fontSize: '0.8rem',
                                    fontWeight: 500,
                                    cursor: 'pointer',
                                    transition: 'all 0.15s',
                                    borderColor: status === s ? 'var(--accent)' : 'var(--border)',
                                    background: status === s ? 'rgba(99,102,241,0.15)' : 'transparent',
                                    color: status === s ? 'var(--accent)' : 'var(--muted)',
                                }}
                            >
                                {s.charAt(0).toUpperCase() + s.slice(1)}
                            </button>
                        ))}
                    </div>

                    {/* Sort */}
                    <select className="input" value={sortBy} onChange={e => setSortBy(e.target.value as 'date' | 'amount')} style={{ minWidth: '130px' }}>
                        <option value="date">Sort: Latest</option>
                        <option value="amount">Sort: Amount</option>
                    </select>
                </div>
            </div>

            {/* Summary Row */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', fontSize: '0.85rem', color: 'var(--muted)' }}>
                <span>{filtered.length} expense{filtered.length !== 1 ? 's' : ''}</span>
                <span style={{ fontWeight: 700, color: 'var(--accent)', fontSize: '1rem' }}>Total: {formatCurrency(total)}</span>
            </div>

            {/* Table */}
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                {loading ? (
                    <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--muted)' }}>
                        <Loader2 size={24} style={{ animation: 'spin 1s linear infinite', margin: '0 auto 0.5rem' }} />
                        <p style={{ margin: 0 }}>Loading expenses...</p>
                        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
                    </div>
                ) : filtered.length === 0 ? (
                    <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--muted)' }}>
                        <p style={{ margin: 0 }}>No expenses match your filters.</p>
                    </div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid var(--border)', background: 'var(--surface2)' }}>
                                    {['Date', 'Person', 'Description', 'Category', 'Amount', 'Status', 'Actions'].map(h => (
                                        <th key={h} style={{ textAlign: 'left', padding: '0.75rem 1rem', color: 'var(--muted)', fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', whiteSpace: 'nowrap' }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((e, i) => (
                                    <tr
                                        key={e.id}
                                        style={{ borderBottom: i < filtered.length - 1 ? '1px solid var(--border)' : 'none', transition: 'background 0.1s' }}
                                        onMouseEnter={ev => (ev.currentTarget.style.background = 'rgba(255,255,255,0.02)')}
                                        onMouseLeave={ev => (ev.currentTarget.style.background = 'transparent')}
                                    >
                                        <td style={{ padding: '0.85rem 1rem', color: 'var(--muted)', whiteSpace: 'nowrap' }}>{formatDate(e.date)}</td>
                                        <td style={{ padding: '0.85rem 1rem', fontWeight: 600, whiteSpace: 'nowrap' }}>{e.profiles?.full_name || '-'}</td>
                                        <td style={{ padding: '0.85rem 1rem', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{e.description}</td>
                                        <td style={{ padding: '0.85rem 1rem' }}>
                                            <span className="badge" style={{ background: `${(CATEGORY_COLORS as Record<string, string>)[e.category]}22`, color: (CATEGORY_COLORS as Record<string, string>)[e.category] || 'var(--muted)' }}>
                                                {e.category}
                                            </span>
                                        </td>
                                        <td style={{ padding: '0.85rem 1rem', fontWeight: 700, color: '#818cf8', whiteSpace: 'nowrap' }}>{formatCurrency(e.amount)}</td>
                                        <td style={{ padding: '0.85rem 1rem' }}>
                                            <StatusBadge status={e.status} />
                                        </td>
                                        <td style={{ padding: '0.85rem 1rem' }}>
                                            <div style={{ display: 'flex', gap: '0.375rem' }}>
                                                {e.status !== 'approved' && (
                                                    <button
                                                        title="Approve"
                                                        onClick={() => updateStatus(e.id, 'approved')}
                                                        disabled={actionLoading === e.id}
                                                        style={{
                                                            width: '30px', height: '30px', borderRadius: '7px', border: '1px solid rgba(16,185,129,0.3)',
                                                            background: 'rgba(16,185,129,0.1)', color: '#10b981', cursor: 'pointer',
                                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                            transition: 'all 0.15s', fontSize: '0.8rem',
                                                        }}
                                                    >
                                                        {actionLoading === e.id ? '...' : <CheckCircle size={14} />}
                                                    </button>
                                                )}
                                                {e.status !== 'flagged' && (
                                                    <button
                                                        title="Flag"
                                                        onClick={() => updateStatus(e.id, 'flagged')}
                                                        disabled={actionLoading === e.id}
                                                        style={{
                                                            width: '30px', height: '30px', borderRadius: '7px', border: '1px solid rgba(239,68,68,0.3)',
                                                            background: 'rgba(239,68,68,0.1)', color: '#ef4444', cursor: 'pointer',
                                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                            transition: 'all 0.15s',
                                                        }}
                                                    >
                                                        {actionLoading === e.id ? '...' : <Flag size={14} />}
                                                    </button>
                                                )}
                                                {e.status !== 'pending' && (
                                                    <button
                                                        title="Reset to Pending"
                                                        onClick={() => updateStatus(e.id, 'pending')}
                                                        disabled={actionLoading === e.id}
                                                        style={{
                                                            padding: '0 0.5rem', height: '30px', borderRadius: '7px', border: '1px solid var(--border)',
                                                            background: 'transparent', color: 'var(--muted)', cursor: 'pointer',
                                                            fontSize: '0.7rem', transition: 'all 0.15s',
                                                        }}
                                                    >
                                                        Reset
                                                    </button>
                                                )}
                                            </div>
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
    const s: Record<string, { bg: string; color: string; label: string }> = {
        pending: { bg: 'rgba(245,158,11,0.15)', color: '#f59e0b', label: 'Pending' },
        approved: { bg: 'rgba(16,185,129,0.15)', color: '#10b981', label: 'Approved' },
        flagged: { bg: 'rgba(239,68,68,0.15)', color: '#ef4444', label: 'Flagged' },
    };
    const st = s[status] || s.pending;
    return <span className="badge" style={{ background: st.bg, color: st.color }}>{st.label}</span>;
}
