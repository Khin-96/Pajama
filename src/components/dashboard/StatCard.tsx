import React from 'react';

interface StatCardProps {
    label: string;
    value: string | number;
    subValue?: string;
    children?: React.ReactNode;
}

const StatCard: React.FC<StatCardProps> = ({ label, value, subValue, children }) => {
    return (
        <div className="glass rounded-2xl p-6 flex flex-col justify-between">
            <div>
                <p className="text-sm text-ink/60">{label}</p>
                <p className="text-3xl font-semibold mt-1">{value}</p>
                {subValue && <p className="text-xs text-ink/50 mt-1">{subValue}</p>}
            </div>
            {children}
        </div>
    );
};

export default StatCard;
