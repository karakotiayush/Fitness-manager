"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { StatCard } from '@/components/StatCard';
import { Users, UserCheck, UserX, DollarSign, Activity, Loader2, AlertCircle, TrendingUp, TrendingDown } from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface DashboardStats {
    totalMembers: number;
    activeMembers: number;
    expiredMembers: number;
    expiringIn7Days: number;
    totalRevenue: number;
    revenueThisMonth: number;
    revenueLastMonth: number;
}

export default function DashboardPage() {
    const router = useRouter();
    const [stats, setStats] = useState<DashboardStats>({
        totalMembers: 0,
        activeMembers: 0,
        expiredMembers: 0,
        expiringIn7Days: 0,
        totalRevenue: 0,
        revenueThisMonth: 0,
        revenueLastMonth: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchDashboardStats() {
            // 1. Fetch Members
            const { data: members, error: membersError } = await supabase
                .from('members')
                .select('*');

            if (membersError) {
                console.error("Error fetching members:", membersError);
                setLoading(false);
                return;
            }

            // 2. Fetch Payments for Revenue
            const { data: payments, error: paymentsError } = await supabase
                .from('payments')
                .select('amount, payment_date');

            if (paymentsError) {
                console.error("Error fetching payments:", paymentsError);
            }

            const now = new Date();
            now.setHours(0, 0, 0, 0);

            const sevenDaysFromNow = new Date(now);
            sevenDaysFromNow.setDate(now.getDate() + 7);

            let active = 0;
            let expired = 0;
            let expiringSoon = 0;

            if (members) {
                members.forEach(member => {
                    const endDate = new Date(member.end_date);
                    endDate.setHours(0, 0, 0, 0);

                    if (endDate < now) {
                        expired++;
                    } else {
                        active++;
                        // Check if it expires within the next 7 days
                        if (endDate <= sevenDaysFromNow) {
                            expiringSoon++;
                        }
                    }
                });
            }

            let totalRev = 0;
            let revThisMonth = 0;
            let revLastMonth = 0;

            if (payments) {
                const currentMonth = now.getMonth();
                const currentYear = now.getFullYear();

                const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
                const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;

                payments.forEach(payment => {
                    const amount = Number(payment.amount);
                    const pDate = new Date(payment.payment_date);

                    totalRev += amount;

                    if (pDate.getMonth() === currentMonth && pDate.getFullYear() === currentYear) {
                        revThisMonth += amount;
                    } else if (pDate.getMonth() === lastMonth && pDate.getFullYear() === lastMonthYear) {
                        revLastMonth += amount;
                    }
                });
            }

            setStats({
                totalMembers: members?.length || 0,
                activeMembers: active,
                expiredMembers: expired,
                expiringIn7Days: expiringSoon,
                totalRevenue: totalRev,
                revenueThisMonth: revThisMonth,
                revenueLastMonth: revLastMonth
            });

            setLoading(false);
        }

        fetchDashboardStats();
    }, []);

    // Helper calculate trend for revenue
    const calculateTrend = (current: number, previous: number) => {
        if (previous === 0) return { value: current > 0 ? 100 : 0, isPositive: true };
        const diff = current - previous;
        const percentage = (diff / previous) * 100;
        return { value: Math.abs(Math.round(percentage * 10) / 10), isPositive: diff >= 0 };
    };

    const revTrend = calculateTrend(stats.revenueThisMonth, stats.revenueLastMonth);

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-text-primary mb-1">Overview</h1>
                    <p className="text-text-secondary">Welcome back, Admin. Here's what's happening today.</p>
                </div>
                <button className="bg-brand-500 hover:bg-brand-600 text-white px-4 py-2 rounded-xl transition-colors font-medium cursor-pointer">
                    Download Report
                </button>
            </div>

            {loading ? (
                <div className="flex flex-col items-center justify-center py-24 text-text-muted space-y-4">
                    <Loader2 className="w-8 h-8 animate-spin text-brand-500" />
                    <p>Calculating latest metrics...</p>
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
                        <StatCard
                            title="Total Members"
                            value={stats.totalMembers.toString()}
                            icon={Users}
                            onClick={() => router.push('/dashboard/members')}
                            trend={{ value: 12, isPositive: true }}
                        />
                        <StatCard
                            title="Active"
                            value={stats.activeMembers.toString()}
                            icon={UserCheck}
                            onClick={() => router.push('/dashboard/members?filter=Active')}
                            trend={{ value: 4.5, isPositive: true }}
                        />
                        <StatCard
                            title="Expiring (7d)"
                            value={stats.expiringIn7Days.toString()}
                            icon={AlertCircle}
                            onClick={() => router.push('/dashboard/members?filter=Expiring')}
                            trend={{ value: 0, isPositive: false }}
                        />
                        <StatCard
                            title="Expired"
                            value={stats.expiredMembers.toString()}
                            icon={UserX}
                            onClick={() => router.push('/dashboard/members?filter=Expired')}
                            trend={{ value: 2.1, isPositive: false }}
                        />
                        <StatCard
                            title="Rev (This Month)"
                            value={`$${stats.revenueThisMonth.toLocaleString()}`}
                            icon={TrendingUp}
                            trend={revTrend}
                        />
                        <StatCard
                            title="Total Revenue"
                            value={`$${stats.totalRevenue.toLocaleString()}`}
                            icon={DollarSign}
                        />
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2 glass-panel rounded-2xl p-6">
                            <div className="flex items-center justify-between mb-8">
                                <h2 className="text-xl font-semibold text-text-primary">Revenue Overview</h2>
                                <select className="bg-background border border-border text-sm rounded-lg px-3 py-1.5 text-text-secondary focus:ring-brand-500 focus:border-brand-500 outline-none cursor-pointer">
                                    <option>Last 7 days</option>
                                    <option>This Month</option>
                                    <option>This Year</option>
                                </select>
                            </div>

                            <div className="h-64 flex items-end justify-between gap-2">
                                {[40, 70, 45, 90, 65, 85, 100].map((height, i) => (
                                    <div key={i} className="w-full relative group">
                                        <div
                                            className="absolute bottom-0 w-full bg-brand-500/20 rounded-t-lg group-hover:bg-brand-500/40 transition-colors"
                                            style={{ height: `${height}%` }}
                                        />
                                        <div
                                            className="absolute bottom-0 w-full bg-brand-500 rounded-t-lg transition-all duration-500 group-hover:opacity-100 opacity-0"
                                            style={{ height: `${height}%` }}
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="glass-panel rounded-2xl p-6">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-xl font-semibold text-text-primary">Recent Activity</h2>
                            </div>
                            <div className="space-y-6 text-sm">
                                {[1, 2, 3, 4, 5].map((i) => (
                                    <div key={i} className="flex gap-4">
                                        <div className="mt-0.5 p-2 bg-brand-500/10 rounded-full text-brand-400 shrink-0 h-fit">
                                            <Activity size={16} />
                                        </div>
                                        <div>
                                            <p className="text-text-primary font-medium">System Update</p>
                                            <p className="text-text-muted">Metrics calculated dynamically.</p>
                                            <p className="text-text-secondary text-xs mt-1">{i * 2} mins ago</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
