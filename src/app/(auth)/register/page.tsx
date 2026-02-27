"use client";

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

export default function RegisterPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const router = useRouter();

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        // Basic Validation
        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            setLoading(false);
            return;
        }

        if (password.length < 6) {
            setError("Password must be at least 6 characters.");
            setLoading(false);
            return;
        }

        const { error: signUpError } = await supabase.auth.signUp({
            email,
            password,
            // Optional: Add email redirect to in production
            // options: { emailRedirectTo: `${location.origin}/dashboard` }
        });

        if (signUpError) {
            setError(signUpError.message);
            setLoading(false);
        } else {
            // Show success message and redirect
            setSuccess(true);
            setTimeout(() => {
                router.push('/login');
            }, 2000);
        }
    };

    if (success) {
        return (
            <div className="space-y-6 text-center">
                <div className="w-16 h-16 bg-brand-500/10 text-brand-500 rounded-full flex items-center justify-center mx-auto mb-4 border border-brand-500/20">
                    <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                </div>
                <h1 className="text-2xl font-bold text-white">Account Created!</h1>
                <p className="text-text-secondary">
                    Redirecting you to login...
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="text-center">
                <h1 className="text-2xl font-bold tracking-tight text-white mb-2">Create an Account</h1>
                <p className="text-sm text-text-secondary">Join GymOS to manage your facility</p>
            </div>

            <form onSubmit={handleRegister} className="space-y-4">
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
                        placeholder="you@example.com"
                        className="block w-full px-4 py-3 border border-border rounded-xl bg-background/50 text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-brand-500 transition-shadow text-sm"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-text-secondary mb-1" htmlFor="password">
                        Password
                    </label>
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

                <div>
                    <label className="block text-sm font-medium text-text-secondary mb-1" htmlFor="confirmPassword">
                        Confirm Password
                    </label>
                    <input
                        id="confirmPassword"
                        type="password"
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="block w-full px-4 py-3 border border-border rounded-xl bg-background/50 text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-brand-500 transition-shadow text-sm"
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex justify-center py-3 px-4 rounded-xl shadow-lg shadow-brand-500/20 text-sm font-semibold text-white bg-brand-500 hover:bg-brand-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500 transition-all hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed mt-2"
                >
                    {loading ? 'Creating account...' : 'Create Account'}
                </button>
            </form>

            <div className="text-center">
                <p className="text-sm text-text-secondary">
                    Already have an account?{' '}
                    <Link href="/login" className="font-semibold text-brand-400 hover:text-brand-300 transition-colors">
                        Sign in instead
                    </Link>
                </p>
            </div>
        </div>
    );
}
