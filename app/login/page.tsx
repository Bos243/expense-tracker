'use client';

import { useState } from 'react';
import { login, signup } from '@/app/auth/actions';
import { DollarSign, LogIn, UserPlus, Eye, EyeOff } from 'lucide-react';

export default function LoginPage() {
    const [mode, setMode] = useState<'login' | 'signup'>('login');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);
        const formData = new FormData(e.currentTarget);
        const result = mode === 'login' ? await login(formData) : await signup(formData);
        setLoading(false);
        const res = result as { error?: string, success?: string } | undefined;
        if (res?.error) setError(res.error);
        if (res?.success) setSuccess(res.success);
    }

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'radial-gradient(ellipse at 60% 0%, rgba(99,102,241,0.18) 0%, transparent 60%), radial-gradient(ellipse at 0% 100%, rgba(16,185,129,0.1) 0%, transparent 60%), var(--bg)',
            padding: '1.5rem',
        }}>
            <div style={{ width: '100%', maxWidth: '420px' }} className="fade-in">
                {/* Logo */}
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <div style={{
                        width: '56px', height: '56px',
                        background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                        borderRadius: '16px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginBottom: '1rem',
                        boxShadow: '0 0 32px rgba(99,102,241,0.35)',
                    }}>
                        <DollarSign size={28} color="#fff" />
                    </div>
                    <h1 style={{ fontSize: '1.6rem', fontWeight: 800, margin: 0, letterSpacing: '-0.02em' }}>
                        Expense Tracker <span style={{ color: 'var(--accent)' }}>101</span>
                    </h1>
                    <p style={{ color: 'var(--muted)', fontSize: '0.875rem', margin: '0.35rem 0 0' }}>
                        Transparent spending for your whole team
                    </p>
                </div>

                {/* Card */}
                <div className="card" style={{ padding: '2rem' }}>
                    {/* Tab toggle */}
                    <div style={{
                        display: 'flex',
                        background: 'var(--surface2)',
                        borderRadius: '10px',
                        padding: '4px',
                        marginBottom: '1.75rem',
                    }}>
                        {(['login', 'signup'] as const).map(m => (
                            <button
                                key={m}
                                onClick={() => { setMode(m); setError(''); setSuccess(''); }}
                                style={{
                                    flex: 1,
                                    padding: '0.5rem',
                                    borderRadius: '8px',
                                    border: 'none',
                                    cursor: 'pointer',
                                    fontWeight: 600,
                                    fontSize: '0.875rem',
                                    transition: 'all 0.2s',
                                    background: mode === m ? 'var(--accent)' : 'transparent',
                                    color: mode === m ? '#fff' : 'var(--muted)',
                                }}
                            >
                                {m === 'login' ? 'Sign In' : 'Sign Up'}
                            </button>
                        ))}
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {mode === 'signup' && (
                                <div>
                                    <label className="label">Full Name</label>
                                    <input className="input" name="full_name" type="text" placeholder="Jane Smith" required />
                                </div>
                            )}
                            <div>
                                <label className="label">Email</label>
                                <input className="input" name="email" type="email" placeholder="you@company.com" required />
                            </div>
                            <div>
                                <label className="label">Password</label>
                                <div style={{ position: 'relative' }}>
                                    <input
                                        className="input"
                                        name="password"
                                        type={showPassword ? 'text' : 'password'}
                                        placeholder="Password"
                                        required
                                        minLength={6}
                                        style={{ paddingRight: '2.5rem' }}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(v => !v)}
                                        style={{
                                            position: 'absolute', right: '0.75rem', top: '50%',
                                            transform: 'translateY(-50%)',
                                            background: 'none', border: 'none', cursor: 'pointer',
                                            color: 'var(--muted)', display: 'flex', alignItems: 'center',
                                        }}
                                    >
                                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                            </div>

                            {error && (
                                <div style={{
                                    background: 'rgba(239,68,68,0.1)',
                                    border: '1px solid rgba(239,68,68,0.3)',
                                    borderRadius: '8px',
                                    padding: '0.6rem 0.9rem',
                                    color: '#fca5a5',
                                    fontSize: '0.85rem',
                                }}>
                                    {error}
                                </div>
                            )}
                            {success && (
                                <div style={{
                                    background: 'rgba(16,185,129,0.1)',
                                    border: '1px solid rgba(16,185,129,0.3)',
                                    borderRadius: '8px',
                                    padding: '0.6rem 0.9rem',
                                    color: '#6ee7b7',
                                    fontSize: '0.85rem',
                                }}>
                                    {success}
                                </div>
                            )}

                            <button className="btn-primary" type="submit" disabled={loading} style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                                {loading ? (
                                    <div style={{ width: '18px', height: '18px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
                                ) : mode === 'login' ? (
                                    <><LogIn size={16} /> Sign In</>
                                ) : (
                                    <><UserPlus size={16} /> Create Account</>
                                )}
                            </button>

                            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
                        </div>
                    </form>
                </div>

                <p style={{ textAlign: 'center', color: 'var(--muted)', fontSize: '0.8rem', marginTop: '1.5rem' }}>
                    All 4 team members use the same workspace - full transparency.
                </p>
            </div>
        </div>
    );
}
