"use client";

import { Search, Filter, MoreVertical, Download, Plus } from 'lucide-react';
import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Modal } from '@/components/ui/Modal';
import { supabase } from '@/lib/supabase';

// Define expected DB return types to match our component usage
interface DBPlan {
    id: string;
    name: string;
    price: number;
    duration_days: number;
}

interface DBMember {
    id: string;
    name: string;
    email: string | null;
    phone: string;
    plan_id: string;
    status: 'Active' | 'Pending' | 'Expired';
    start_date: string;
    end_date: string;
}

export default function MembersPage() {
    return (
        <Suspense fallback={<div className="p-8 text-center text-text-muted">Loading members data...</div>}>
            <MembersContent />
        </Suspense>
    );
}

function MembersContent() {
    const searchParams = useSearchParams();
    const filterParam = searchParams.get('filter') || 'All';
    const [currentFilter, setCurrentFilter] = useState(filterParam);
    const [searchQuery, setSearchQuery] = useState('');

    const [members, setMembers] = useState<(DBMember & { isExpiringSoon?: boolean })[]>([]);
    const [availablePlans, setAvailablePlans] = useState<DBPlan[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [loading, setLoading] = useState(true);

    // Form State
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [planId, setPlanId] = useState('');
    const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);

    // Form State (Renew Member)
    const [isRenewModalOpen, setIsRenewModalOpen] = useState(false);
    const [renewingMember, setRenewingMember] = useState<DBMember | null>(null);
    const [renewAmount, setRenewAmount] = useState('');
    const [renewMethod, setRenewMethod] = useState('Credit Card');
    const [isRenewing, setIsRenewing] = useState(false);

    const fetchData = async () => {
        setLoading(true);
        // Fetch Plans for the dropdown
        const { data: plansData } = await supabase.from('plans').select('id, name, price, duration_days');
        if (plansData) {
            setAvailablePlans(plansData);
            if (plansData.length > 0) setPlanId(plansData[0].id);
        }

        // Fetch Members
        const { data: membersData, error } = await supabase
            .from('members')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            console.error("Error fetching members:", error);
        } else if (membersData) {
            const now = new Date();
            now.setHours(0, 0, 0, 0); // normalize time for accurate day comparison

            const computedMembers = membersData.map(member => {
                const endDate = new Date(member.end_date);
                endDate.setHours(0, 0, 0, 0);

                const isExpired = endDate < now;

                const sevenDaysFromNow = new Date(now);
                sevenDaysFromNow.setDate(now.getDate() + 7);
                const isExpiringSoon = !isExpired && endDate <= sevenDaysFromNow;

                return {
                    ...member,
                    status: isExpired ? 'Expired' : 'Active',
                    isExpiringSoon
                };
            });

            setMembers(computedMembers as (DBMember & { isExpiringSoon?: boolean })[]);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchData();
    }, []);

    const filteredMembers = members.filter(member => {
        const matchesSearch = member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (member.email && member.email.toLowerCase().includes(searchQuery.toLowerCase()));

        if (!matchesSearch) return false;

        if (currentFilter === 'Active') return member.status === 'Active';
        if (currentFilter === 'Expired') return member.status === 'Expired';
        if (currentFilter === 'Expiring') return member.isExpiringSoon;

        return true;
    });

    const handleAddMember = async (e: React.FormEvent) => {
        e.preventDefault();

        const selectedPlan = availablePlans.find(p => p.id === planId);
        if (!selectedPlan) {
            alert("Please select a valid plan.");
            return;
        }

        // Calculate End Date
        const start = new Date(startDate);
        const end = new Date(start);
        end.setDate(start.getDate() + selectedPlan.duration_days);

        const { data: userData, error: userError } = await supabase.auth.getUser();
        if (userError || !userData?.user) {
            console.error("Authentication error:", userError);
            alert("You must be logged in to perform this action.");
            return;
        }

        const insertData = {
            user_id: userData.user.id,
            name,
            email: email || null,
            phone,
            plan_id: planId,
            status: 'Active',
            start_date: startDate,
            end_date: end.toISOString().split('T')[0]
        };

        const { data, error } = await supabase
            .from('members')
            .insert([insertData])
            .select();

        if (error) {
            console.error("Error inserting member:", error);
            alert("Failed to save member. See console.");
            return;
        }

        if (data && data.length > 0) {
            const newMember = data[0];

            // 7. Dashboard Intelligence Upgrade: Log the payment for revenue metrics
            const paymentData = {
                user_id: userData.user.id,
                member_id: newMember.id,
                amount: selectedPlan.price,
                method: 'Credit Card' // default mock value for MVP
            };

            const { error: paymentError } = await supabase
                .from('payments')
                .insert([paymentData]);

            if (paymentError) {
                console.error("Error logging member payment:", paymentError);
            }

            setMembers([newMember, ...members]);
        }

        setIsModalOpen(false);

        // Reset form
        setName('');
        setEmail('');
        setPhone('');
        if (availablePlans.length > 0) setPlanId(availablePlans[0].id);
        setStartDate(new Date().toISOString().split('T')[0]);
    };

    const getPlanName = (pId: string) => availablePlans.find(p => p.id === pId)?.name || 'Unknown Plan';

    const openRenewModal = (member: DBMember) => {
        setRenewingMember(member);
        const plan = availablePlans.find(p => p.id === member.plan_id);
        setRenewAmount(plan ? plan.price.toString() : '');
        setRenewMethod('Credit Card');
        setIsRenewModalOpen(true);
    };

    const handleRenewMember = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!renewingMember) return;

        setIsRenewing(true);

        const { data: userData, error: userError } = await supabase.auth.getUser();
        if (userError || !userData?.user) {
            console.error("Authentication error:", userError);
            alert("You must be logged in to perform this action.");
            setIsRenewing(false);
            return;
        }

        const plan = availablePlans.find(p => p.id === renewingMember.plan_id);
        if (!plan) {
            alert("Cannot find plan for this member.");
            setIsRenewing(false);
            return;
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const currentEndDate = new Date(renewingMember.end_date);
        currentEndDate.setHours(0, 0, 0, 0);

        // Compute base_date: If current end date is in the future, build on top of it. Otherwise start from today.
        const baseDate = currentEndDate > today ? currentEndDate : today;

        const newEndDate = new Date(baseDate);
        newEndDate.setDate(baseDate.getDate() + plan.duration_days);

        const amountNum = Number(renewAmount) > 0 ? Number(renewAmount) : plan.price;

        const paymentData = {
            user_id: userData.user.id,
            member_id: renewingMember.id,
            amount: amountNum,
            payment_date: new Date().toISOString().split('T')[0],
            method: renewMethod
        };

        // Step 1: Log Payment
        const { error: paymentError } = await supabase
            .from('payments')
            .insert([paymentData]);

        if (paymentError) {
            console.error("Error processing renewal payment:", paymentError);
            alert("Payment failed. Member was not renewed.");
            setIsRenewing(false);
            return;
        }

        // Step 2: Update member expiration date
        const { error: memberError } = await supabase
            .from('members')
            .update({ end_date: newEndDate.toISOString().split('T')[0] })
            .eq('id', renewingMember.id);

        if (memberError) {
            console.error("Error updating member expiration:", memberError);
            alert("Payment logged, but failed to update member expiration.");
        } else {
            await fetchData();
            setIsRenewModalOpen(false);
        }

        setIsRenewing(false);
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-text-primary mb-1">Members</h1>
                    <p className="text-text-secondary">Manage your gym members and their subscription status.</p>
                </div>
                <div className="flex items-center gap-3">
                    <select
                        value={currentFilter}
                        onChange={(e) => setCurrentFilter(e.target.value)}
                        className="flex items-center gap-2 px-4 py-2 border border-border bg-surface hover:bg-surface-hover rounded-xl text-text-primary transition-colors text-sm font-medium outline-none cursor-pointer"
                    >
                        <option value="All">All Members</option>
                        <option value="Active">Active</option>
                        <option value="Expired">Expired</option>
                        <option value="Expiring">Expiring Soon (7d)</option>
                    </select>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center gap-2 bg-brand-500 hover:bg-brand-600 text-white px-4 py-2 rounded-xl transition-colors text-sm font-medium"
                    >
                        <Plus size={16} />
                        Add Member
                    </button>
                </div>
            </div>

            <div className="glass-panel rounded-2xl overflow-hidden shadow-xl">
                <div className="p-4 border-b border-border flex items-center justify-between bg-surface/50">
                    <div className="relative max-w-sm w-full">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search size={18} className="text-text-muted" />
                        </div>
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="block w-full pl-10 pr-3 py-2 border border-border rounded-lg leading-5 bg-background text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-brand-500 sm:text-sm text-sm"
                            placeholder="Search members by name or email..."
                        />
                    </div>
                    <button className="text-text-secondary hover:text-text-primary transition-colors p-2 hidden sm:block">
                        <Download size={20} />
                    </button>
                </div>

                <div className="overflow-x-auto min-h-[300px]">
                    {loading ? (
                        <div className="flex justify-center py-20 text-text-muted">Loading members from Supabase...</div>
                    ) : (
                        <table className="w-full text-left text-sm whitespace-nowrap">
                            <thead className="bg-surface border-b border-border text-text-secondary font-medium">
                                <tr>
                                    <th className="px-6 py-4">Name</th>
                                    <th className="px-6 py-4">Plan</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4">Joined Date</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {filteredMembers.map((member) => (
                                    <tr key={member.id} className="hover:bg-surface-hover/50 transition-colors group">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-surface-hover flex items-center justify-center text-text-primary font-bold shadow-inner uppercase">
                                                    {member.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-text-primary">{member.name}</p>
                                                    <p className="text-xs text-text-muted">{member.email || member.phone}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-text-primary px-2.5 py-1 bg-surface-hover rounded-md font-medium text-xs border border-border">
                                                {getPlanName(member.plan_id)}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${member.status === 'Active' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                                                member.status === 'Expired' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' :
                                                    'bg-amber-500/10 text-amber-400 border-amber-500/20'
                                                }`}>
                                                <span className={`w-1.5 h-1.5 rounded-full ${member.status === 'Active' ? 'bg-emerald-500' :
                                                    member.status === 'Expired' ? 'bg-rose-500' : 'bg-amber-500'
                                                    }`} />
                                                {member.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-text-secondary">
                                            {member.start_date}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button
                                                onClick={() => openRenewModal(member)}
                                                className="text-xs bg-brand-500/10 text-brand-500 hover:bg-brand-500 hover:text-white px-3 py-1.5 rounded-lg font-medium transition-colors mr-2"
                                            >
                                                Renew
                                            </button>
                                            <button className="text-text-muted hover:text-text-primary transition-colors p-2 rounded-lg hover:bg-surface">
                                                <MoreVertical size={18} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}

                    {!loading && filteredMembers.length === 0 && (
                        <div className="p-12 text-center text-text-secondary border-t border-dashed border-border m-4 rounded-2xl">
                            No members found matching your filters.
                        </div>
                    )}
                </div>

                <div className="p-4 border-t border-border bg-surface/50 text-xs text-text-muted flex justify-between items-center">
                    <span>Showing {filteredMembers.length} entries</span>
                    <div className="flex gap-2">
                        <button className="px-3 py-1 border border-border rounded-md hover:bg-surface-hover disabled:opacity-50">Previous</button>
                        <button className="px-3 py-1 border border-border rounded-md hover:bg-surface-hover disabled:opacity-50">Next</button>
                    </div>
                </div>
            </div>

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add New Member">
                <form onSubmit={handleAddMember} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-text-secondary mb-1">Full Name</label>
                        <input
                            required
                            type="text"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            className="w-full px-4 py-2 bg-background border border-border rounded-lg text-text-primary focus:ring-2 focus:ring-brand-500 outline-none"
                            placeholder="e.g. John Doe"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-text-secondary mb-1">Email</label>
                            <input
                                type="email"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                className="w-full px-4 py-2 bg-background border border-border rounded-lg text-text-primary focus:ring-2 focus:ring-brand-500 outline-none"
                                placeholder="john@example.com"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-text-secondary mb-1">Phone</label>
                            <input
                                required
                                type="tel"
                                value={phone}
                                onChange={e => setPhone(e.target.value)}
                                className="w-full px-4 py-2 bg-background border border-border rounded-lg text-text-primary focus:ring-2 focus:ring-brand-500 outline-none"
                                placeholder="555-0199"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-text-secondary mb-1">Subscription Plan</label>
                        {availablePlans.length > 0 ? (
                            <select
                                value={planId}
                                onChange={e => setPlanId(e.target.value)}
                                className="w-full px-4 py-2 bg-background border border-border rounded-lg text-text-primary focus:ring-2 focus:ring-brand-500 outline-none cursor-pointer"
                            >
                                {availablePlans.map(plan => (
                                    <option key={plan.id} value={plan.id}>{plan.name} - ${plan.price}</option>
                                ))}
                            </select>
                        ) : (
                            <div className="p-3 bg-rose-500/10 text-rose-400 rounded-lg text-sm border border-rose-500/20">
                                No plans found in database. Please create a plan first before adding members.
                            </div>
                        )}

                    </div>

                    <div>
                        <label className="block text-sm font-medium text-text-secondary mb-1">Start Date</label>
                        <input
                            required
                            type="date"
                            value={startDate}
                            onChange={e => setStartDate(e.target.value)}
                            className="w-full px-4 py-2 bg-background border border-border rounded-lg text-text-primary focus:ring-2 focus:ring-brand-500 outline-none"
                        />
                    </div>

                    <div className="pt-4 flex justify-end gap-3 border-t border-border mt-6">
                        <button
                            type="button"
                            onClick={() => setIsModalOpen(false)}
                            className="px-4 py-2 text-sm font-medium text-text-secondary hover:text-text-primary hover:bg-surface-hover rounded-lg transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={availablePlans.length === 0}
                            className="px-4 py-2 text-sm font-medium text-white bg-brand-500 hover:bg-brand-600 rounded-lg transition-colors shadow-lg shadow-brand-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Save Member
                        </button>
                    </div>
                </form>
            </Modal>

            <Modal isOpen={isRenewModalOpen} onClose={() => !isRenewing && setIsRenewModalOpen(false)} title="Renew Membership">
                {renewingMember && (
                    <form onSubmit={handleRenewMember} className="space-y-4">
                        <div className="bg-surface-hover p-4 rounded-xl border border-border flex items-center justify-between">
                            <div>
                                <p className="text-sm text-text-muted">Member</p>
                                <p className="font-semibold text-text-primary">{renewingMember.name}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-sm text-text-muted">Current Expiration</p>
                                <p className={`font-semibold ${new Date(renewingMember.end_date) < new Date() ? 'text-rose-400' : 'text-emerald-400'}`}>
                                    {renewingMember.end_date}
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-text-secondary mb-1">Payment Amount ($)</label>
                                <input
                                    required
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={renewAmount}
                                    onChange={e => setRenewAmount(e.target.value)}
                                    className="w-full px-4 py-2 bg-background border border-border rounded-lg text-text-primary focus:ring-2 focus:ring-brand-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-text-secondary mb-1">Payment Method</label>
                                <select
                                    value={renewMethod}
                                    onChange={e => setRenewMethod(e.target.value)}
                                    className="w-full px-4 py-2 bg-background border border-border rounded-lg text-text-primary focus:ring-2 focus:ring-brand-500 outline-none cursor-pointer"
                                >
                                    <option>Cash</option>
                                    <option>Credit Card</option>
                                    <option>UPI</option>
                                </select>
                            </div>
                        </div>

                        <div className="pt-4 flex justify-end gap-3 border-t border-border mt-6">
                            <button
                                type="button"
                                disabled={isRenewing}
                                onClick={() => setIsRenewModalOpen(false)}
                                className="px-4 py-2 text-sm font-medium text-text-secondary hover:text-text-primary hover:bg-surface-hover rounded-lg transition-colors disabled:opacity-50"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={isRenewing}
                                className="px-4 py-2 text-sm font-medium text-white bg-brand-500 hover:bg-brand-600 rounded-lg transition-colors shadow-lg shadow-brand-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                            >
                                {isRenewing ? 'Processing...' : 'Confirm Renewal'}
                            </button>
                        </div>
                    </form>
                )}
            </Modal>
        </div>
    );
}
