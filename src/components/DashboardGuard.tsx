"use client";

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { supabase } from '@/lib/supabase';

export function DashboardGuard({ children }: { children: React.ReactNode }) {
    const [loading, setLoading] = useState(true);
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        // Only run auth checks when we are actually mounting the Guard
        let isActive = true;

        const checkSession = async () => {
            const { data: { session }, error } = await supabase.auth.getSession();

            if (!isActive) return;

            if (error || !session) {
                console.error("Auth Guard - No active session found, redirecting.");
                router.push('/login');
            } else {
                setLoading(false);
            }
        };

        checkSession();

        // Listen for auth state changes (like logout from another tab or token expiry)
        const { data: authListener } = supabase.auth.onAuthStateChange(
            (event, session) => {
                if (!isActive) return;

                if (event === 'SIGNED_OUT' || !session) {
                    router.push('/login');
                } else if (event === 'SIGNED_IN' && session) {
                    setLoading(false);
                }
            }
        );

        return () => {
            isActive = false;
            authListener.subscription.unsubscribe();
        };
    }, [router, pathname]);

    // Prevent flashing of the protected dashboard content
    if (loading) {
        return (
            <div className="h-screen w-screen flex items-center justify-center bg-background">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-10 h-10 border-4 border-brand-500/30 border-t-brand-500 rounded-full animate-spin" />
                    <p className="text-text-muted font-medium animate-pulse">Verifying session...</p>
                </div>
            </div>
        );
    }

    return <>{children}</>;
}
