"use client";

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        const { error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (error) {
            setError(error.message);
            setLoading(false);
        } else {
            router.push('/dashboard');
        }
    };

    return (
        <div className="space-y-6">
            <div className="text-center">
                <h1 className="text-2xl font-bold tracking-tight text-white mb-2">Welcome Back!</h1>
                <p className="text-sm text-text-secondary">Sign in to your GymOS account</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
                {error && (
                    <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm rounded-xl">
                        {error}
                    </div>
                )}

                <div>
                    <label className="block text-sm font-medium text-text-secondary mb-1" htmlFor="email">
                        Email address
                    </label>
                    <input
                        id="email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="admin@gymos.app"
                        className="block w-full px-4 py-3 border border-border rounded-xl bg-background/50 text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-brand-500 transition-shadow text-sm"
                    />
                </div>

                <div>
                    <div className="flex items-center justify-between mb-1">
                        <label className="block text-sm font-medium text-text-secondary" htmlFor="password">
                            Password
                        </label>
                        <Link href="#" className="text-xs text-brand-400 hover:text-brand-300 transition-colors">
                            Forgot password?
                        </Link>
                    </div>
                    <input
                        id="password"
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="block w-full px-4 py-3 border border-border rounded-xl bg-background/50 text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-brand-500 transition-shadow text-sm"
                    />
                </div>

                <div className="flex items-center">
                    <input
                        id="remember-me"
                        type="checkbox"
                        className="w-4 h-4 rounded border-border text-brand-500 focus:ring-brand-500 bg-background/50"
                    />
                    <label className="ml-2 block text-sm text-text-secondary" htmlFor="remember-me">
                        Remember me for 30 days
                    </label>
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex justify-center py-3 px-4 rounded-xl shadow-lg shadow-brand-500/20 text-sm font-semibold text-white bg-brand-500 hover:bg-brand-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500 transition-all hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {loading ? 'Verifying credentials...' : 'Sign In'}
                </button>
            </form>

            <div className="text-center">
                <p className="text-sm text-text-secondary">
                    Don't have an account?{' '}
                    <Link href="/register" className="font-semibold text-brand-400 hover:text-brand-300 transition-colors">
                        Create an account
                    </Link>
                </p>
            </div>
        </div>
    );
}
