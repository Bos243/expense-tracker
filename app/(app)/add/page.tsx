'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { CATEGORIES } from '@/lib/types';
import { PlusCircle, Receipt } from 'lucide-react';

export default function AddExpensePage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError('');
        setLoading(true);
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) { setError('Not authenticated.'); setLoading(false); return; }

        const form = e.currentTarget;
        const fd = new FormData(form);

        const { error: dbError } = await supabase.from('expenses').insert({
            user_id: user.id,
            amount: parseFloat(fd.get('amount') as string),
            category: fd.get('category') as string,
            description: fd.get('description') as string,
            date: fd.get('date') as string,
            status: 'pending',
        });

        setLoading(false);
        if (dbError) { setError(dbError.message); return; }
        setSuccess(true);
        form.reset();
        setTimeout(() => { setSuccess(false); router.refresh(); }, 2000);
    }

    return (
        <div className="fade-in" style={{ maxWidth: '600px' }}>
            {/* Header */}
            <div style={{ marginBottom: '2rem' }}>
                <h1 style={{ margin: 0, fontSize: '1.6rem', fontWeight: 800, letterSpacing: '-0.02em' }}>Add Expense</h1>
                <p style={{ margin: '0.25rem 0 0', color: 'var(--muted)', fontSize: '0.875rem' }}>
                    Record a new expense for the team to review
                </p>
            </div>

            <div className="card" style={{ padding: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.75rem' }}>
                    <div style={{
                        width: '40px', height: '40px', borderRadius: '10px',
                        background: 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(139,92,246,0.2))',
                        border: '1px solid rgba(99,102,241,0.3)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                        <Receipt size={20} color="#6366f1" />
                    </div>
                    <div>
                        <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>New Expense</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>Visible to all 4 team members</div>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

                        {/* Amount */}
                        <div>
                            <label className="label">Amount (USD)</label>
                            <div style={{ position: 'relative' }}>
                                <span style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)', fontWeight: 600 }}>$</span>
                                <input className="input" name="amount" type="number" step="0.01" min="0.01" placeholder="0.00" required style={{ paddingLeft: '1.75rem' }} />
                            </div>
                        </div>

                        {/* Category */}
                        <div>
                            <label className="label">Category</label>
                            <select className="input" name="category" required>
                                <option value="">Select a category...</option>
                                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>

                        {/* Description */}
                        <div>
                            <label className="label">Description</label>
                            <input className="input" name="description" type="text" placeholder="What was this expense for?" required maxLength={200} />
                        </div>

                        {/* Date */}
                        <div>
                            <label className="label">Date</label>
                            <input
                                className="input"
                                name="date"
                                type="date"
                                required
                                defaultValue={new Date().toISOString().split('T')[0]}
                            />
                        </div>

                        {/* Error / Success */}
                        {error && (
                            <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '8px', padding: '0.6rem 0.9rem', color: '#fca5a5', fontSize: '0.85rem' }}>
                                {error}
                            </div>
                        )}
                        {success && (
                            <div style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: '8px', padding: '0.6rem 0.9rem', color: '#6ee7b7', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                Expense added successfully.
                            </div>
                        )}

                        {/* Submit */}
                        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                            <button className="btn-primary" type="submit" disabled={loading} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                                {loading ? (
                                    <div style={{ width: '18px', height: '18px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
                                ) : (
                                    <><PlusCircle size={16} /> Add Expense</>
                                )}
                            </button>
                            <button type="button" className="btn-ghost" onClick={() => router.push('/')}>Cancel</button>
                        </div>
                    </div>
                    <style>{`@keyframes spin { to { transform: rotate(360deg); } } select.input option { background: var(--surface2); }`}</style>
                </form>
            </div>

            {/* Hint */}
            <div style={{ marginTop: '1rem', padding: '0.9rem 1rem', background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: '10px', fontSize: '0.8rem', color: 'var(--muted)' }}>
                Expenses start as <strong style={{ color: '#f59e0b' }}>Pending</strong>. Your teammates can approve or flag them on the All Expenses page for full transparency.
            </div>
        </div>
    );
}
