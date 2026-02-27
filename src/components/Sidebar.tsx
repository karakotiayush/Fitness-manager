"use client";

import { Home, Users, CreditCard, LayoutDashboard, Settings } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function Sidebar() {
    const pathname = usePathname();

    const navItems = [
        { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
        { name: 'Members', href: '/dashboard/members', icon: Users },
        { name: 'Plans', href: '/dashboard/plans', icon: CreditCard },
    ];

    return (
        <div className="flex h-screen w-64 flex-col bg-surface border-r border-border sticky top-0">
            <div className="flex items-center gap-2 p-6 border-b border-border">
                <div className="bg-brand-500 rounded-lg p-2 text-white">
                    <Home size={24} />
                </div>
                <span className="text-xl font-bold tracking-tight text-text-primary">GymOS</span>
            </div>

            <nav className="flex-1 py-6 px-4 space-y-2 overflow-y-auto">
                {navItems.map((item) => {
                    const isActive = pathname === item.href;
                    const Icon = item.icon;

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group relative overflow-hidden
                ${isActive
                                    ? 'bg-brand-500/10 text-brand-400'
                                    : 'text-text-secondary hover:bg-surface-hover hover:text-text-primary'
                                }
              `}
                        >
                            {isActive && (
                                <div className="absolute left-0 top-0 bottom-0 w-1 bg-brand-500 rounded-r-full pointer-events-none" />
                            )}
                            <Icon
                                size={20}
                                className={`transition-transform duration-200 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`}
                            />
                            <span className="font-medium">{item.name}</span>
                        </Link>
                    );
                })}
            </nav>

            <div className="p-4 border-t border-border relative z-20">
                <button className="flex w-full items-center gap-3 px-4 py-3 rounded-xl text-text-secondary hover:bg-surface-hover hover:text-text-primary transition-colors cursor-pointer relative z-20 group">
                    <Settings size={20} className="group-hover:scale-110 transition-transform" />
                    <span className="font-medium group-hover:text-text-primary">Settings</span>
                </button>
            </div>
        </div>
    );
}
