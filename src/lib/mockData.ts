import { Member, Plan } from './types';

export const mockPlans: Plan[] = [
    {
        id: 'p1',
        name: 'Basic',
        price: 29,
        durationDays: 30,
        description: 'Perfect for beginners looking to get into shape.',
        features: ['Access to gym equipment', 'Locker room access', '1 Free personal training session', 'Free Wi-Fi'],
        popular: false,
        color: 'border-border',
        bg: 'bg-surface'
    },
    {
        id: 'p2',
        name: 'Pro',
        price: 59,
        durationDays: 30,
        description: 'Everything you need to take your fitness to the next level.',
        features: ['All Basic features', 'Group fitness classes', 'Unlimited guest passes', 'Monthly body scan analysis'],
        popular: true,
        color: 'border-brand-500 ring-2 ring-brand-500/50',
        bg: 'bg-surface relative overflow-hidden'
    },
    {
        id: 'p3',
        name: 'Elite',
        price: 99,
        durationDays: 30,
        description: 'The ultimate fitness experience with premium perks.',
        features: ['All Pro features', 'Unlimited personal training', 'Private locker', 'Sauna and pool access'],
        popular: false,
        color: 'border-border',
        bg: 'bg-surface'
    }
];

export const mockMembers: Member[] = [
    {
        id: 'm1',
        name: 'Alice Cooper',
        email: 'alice@example.com',
        phone: '555-0101',
        planId: 'p2',
        status: 'Active',
        startDate: '2026-01-10',
        endDate: '2026-02-09'
    },
    {
        id: 'm2',
        name: 'Bob Smith',
        email: 'bob@example.com',
        phone: '555-0102',
        planId: 'p1',
        status: 'Active',
        startDate: '2026-01-15',
        endDate: '2026-02-14'
    },
    {
        id: 'm3',
        name: 'Charlie Davis',
        email: 'charlie@example.com',
        phone: '555-0103',
        planId: 'p3',
        status: 'Expired',
        startDate: '2025-12-20',
        endDate: '2026-01-19'
    },
];
