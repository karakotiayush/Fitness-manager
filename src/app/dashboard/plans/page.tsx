"use client";

import { CheckCircle2, Plus } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Plan } from '@/lib/types';
import { Modal } from '@/components/ui/Modal';
import { supabase } from '@/lib/supabase';

export default function PlansPage() {
    const [plans, setPlans] = useState<Plan[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [loading, setLoading] = useState(true);

    // Form State
    const [name, setName] = useState('');
    const [price, setPrice] = useState('');
    const [durationDays, setDurationDays] = useState('30');
    const [description, setDescription] = useState('');

    // Fetch plans on mount
    useEffect(() => {
        async function fetchPlans() {
            const { data, error } = await supabase.from('plans').select('*');
            if (error) {
                console.error("Error fetching plans:", error);
            } else if (data) {
                setPlans(data.map(p => ({
                    id: p.id,
                    name: p.name,
                    price: p.price,
                    durationDays: p.duration_days,
                    description: p.description,
                    features: p.features,
                    popular: p.popular,
                    color: p.color,
                    bg: p.bg
                })));
            }
            setLoading(false);
        }
        fetchPlans();
    }, []);

    const handleAddPlan = async (e: React.FormEvent) => {
        e.preventDefault();

        const { data: userData, error: userError } = await supabase.auth.getUser();
        if (userError || !userData?.user) {
            console.error("Authentication error:", userError);
            alert("You must be logged in to perform this action.");
            return;
        }

        const insertData = {
            user_id: userData.user.id,
            name,
            price: Number(price),
            duration_days: Number(durationDays),
            description,
            features: ['Basic gym access'], // Default feature for simplicity
            popular: false,
            color: 'border-border',
            bg: 'bg-surface'
        };

        const { data, error } = await supabase
            .from('plans')
            .insert([insertData])
            .select();

        if (error) {
            console.error("Error inserting plan:", error);
            alert("Failed to save plan. See console.");
            return;
        }

        if (data && data.length > 0) {
            const p = data[0];
            const newPlan: Plan = {
                id: p.id,
                name: p.name,
                price: p.price,
                durationDays: p.duration_days,
                description: p.description,
                features: p.features,
                popular: p.popular,
                color: p.color,
                bg: p.bg
            };
            setPlans([...plans, newPlan]);
        }

        setIsModalOpen(false);

        // Reset Form
        setName('');
        setPrice('');
        setDurationDays('30');
        setDescription('');
    };

    return (
        <div className="space-y-8 pb-12">
            <div className="text-center max-w-2xl mx-auto space-y-4 pt-4">
                <h1 className="text-4xl font-extrabold tracking-tight text-white mb-2">Subscription Plans</h1>
                <p className="text-lg text-text-secondary leading-relaxed">
                    Manage pricing tiers and membership plans. Configure what members get at each tier to maximize your revenue.
                </p>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="inline-flex items-center gap-2 bg-brand-500 hover:bg-brand-600 text-white px-6 py-3 rounded-xl transition-all font-bold mt-4 shadow-lg shadow-brand-500/20"
                >
                    <Plus size={20} />
                    Add New Plan
                </button>
            </div>

            {loading ? (
                <div className="flex justify-center py-20 text-text-muted">Loading plans from Supabase...</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto mt-12">
                    {plans.map((plan) => (
                        <div key={plan.id} className={`flex flex-col rounded-3xl p-8 border hover:-translate-y-2 transition-transform duration-300 shadow-xl ${plan.color} ${plan.bg}`}>
                            {plan.popular && (
                                <>
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-brand-500/20 blur-3xl rounded-full pointer-events-none" />
                                    <span className="self-start px-3 py-1 text-xs font-semibold uppercase tracking-wider text-brand-900 bg-brand-400 rounded-full mb-4 relative z-10 shadow-sm">
                                        Most Popular
                                    </span>
                                </>
                            )}

                            <div className="mb-6 relative z-10">
                                <h3 className="text-2xl font-bold text-text-primary mb-2">{plan.name}</h3>
                                <p className="text-sm text-text-secondary min-h-[40px]">{plan.description}</p>
                            </div>

                            <div className="mb-8 relative z-10 flex items-baseline gap-1">
                                <span className="text-5xl font-extrabold text-white tracking-tighter">${plan.price}</span>
                                <span className="text-text-muted font-medium">/{plan.durationDays}d</span>
                            </div>

                            <ul className="space-y-4 mb-8 flex-1 relative z-10 text-sm md:text-base">
                                {plan.features?.map((feature, i) => (
                                    <li key={i} className="flex items-start gap-3 text-text-secondary">
                                        <CheckCircle2 size={20} className="text-brand-500 shrink-0 mt-0.5" />
                                        <span>{feature}</span>
                                    </li>
                                ))}
                            </ul>

                            <button className={`w-full py-4 rounded-xl font-bold transition-all relative z-10 shadow-md ${plan.popular
                                ? 'bg-brand-500 text-white hover:bg-brand-600 hover:shadow-brand-500/25'
                                : 'bg-surface-hover text-text-primary hover:bg-surface-hover/80 border border-border'
                                }`}>
                                Edit Plan
                            </button>
                        </div>
                    ))}
                    {plans.length === 0 && (
                        <div className="col-span-1 md:col-span-2 lg:col-span-3 text-center py-20 text-text-muted border border-dashed border-border rounded-2xl">
                            No plans found in database. Create one above!
                        </div>
                    )}
                </div>
            )}

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Create Subscription Plan">
                <form onSubmit={handleAddPlan} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-text-secondary mb-1">Plan Name</label>
                        <input
                            required
                            type="text"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            className="w-full px-4 py-2 bg-background border border-border rounded-lg text-text-primary focus:ring-2 focus:ring-brand-500 outline-none"
                            placeholder="e.g. Platinum Plan"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-text-secondary mb-1">Price ($)</label>
                            <input
                                required
                                type="number"
                                min="0"
                                step="0.01"
                                value={price}
                                onChange={e => setPrice(e.target.value)}
                                className="w-full px-4 py-2 bg-background border border-border rounded-lg text-text-primary focus:ring-2 focus:ring-brand-500 outline-none"
                                placeholder="49.99"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-text-secondary mb-1">Duration (Days)</label>
                            <input
                                required
                                type="number"
                                min="1"
                                value={durationDays}
                                onChange={e => setDurationDays(e.target.value)}
                                className="w-full px-4 py-2 bg-background border border-border rounded-lg text-text-primary focus:ring-2 focus:ring-brand-500 outline-none"
                                placeholder="30"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-text-secondary mb-1">Description</label>
                        <textarea
                            required
                            rows={3}
                            value={description}
                            onChange={e => setDescription(e.target.value)}
                            className="w-full px-4 py-2 bg-background border border-border rounded-lg text-text-primary focus:ring-2 focus:ring-brand-500 outline-none resize-none"
                            placeholder="Describe the plan benefits..."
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
                            className="px-4 py-2 text-sm font-medium text-white bg-brand-500 hover:bg-brand-600 rounded-lg transition-colors shadow-lg shadow-brand-500/20"
                        >
                            Save Plan
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
