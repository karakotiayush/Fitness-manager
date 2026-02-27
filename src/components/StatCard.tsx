import { LucideIcon } from 'lucide-react';

interface StatCardProps {
    title: string;
    value: string | number;
    icon: LucideIcon;
    trend?: {
        value: number;
        isPositive: boolean;
    };
    className?: string;
    onClick?: () => void;
}

export function StatCard({ title, value, icon: Icon, trend, className = '', onClick }: StatCardProps) {
    const isClickable = !!onClick;
    const Component = isClickable ? 'button' : 'div';

    return (
        <Component
            onClick={onClick}
            className={`w-full text-left glass-panel p-6 rounded-2xl relative overflow-hidden group transition-all duration-300 ${isClickable ? 'cursor-pointer hover:-translate-y-1 hover:shadow-2xl hover:border-brand-500/50 focus:outline-none focus:ring-2 focus:ring-brand-500' : 'hover:border-brand-500/30'} ${className}`}
            role={isClickable ? 'button' : undefined}
            tabIndex={isClickable ? 0 : undefined}
        >
            {/* Decorative gradient blob */}
            <div className="absolute -right-6 -top-6 w-32 h-32 bg-brand-500/10 rounded-full blur-2xl group-hover:bg-brand-500/20 transition-all duration-500 pointer-events-none" />

            <div className="flex justify-between items-start mb-4 relative z-10">
                <div>
                    <p className="text-sm font-medium text-text-secondary mb-1">{title}</p>
                    <h3 className="text-3xl font-bold text-text-primary tracking-tight">{value}</h3>
                </div>
                <div className="p-3 bg-brand-500/10 rounded-xl text-brand-400">
                    <Icon size={24} />
                </div>
            </div>

            {trend && (
                <div className="flex items-center gap-2 mt-4 relative z-10">
                    <span className={`text-sm font-medium px-2 py-0.5 rounded-md ${trend.isPositive ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                        }`}>
                        {trend.isPositive ? '+' : '-'}{Math.abs(trend.value)}%
                    </span>
                    <span className="text-xs text-text-muted">vs last month</span>
                </div>
            )}
        </Component>
    );
}
