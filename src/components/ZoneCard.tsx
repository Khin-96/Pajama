import React from 'react';
import { ZoneConfig } from '../types';

interface ZoneCardProps {
    zone: ZoneConfig;
}

const ZoneCard: React.FC<ZoneCardProps> = ({ zone }) => {
    const percentage = (zone.currentOccupancy / zone.capacity) * 100;
    const statusColor = zone.status === 'safe' ? 'text-green-500' : zone.status === 'warning' ? 'text-yellow-500' : 'text-red-500';
    const progressColor = zone.status === 'safe' ? 'bg-green-500' : zone.status === 'warning' ? 'bg-yellow-500' : 'bg-red-500';

    return (
        <div className="glass p-6 rounded-xl flex flex-col gap-4">
            <div className="flex justify-between items-start">
                <h3 className="font-serif text-2xl font-medium">{zone.name}</h3>
                <span className={`chip ${statusColor} border-current`}>{zone.status}</span>
            </div>

            <div className="space-y-2">
                <div className="flex justify-between text-sm uppercase tracking-wider text-ink/60">
                    <span>Occupancy</span>
                    <span>{Math.round(percentage)}%</span>
                </div>
                <div className="h-2 w-full bg-ink/5 rounded-full overflow-hidden">
                    <div
                        className={`h-full ${progressColor} transition-all duration-500 ease-out`}
                        style={{ width: `${Math.min(percentage, 100)}%` }}
                    />
                </div>
                <div className="flex justify-between text-xs text-ink/40 font-mono">
                    <span>{zone.currentOccupancy} People</span>
                    <span>Capacity: {zone.capacity}</span>
                </div>
            </div>
        </div>
    );
};

export default ZoneCard;
