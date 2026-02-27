import { Dumbbell } from 'lucide-react';
import Link from 'next/link';

export default function AuthLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen bg-background flex flex-col justify-center items-center p-4">
            <div className="absolute inset-0 z-0">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-500/20 rounded-full blur-3xl opacity-50" />
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-brand-400/10 rounded-full blur-3xl opacity-50" />
            </div>

            <Link href="/" className="flex items-center gap-2 mb-8 relative z-10 group">
                <div className="bg-brand-500 p-2 rounded-xl text-white shadow-lg shadow-brand-500/20 group-hover:scale-105 transition-transform">
                    <Dumbbell size={28} />
                </div>
                <span className="text-3xl font-bold tracking-tight text-text-primary">GymOS</span>
            </Link>

            <div className="w-full max-w-md relative z-10">
                <div className="glass-panel p-8 sm:p-10 rounded-3xl shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-brand-400 via-brand-500 to-brand-600" />
                    {children}
                </div>
            </div>
        </div>
    );
}
