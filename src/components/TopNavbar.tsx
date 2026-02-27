"use client";

import { Search, Bell, Menu, LogOut, Settings, User, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function TopNavbar() {
    const router = useRouter();
    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);

    const handleLogout = async () => {
        await supabase.auth.signOut();
        router.push('/login');
    };

    return (
        <header className="h-20 bg-surface/80 backdrop-blur-md border-b border-border sticky top-0 z-40 flex items-center justify-between px-4 md:px-8">
            <div className="flex items-center gap-4 flex-1">
                <button className="md:hidden text-text-secondary hover:text-text-primary transition-colors p-2 -ml-2">
                    <Menu size={24} />
                </button>

                <div className="relative max-w-md w-full hidden md:block">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Search size={18} className="text-text-muted" />
                    </div>
                    <input
                        type="text"
                        className="block w-full pl-10 pr-3 py-2 border border-border rounded-xl leading-5 bg-background text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 sm:text-sm transition-all"
                        placeholder="Search members, plans, or invoices..."
                    />
                </div>
            </div>

            <div className="flex items-center gap-4 sm:gap-6">
                {/* Notifications */}
                <div className="relative">
                    <button
                        onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                        onBlur={() => setTimeout(() => setIsNotificationsOpen(false), 200)}
                        className="relative text-text-secondary hover:text-text-primary transition-colors cursor-pointer p-2 rounded-lg hover:bg-surface"
                    >
                        <Bell size={20} className="pointer-events-none" />
                        <div className="absolute top-1.5 right-1.5 w-2 h-2 bg-brand-500 rounded-full border border-surface animate-pulse pointer-events-none" />
                    </button>

                    {isNotificationsOpen && (
                        <div className="absolute right-0 mt-2 w-80 bg-surface border border-border rounded-xl shadow-2xl py-2 z-50 animate-in fade-in slide-in-from-top-2 origin-top-right duration-200">
                            <div className="px-4 py-2 border-b border-border flex justify-between items-center">
                                <span className="font-semibold text-text-primary">Notifications</span>
                                <button className="text-text-muted hover:text-text-primary">
                                    <X size={16} />
                                </button>
                            </div>
                            <div className="max-h-[300px] overflow-y-auto">
                                <div className="px-4 py-3 hover:bg-surface-hover cursor-pointer transition-colors border-b border-border/50">
                                    <p className="text-sm font-medium text-text-primary">System Update</p>
                                    <p className="text-xs text-text-secondary mt-1">Dashboard metrics were updated.</p>
                                    <p className="text-[10px] text-text-muted mt-2">Just now</p>
                                </div>
                                <div className="px-4 py-3 hover:bg-surface-hover cursor-pointer transition-colors">
                                    <p className="text-sm font-medium text-text-primary">New Member</p>
                                    <p className="text-xs text-text-secondary mt-1">SaaS User joined Platinum Plan.</p>
                                    <p className="text-[10px] text-text-muted mt-2">2 hours ago</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <div className="w-px h-6 bg-border mx-1 hidden sm:block"></div>

                {/* Profile */}
                <div className="relative">
                    <button
                        onClick={() => setIsProfileOpen(!isProfileOpen)}
                        onBlur={() => setTimeout(() => setIsProfileOpen(false), 200)}
                        className="flex items-center gap-3 group cursor-pointer p-1 pr-2 rounded-full hover:bg-surface transition-colors"
                    >
                        <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-brand-400 to-brand-600 flex items-center justify-center text-white font-bold shadow-sm pointer-events-none">
                            AK
                        </div>
                        <div className="hidden sm:block text-left pointer-events-none">
                            <p className="text-sm font-medium text-text-primary group-hover:text-brand-300 transition-colors leading-tight">Admin User</p>
                            <p className="text-xs text-text-muted leading-tight">Manager</p>
                        </div>
                    </button>

                    {isProfileOpen && (
                        <div className="absolute right-0 mt-2 w-48 bg-surface border border-border rounded-xl shadow-2xl py-1 z-50 animate-in fade-in slide-in-from-top-2 origin-top-right duration-200 divide-y divide-border/50">
                            <div className="py-1">
                                <button className="w-full text-left px-4 py-2.5 text-sm text-text-secondary hover:text-text-primary hover:bg-surface-hover transition-colors flex items-center gap-2">
                                    <User size={16} /> View Profile
                                </button>
                                <button className="w-full text-left px-4 py-2.5 text-sm text-text-secondary hover:text-text-primary hover:bg-surface-hover transition-colors flex items-center gap-2">
                                    <Settings size={16} /> Preferences
                                </button>
                            </div>
                            <div className="py-1">
                                <button
                                    onClick={handleLogout}
                                    className="w-full text-left px-4 py-2.5 text-sm text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors flex items-center gap-2 font-medium"
                                >
                                    <LogOut size={16} /> Sign Out
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}
