import React from 'react';
import { ZoneState } from '../../types';
import { RISK_CLASSES, RISK_LABELS } from '../../constants';

interface ZoneActionCardProps {
    zone: ZoneState;
}

const ZoneActionCard: React.FC<ZoneActionCardProps> = ({ zone }) => {
    return (
        <div className="glass rounded-2xl p-6 flex flex-col h-full">
            <div className="flex items-center justify-between">
                <h3 className="text-xl font-serif">{zone.name}</h3>
                <span className={`rounded-full border px-3 py-1 text-xs ${RISK_CLASSES[zone.risk]}`}>
                    {RISK_LABELS[zone.risk]}
                </span>
            </div>
            <div className="mt-4 space-y-2 text-sm text-ink/60">
                <div className="flex justify-between">
                    <span>Occupancy</span>
                    <span className="text-ink font-medium">
                        {zone.occupancy.toLocaleString()} / {zone.capacity.toLocaleString()}
                    </span>
                </div>
                <div className="w-full bg-ink/5 h-1.5 rounded-full overflow-hidden">
                    <div
                        className={`h-full transition-all duration-500 ${zone.risk === 'critical' ? 'bg-red-500' : zone.risk === 'warning' ? 'bg-amber-500' : 'bg-emerald-500'}`}
                        style={{ width: `${Math.round((zone.occupancy / zone.capacity) * 100)}%` }}
                    />
                </div>
                <div className="flex justify-between items-center mt-1">
                    <span className="text-xs uppercase tracking-wider">Unsafe in</span>
                    <span className={`text-sm font-semibold ${zone.risk === 'critical' ? 'text-red-600' : 'text-ink'}`}>
                        {zone.minutesToUnsafe === 999 ? "∞" : zone.minutesToUnsafe.toFixed(1)} min
                    </span>
                </div>
            </div>
            <div className="mt-5 border-t border-ink/10 pt-4 flex-1">
                <p className="text-xs uppercase tracking-[0.3em] text-ink/40 mb-3">Suggested actions</p>
                <ul className="space-y-2 text-sm text-ink/70">
                    {zone.actions.map((action, i) => (
                        <li key={i} className="flex gap-2 leading-relaxed">
                            <span className="text-ink/30">•</span>
                            {action}
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
};

export default ZoneActionCard;
