'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { CATEGORY_COLORS, type Expense } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';
import {
    BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, Legend,
} from 'recharts';
import { Loader2 } from 'lucide-react';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const tooltipCurrency = (value: unknown) => formatCurrency(Number(value ?? 0));

export default function SummaryPage() {
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());

    useEffect(() => {
        const fetch = async () => {
            setLoading(true);
            const supabase = createClient();
            const { data } = await supabase
                .from('expenses')
                .select('*, profiles(full_name)')
                .order('date', { ascending: false });
            setExpenses(data ?? []);
            setLoading(false);
        };
        fetch();
    }, []);

    const monthStr = `${selectedYear}-${String(selectedMonth + 1).padStart(2, '0')}`;
    const monthExpenses = expenses.filter(e => e.date?.startsWith(monthStr));

    // By person for this month
    const byPerson: Record<string, { name: string; amount: number }> = {};
    monthExpenses.forEach(e => {
        const name = e.profiles?.full_name || 'Unknown';
        if (!byPerson[name]) byPerson[name] = { name, amount: 0 };
        byPerson[name].amount += Number(e.amount);
    });
    const personData = Object.values(byPerson).sort((a, b) => b.amount - a.amount);

    // By category for pie
    const byCat: Record<string, number> = {};
    monthExpenses.forEach(e => { byCat[e.category] = (byCat[e.category] || 0) + Number(e.amount); });
    const pieData = Object.entries(byCat).map(([name, value]) => ({ name, value }));

    // Monthly trend (last 6 months)
    const trendData = Array.from({ length: 6 }, (_, i) => {
        const d = new Date(selectedYear, selectedMonth - (5 - i), 1);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        const total = expenses.filter(e => e.date?.startsWith(key)).reduce((s, e) => s + Number(e.amount), 0);
        return { month: MONTHS[d.getMonth()], total };
    });

    const totalMonth = monthExpenses.reduce((s, e) => s + Number(e.amount), 0);

    const years = Array.from(new Set(expenses.map(e => parseInt(e.date?.slice(0, 4))))).sort((a, b) => b - a);
    if (!years.includes(selectedYear)) years.unshift(selectedYear);

    return (
        <div className="fade-in">
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h1 style={{ margin: 0, fontSize: '1.6rem', fontWeight: 800, letterSpacing: '-0.02em' }}>Monthly Summary</h1>
                    <p style={{ margin: '0.25rem 0 0', color: 'var(--muted)', fontSize: '0.875rem' }}>Visual breakdown of team spending</p>
                </div>

                {/* Date picker */}
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <select className="input" value={selectedMonth} onChange={e => setSelectedMonth(Number(e.target.value))} style={{ minWidth: '110px' }}>
                        {MONTHS.map((m, i) => <option key={m} value={i}>{m}</option>)}
                    </select>
                    <select className="input" value={selectedYear} onChange={e => setSelectedYear(Number(e.target.value))} style={{ minWidth: '90px' }}>
                        {years.map(y => <option key={y} value={y}>{y}</option>)}
                    </select>
                </div>
            </div>

            {loading ? (
                <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--muted)' }}>
                    <Loader2 size={28} style={{ animation: 'spin 1s linear infinite', margin: '0 auto 0.5rem' }} />
                    <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
                </div>
            ) : (
                <>
                    {/* Total */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem', marginBottom: '1.75rem' }}>
                        <div className="card" style={{ textAlign: 'center' }}>
                            <div style={{ color: 'var(--muted)', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.5rem' }}>
                                {MONTHS[selectedMonth]} {selectedYear} Total
                            </div>
                            <div style={{ fontSize: '2rem', fontWeight: 800, color: '#6366f1' }}>{formatCurrency(totalMonth)}</div>
                        </div>
                        <div className="card" style={{ textAlign: 'center' }}>
                            <div style={{ color: 'var(--muted)', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.5rem' }}>Expenses Filed</div>
                            <div style={{ fontSize: '2rem', fontWeight: 800, color: '#10b981' }}>{monthExpenses.length}</div>
                        </div>
                        <div className="card" style={{ textAlign: 'center' }}>
                            <div style={{ color: 'var(--muted)', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.5rem' }}>Team Members</div>
                            <div style={{ fontSize: '2rem', fontWeight: 800, color: '#f59e0b' }}>{personData.length}</div>
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.75rem' }}>
                        {/* Per-person bar chart */}
                        <div className="card">
                            <h2 style={{ margin: '0 0 1.25rem', fontSize: '1rem', fontWeight: 700 }}>Spending by Person</h2>
                            {personData.length === 0 ? (
                                <p style={{ color: 'var(--muted)', fontSize: '0.875rem', margin: 0 }}>No data for this month.</p>
                            ) : (
                                <ResponsiveContainer width="100%" height={200}>
                                    <BarChart data={personData} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
                                        <XAxis dataKey="name" tick={{ fill: 'var(--muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
                                        <YAxis tick={{ fill: 'var(--muted)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `$${v}`} />
                                        <Tooltip
                                            contentStyle={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '0.85rem' }}
                                            formatter={(value) => [tooltipCurrency(value), 'Amount']}
                                            cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                                        />
                                        <Bar dataKey="amount" fill="#6366f1" radius={[6, 6, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            )}
                        </div>

                        {/* Category pie chart */}
                        <div className="card">
                            <h2 style={{ margin: '0 0 1.25rem', fontSize: '1rem', fontWeight: 700 }}>By Category</h2>
                            {pieData.length === 0 ? (
                                <p style={{ color: 'var(--muted)', fontSize: '0.875rem', margin: 0 }}>No data for this month.</p>
                            ) : (
                                <ResponsiveContainer width="100%" height={200}>
                                    <PieChart>
                                        <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} paddingAngle={2}>
                                            {pieData.map((entry, i) => (
                                                <Cell key={i} fill={(CATEGORY_COLORS as Record<string, string>)[entry.name] || '#6b7280'} />
                                            ))}
                                        </Pie>
                                        <Tooltip
                                            contentStyle={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '0.85rem' }}
                                            formatter={(value) => [tooltipCurrency(value)]}
                                        />
                                        <Legend wrapperStyle={{ fontSize: '0.75rem', color: 'var(--muted)' }} />
                                    </PieChart>
                                </ResponsiveContainer>
                            )}
                        </div>
                    </div>

                    {/* 6-month trend */}
                    <div className="card">
                        <h2 style={{ margin: '0 0 1.25rem', fontSize: '1rem', fontWeight: 700 }}>6-Month Trend</h2>
                        <ResponsiveContainer width="100%" height={180}>
                            <BarChart data={trendData} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
                                <XAxis dataKey="month" tick={{ fill: 'var(--muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
                                <YAxis tick={{ fill: 'var(--muted)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `$${v}`} />
                                <Tooltip
                                    contentStyle={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '0.85rem' }}
                                    formatter={(value) => [tooltipCurrency(value), 'Total']}
                                    cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                                />
                                <Bar dataKey="total" fill="#818cf8" radius={[6, 6, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </>
            )}
        </div>
    );
}
