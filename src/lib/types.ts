export interface Plan {
    id: string;
    name: string;
    price: number;
    durationDays: number;
    description: string;
    features: string[];
    popular: boolean;
    color: string;
    bg: string;
}

export interface Member {
    id: string;
    name: string;
    email: string;
    phone: string;
    planId: string;
    status: 'Active' | 'Pending' | 'Expired';
    startDate: string;
    endDate: string;
}
